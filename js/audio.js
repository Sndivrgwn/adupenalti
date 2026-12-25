/* ==========================================================================
   STADIUM ACOUSTICS & NORMALIZED MP3 SFX ENGINE
   - Auto-normalizes MP3 loudness via Web Audio RMS analysis + DynamicsCompressor
     (so quiet and loud MP3s play at consistent broadcast volume).
   - Graceful HTMLAudioElement fallback when opened via file:// protocol.
   - Full-length random chant rotation (waits until each chant finishes before
     switching to the next random chant).
   ========================================================================== */
(function (global) {
    'use strict';

    function mp3Url(filename) {
        return 'mp3/' + encodeURIComponent(filename);
    }

    const SFX_FILES = {
        goalNet: {
            url: mp3Url('forza1903-a-football-hits-the-net-goal-313216.mp3'),
            targetRms: 0.42,
            fallbackVol: 1.0,
        },
        kickoff: {
            url: mp3Url('kick_off.mp3'),
            targetRms: 0.36,
            fallbackVol: 1.0,
        },
        referee: {
            url: mp3Url('magiaz-football_referee-394016.mp3'),
            targetRms: 0.36,
            fallbackVol: 1.0,
        },
        finalWhistle: {
            url: mp3Url('Sound 009 Final Whistle -Football ( FREE Download).mp3'),
            targetRms: 0.40,
            fallbackVol: 1.0,
        },
        crowdWhistle: {
            url: mp3Url('Whistling Stadium Crowd (Sound Effect) #shorts.mp3'),
            targetRms: 0.34,
            fallbackVol: 1.0,
        },
    };

    const CHANT_CATALOG = [
        {
            id: 'stadium',
            label: 'CHANT STADION',
            short: 'STADION',
            file: mp3Url('pwlpl-stadium-chant-377306.mp3'),
            ambientTargetRms: 0.068,
            featuredTargetRms: 0.145,
            ambientFallbackVol: 0.14,
            fallbackVol: 0.34,
            isAmbientChant: true,
        },
        {
            id: 'bubbles',
            label: 'WEST HAM BUBBLES',
            short: 'BUBBLES',
            file: mp3Url('freesound_community-west-ham-bubbles-77370.mp3'),
            ambientTargetRms: 0.20,
            featuredTargetRms: 0.36,
            ambientFallbackVol: 0.85,
            fallbackVol: 1.0,
            isAmbientChant: true,
        },
        {
            id: 'bobotoh1',
            label: 'BOBOTOH: KEBANGGAAN',
            short: 'BOBOTOH 1',
            file: mp3Url('Bobotoh chant - Kebanggaan dihatiku.mp3'),
            ambientTargetRms: 0.20,
            featuredTargetRms: 0.36,
            ambientFallbackVol: 0.85,
            fallbackVol: 1.0,
            isAmbientChant: true,
            teamMatch: 'persib',
        },
        {
            id: 'bobotoh2',
            label: 'BOBOTOH CHANT BARU',
            short: 'BOBOTOH 2',
            file: mp3Url('BOBOTOH WAJIB HAPAL CHANT BARU YANG SATU INI‼️.mp3'),
            ambientTargetRms: 0.20,
            featuredTargetRms: 0.36,
            ambientFallbackVol: 0.85,
            fallbackVol: 1.0,
            isAmbientChant: true,
            teamMatch: 'persib',
        },
        {
            id: 'persib',
            label: 'PERSIB SELAMANYA',
            short: 'PERSIB',
            file: mp3Url('Persib bandung kami datang mendukungmu selamanya.mp3'),
            ambientTargetRms: 0.20,
            featuredTargetRms: 0.36,
            ambientFallbackVol: 0.85,
            fallbackVol: 1.0,
            isAmbientChant: true,
            teamMatch: 'persib',
        },
        {
            id: 'boo',
            label: 'CROWD WHISTLE / BOO',
            short: 'BOO',
            file: mp3Url('Whistling Stadium Crowd (Sound Effect) #shorts.mp3'),
            ambientTargetRms: 0.20,
            featuredTargetRms: 0.36,
            ambientFallbackVol: 0.85,
            fallbackVol: 1.0,
            isAmbientChant: false,
        },
    ];

    const AMBIENT_CHANT_POOL = CHANT_CATALOG.filter((c) => c.isAmbientChant);

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    /**
     * Measures active RMS loudness of a decoded AudioBuffer (ignoring near-silent
     * frames so intros/outros don't skew the volume normalization).
     */
    function measureActiveRms(audioBuffer) {
        const channels = audioBuffer.numberOfChannels;
        const length = audioBuffer.length;
        const step = Math.max(1, Math.floor(length / 60000));
        let sumSq = 0;
        let activeCount = 0;

        for (let ch = 0; ch < channels; ch++) {
            const data = audioBuffer.getChannelData(ch);
            for (let i = 0; i < length; i += step) {
                const s = data[i];
                const abs = s < 0 ? -s : s;
                if (abs > 0.008) {
                    sumSq += s * s;
                    activeCount++;
                }
            }
        }
        if (activeCount === 0) return 0.1;
        return Math.sqrt(sumSq / activeCount);
    }

    class StadiumAudioEngine {
        constructor() {
            this.ctx = null;
            this.enabled = false;
            this.masterGain = null;
            this.compressor = null;
            this.crowdGain = null;
            this.crowdSource = null;
            this.crowdFilter = null;
            this.noiseBuffer = null;

            // Normalized buffer cache: url -> Promise<{ buffer, rms } | null>
            this.bufferCache = new Map();
            this.canFetchAudio = Boolean(
                global.location &&
                (global.location.protocol === 'http:' || global.location.protocol === 'https:')
            );

            // Active playback handles
            this.ambientHandle = null;       // { stop, setLevel, isEnded }
            this.ambientNextTimer = null;
            this.lastAmbientId = null;

            this.activeChantHandle = null;   // { stop, setLevel }
            this.activeChantId = null;
            this.randomChantLoop = false;
            this.lastRandomChantId = null;

            this.oneShotHandles = new Set();
            this.chantChangeListener = null;
        }

        init() {
            if (this.ctx) return;
            const AudioCtx = global.AudioContext || global.webkitAudioContext;
            if (!AudioCtx) return;

            this.ctx = new AudioCtx();
            this.compressor = this.ctx.createDynamicsCompressor();
            this.compressor.threshold.value = -10;
            this.compressor.knee.value = 14;
            this.compressor.ratio.value = 4;
            this.compressor.attack.value = 0.005;
            this.compressor.release.value = 0.16;

            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.95;

            this.compressor.connect(this.masterGain);
            this.masterGain.connect(this.ctx.destination);

            const sampleRate = this.ctx.sampleRate;
            const length = sampleRate * 4;
            this.noiseBuffer = this.ctx.createBuffer(2, length, sampleRate);
            for (let ch = 0; ch < 2; ch++) {
                const data = this.noiseBuffer.getChannelData(ch);
                let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
                for (let i = 0; i < length; i++) {
                    const white = Math.random() * 2 - 1;
                    b0 = 0.99886 * b0 + white * 0.0555179;
                    b1 = 0.99332 * b1 + white * 0.0750759;
                    b2 = 0.96900 * b2 + white * 0.1538520;
                    b3 = 0.86650 * b3 + white * 0.3104856;
                    b4 = 0.55000 * b4 + white * 0.5329522;
                    b5 = -0.7616 * b5 - white * 0.0168980;
                    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
                    b6 = white * 0.115926;
                }
            }
        }

        _loadNormalizedBuffer(url) {
            if (!this.canFetchAudio || !this.ctx || typeof global.fetch !== 'function') {
                return Promise.resolve(null);
            }
            if (this.bufferCache.has(url)) {
                return this.bufferCache.get(url);
            }
            const promise = global.fetch(url)
                .then((res) => {
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    return res.arrayBuffer();
                })
                .then((arr) => this.ctx.decodeAudioData(arr))
                .then((buffer) => ({
                    buffer,
                    rms: measureActiveRms(buffer),
                }))
                .catch(() => null);

            this.bufferCache.set(url, promise);
            return promise;
        }

        _preloadCoreSfx() {
            if (!this.canFetchAudio) return;
            Object.values(SFX_FILES).forEach((s) => this._loadNormalizedBuffer(s.url));
        }

        setEnabled(nextState) {
            this.init();
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            this.enabled = Boolean(nextState);
            if (this.enabled) {
                this._preloadCoreSfx();
                this.startCrowdBed();
            } else {
                this.stopAllAudio();
            }
            return this.enabled;
        }

        toggle() {
            return this.setEnabled(!this.enabled);
        }

        getChantList() {
            return CHANT_CATALOG.slice();
        }

        getActiveChantId() {
            return this.activeChantId;
        }

        isRandomChantLoopActive() {
            return this.randomChantLoop;
        }

        onChantChange(cb) {
            this.chantChangeListener = typeof cb === 'function' ? cb : null;
        }

        _notifyChantChange() {
            if (this.chantChangeListener) {
                try { this.chantChangeListener(this.activeChantId, this.randomChantLoop); } catch (_) {}
            }
        }

        _fadeOutHtmlAudio(audioEl, durationMs = 350) {
            if (!audioEl) return;
            const startVol = audioEl.volume || 0;
            const steps = 10;
            const stepMs = Math.max(16, Math.floor(durationMs / steps));
            let step = 0;
            const timer = setInterval(() => {
                step++;
                const ratio = Math.max(0, 1 - step / steps);
                try {
                    audioEl.volume = startVol * ratio;
                    if (step >= steps) {
                        clearInterval(timer);
                        audioEl.pause();
                        audioEl.currentTime = 0;
                    }
                } catch (_) {
                    clearInterval(timer);
                }
            }, stepMs);
        }

        /**
         * Plays an MP3 with automatic RMS loudness normalization via Web Audio
         * (with seamless HTMLAudioElement fallback if fetch/decode is unavailable).
         * Returns a controller handle { stop(fadeMs), setScale(mult) }.
         */
        _playNormalizedTrack(url, { targetRms = 0.18, fallbackVol = 0.65, maxDurationMs = 0, onEnded = null, onFallback = null } = {}) {
            let stopped = false;
            let endedFired = false;
            let currentScale = 1.0;
            let maxTimer = null;

            // Active node references (either Web Audio or HTMLAudio)
            let waSource = null;
            let waGain = null;
            let waBaseGain = 1.0;
            let htmlAudio = null;

            const fireEnded = () => {
                if (endedFired || stopped) return;
                endedFired = true;
                if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
                if (typeof onEnded === 'function') onEnded();
            };

            const handle = {
                setScale: (mult) => {
                    currentScale = Math.max(0, mult);
                    if (waGain && this.ctx) {
                        const now = this.ctx.currentTime;
                        waGain.gain.cancelScheduledValues(now);
                        waGain.gain.setTargetAtTime(Math.max(0.0001, waBaseGain * currentScale), now, 0.08);
                    } else if (htmlAudio) {
                        htmlAudio.volume = clamp(fallbackVol * currentScale, 0, 1);
                    }
                },
                stop: (fadeMs = 280) => {
                    if (stopped) return;
                    stopped = true;
                    if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
                    if (waSource && waGain && this.ctx) {
                        const now = this.ctx.currentTime;
                        try {
                            waGain.gain.cancelScheduledValues(now);
                            if (fadeMs > 0) {
                                waGain.gain.setTargetAtTime(0.0001, now, Math.max(0.03, fadeMs / 3000));
                                const srcRef = waSource;
                                setTimeout(() => { try { srcRef.stop(); } catch (_) {} }, fadeMs + 60);
                            } else {
                                waSource.stop();
                            }
                        } catch (_) {}
                        waSource = null;
                        waGain = null;
                    }
                    if (htmlAudio) {
                        const elRef = htmlAudio;
                        htmlAudio = null;
                        if (fadeMs > 0) this._fadeOutHtmlAudio(elRef, fadeMs);
                        else { try { elRef.pause(); elRef.currentTime = 0; } catch (_) {} }
                    }
                },
            };

            const startHtmlFallback = () => {
                if (stopped || !this.enabled) return;
                try {
                    const a = new Audio(url);
                    a.volume = clamp(fallbackVol * currentScale, 0, 1);
                    htmlAudio = a;

                    a.addEventListener('ended', () => {
                        if (htmlAudio === a) htmlAudio = null;
                        fireEnded();
                    }, { once: true });

                    a.addEventListener('error', () => {
                        if (htmlAudio === a) htmlAudio = null;
                        if (typeof onFallback === 'function') onFallback();
                        fireEnded();
                    }, { once: true });

                    const p = a.play();
                    if (p && typeof p.catch === 'function') {
                        p.catch(() => {
                            if (htmlAudio === a) htmlAudio = null;
                            if (typeof onFallback === 'function') onFallback();
                            fireEnded();
                        });
                    }

                    if (maxDurationMs > 0) {
                        maxTimer = setTimeout(() => {
                            handle.stop(400);
                            if (!endedFired && typeof onEnded === 'function') {
                                endedFired = true;
                                onEnded();
                            }
                        }, maxDurationMs);
                    }
                } catch (_) {
                    if (typeof onFallback === 'function') onFallback();
                    fireEnded();
                }
            };

            this._loadNormalizedBuffer(url).then((decoded) => {
                if (stopped || !this.enabled) return;
                if (!decoded || !this.ctx || !this.compressor) {
                    startHtmlFallback();
                    return;
                }

                try {
                    const src = this.ctx.createBufferSource();
                    src.buffer = decoded.buffer;

                    // Compute normalized gain so quiet tracks get boosted significantly & loud tracks stay balanced
                    waBaseGain = clamp(targetRms / Math.max(0.012, decoded.rms), 0.2, 5.5);
                    const gain = this.ctx.createGain();
                    const now = this.ctx.currentTime;
                    gain.gain.setValueAtTime(0.001, now);
                    gain.gain.linearRampToValueAtTime(Math.max(0.001, waBaseGain * currentScale), now + 0.04);

                    src.connect(gain);
                    gain.connect(this.compressor);

                    src.onended = () => {
                        if (waSource === src) {
                            waSource = null;
                            waGain = null;
                        }
                        fireEnded();
                    };

                    waSource = src;
                    waGain = gain;
                    src.start(now);

                    if (maxDurationMs > 0) {
                        maxTimer = setTimeout(() => {
                            handle.stop(400);
                            if (!endedFired && typeof onEnded === 'function') {
                                endedFired = true;
                                onEnded();
                            }
                        }, maxDurationMs);
                    }
                } catch (_) {
                    startHtmlFallback();
                }
            });

            return handle;
        }

        _playMp3OneShot(sfxSpec, { maxDurationMs = 0, onFallback = null } = {}) {
            if (!this.enabled || !sfxSpec) return null;
            let handle = null;
            handle = this._playNormalizedTrack(sfxSpec.url, {
                targetRms: sfxSpec.targetRms,
                fallbackVol: sfxSpec.fallbackVol,
                maxDurationMs,
                onFallback,
                onEnded: () => {
                    if (handle) this.oneShotHandles.delete(handle);
                },
            });
            this.oneShotHandles.add(handle);
            return handle;
        }

        _pickRandomChantItem(excludeId = null) {
            const pool = AMBIENT_CHANT_POOL;
            if (!pool.length) return null;
            const candidates = pool.length > 1 && excludeId
                ? pool.filter((c) => c.id !== excludeId)
                : pool;
            return candidates[Math.floor(Math.random() * candidates.length)];
        }

        _clearAmbientTimers() {
            if (this.ambientNextTimer) {
                clearTimeout(this.ambientNextTimer);
                this.ambientNextTimer = null;
            }
        }

        /**
         * Plays one random ambient chant until it finishes completely,
         * then waits a short natural breath before starting the next random chant.
         */
        _playNextAmbientChant() {
            if (!this.enabled) return;
            this._clearAmbientTimers();

            const item = this._pickRandomChantItem(this.lastAmbientId);
            if (!item) return;
            this.lastAmbientId = item.id;

            let handle = null;
            handle = this._playNormalizedTrack(item.file, {
                targetRms: item.ambientTargetRms || 0.20,
                fallbackVol: item.ambientFallbackVol || 0.85,
                onEnded: () => {
                    if (this.ambientHandle === handle) {
                        this.ambientHandle = null;
                    }
                    if (!this.enabled) return;
                    const pauseMs = 1500 + Math.floor(Math.random() * 2000);
                    this.ambientNextTimer = setTimeout(() => {
                        if (this.enabled) this._playNextAmbientChant();
                    }, pauseMs);
                },
            });
            if (this.activeChantHandle) {
                handle.setScale(0.25);
            }
            this.ambientHandle = handle;
        }

        startCrowdBed() {
            if (!this.ambientHandle && !this.ambientNextTimer) {
                this._playNextAmbientChant();
            }

            // Light procedural air bed for seamless continuity between chants
            if (!this.ctx || this.crowdSource) return;
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            src.loop = true;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 620;
            filter.Q.value = 0.7;

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.08, this.ctx.currentTime + 0.8);

            src.connect(filter);
            filter.connect(gain);
            gain.connect(this.compressor || this.masterGain);
            src.start();

            this.crowdSource = src;
            this.crowdFilter = filter;
            this.crowdGain = gain;
        }

        stopCrowdBed() {
            this._clearAmbientTimers();
            if (this.ambientHandle) {
                const old = this.ambientHandle;
                this.ambientHandle = null;
                old.stop(300);
            }
            if (!this.crowdSource || !this.ctx) return;
            const now = this.ctx.currentTime;
            try {
                this.crowdGain.gain.cancelScheduledValues(now);
                this.crowdGain.gain.setTargetAtTime(0.0001, now, 0.12);
                const oldSrc = this.crowdSource;
                setTimeout(() => { try { oldSrc.stop(); } catch (_) {} }, 450);
            } catch (_) {}
            this.crowdSource = null;
            this.crowdFilter = null;
            this.crowdGain = null;
        }

        stopChant() {
            this.randomChantLoop = false;
            if (this.activeChantHandle) {
                const old = this.activeChantHandle;
                this.activeChantHandle = null;
                old.stop(300);
            }
            if (this.activeChantId !== null) {
                this.activeChantId = null;
            }
            if (this.ambientHandle && this.enabled) {
                this.ambientHandle.setScale(1.0);
            }
            this._notifyChantChange();
        }

        stopAllAudio() {
            this.stopCrowdBed();
            this.stopChant();
            this.oneShotHandles.forEach((h) => {
                try { h.stop(0); } catch (_) {}
            });
            this.oneShotHandles.clear();
        }

        playChant(chantId, { fromRandomLoop = false } = {}) {
            const item = CHANT_CATALOG.find((c) => c.id === chantId);
            if (!item) return null;

            // Clicking the active manual chant toggles it off
            if (!fromRandomLoop && this.activeChantId === chantId && !this.randomChantLoop) {
                this.stopChant();
                return null;
            }

            if (!this.enabled) {
                this.setEnabled(true);
            }

            // Stop previous chant without resetting randomChantLoop if chained
            if (this.activeChantHandle) {
                const prev = this.activeChantHandle;
                this.activeChantHandle = null;
                prev.stop(220);
            }
            this.randomChantLoop = Boolean(fromRandomLoop);

            // Duck ambient bed so the featured chant is crisp and never doubles up
            if (this.ambientHandle) {
                this.ambientHandle.setScale(0.22);
            }

            let handle = null;
            handle = this._playNormalizedTrack(item.file, {
                targetRms: item.featuredTargetRms || 0.36,
                fallbackVol: item.fallbackVol || 1.0,
                onEnded: () => {
                    if (this.activeChantHandle !== handle) return;
                    this.activeChantHandle = null;
                    this.activeChantId = null;

                    // If random loop is ON, wait until this chant finished, then play the next random chant!
                    if (this.randomChantLoop && this.enabled) {
                        const next = this._pickRandomChantItem(chantId);
                        if (next) {
                            this.lastRandomChantId = next.id;
                            this.playChant(next.id, { fromRandomLoop: true });
                            return;
                        }
                    }

                    this.randomChantLoop = false;
                    if (this.ambientHandle && this.enabled) {
                        this.ambientHandle.setScale(1.0);
                    }
                    this._notifyChantChange();
                },
            });

            this.activeChantHandle = handle;
            this.activeChantId = chantId;
            this._notifyChantChange();
            return chantId;
        }

        playRandomChant() {
            // Clicking RANDOM while random loop is already active skips/stops? Toggle OFF if already active,
            // or if user wants to start continuous full-length random chants:
            if (this.randomChantLoop && this.activeChantHandle) {
                this.stopChant();
                return null;
            }
            const pick = this._pickRandomChantItem(this.activeChantId || this.lastRandomChantId);
            if (!pick) return null;
            this.lastRandomChantId = pick.id;
            return this.playChant(pick.id, { fromRandomLoop: true });
        }

        _duckChantsBriefly(durationMs = 2200) {
            if (this.activeChantHandle) {
                this.activeChantHandle.setScale(0.45);
                const ref = this.activeChantHandle;
                setTimeout(() => {
                    if (this.activeChantHandle === ref && this.enabled) {
                        ref.setScale(1.0);
                    }
                }, durationMs);
            }
            if (this.ambientHandle && !this.activeChantHandle) {
                this.ambientHandle.setScale(0.4);
                const ambRef = this.ambientHandle;
                setTimeout(() => {
                    if (this.ambientHandle === ambRef && this.enabled && !this.activeChantHandle) {
                        ambRef.setScale(1.0);
                    }
                }, durationMs);
            }
        }

        setTension(isHigh) {
            if (!this.enabled) return;
            if (this.ambientHandle && !this.activeChantHandle) {
                this.ambientHandle.setScale(isHigh ? 0.65 : 1.0);
            }
            if (!this.crowdFilter || !this.ctx) return;
            const now = this.ctx.currentTime;
            this.crowdFilter.frequency.setTargetAtTime(isHigh ? 420 : 620, now, 0.4);
            this.crowdGain.gain.setTargetAtTime(isHigh ? 0.05 : 0.08, now, 0.4);
        }

        playGoal(isWinner = false) {
            if (!this.enabled) return;
            this._duckChantsBriefly(isWinner ? 3200 : 2100);

            this._playMp3OneShot(SFX_FILES.goalNet, {
                onFallback: () => this._playProceduralNetSwish(),
            });

            this._playProceduralGoalRoar(isWinner);

            if (isWinner) {
                setTimeout(() => this.playFullTimeWhistle(), 650);
            }
        }

        _playProceduralNetSwish() {
            if (!this.ctx || !this.noiseBuffer) return;
            const now = this.ctx.currentTime;
            const swishSrc = this.ctx.createBufferSource();
            swishSrc.buffer = this.noiseBuffer;
            const swishFilter = this.ctx.createBiquadFilter();
            swishFilter.type = 'highpass';
            swishFilter.frequency.value = 2200;
            const swishGain = this.ctx.createGain();
            swishGain.gain.setValueAtTime(0.001, now);
            swishGain.gain.linearRampToValueAtTime(0.28, now + 0.04);
            swishGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
            swishSrc.connect(swishFilter);
            swishFilter.connect(swishGain);
            swishGain.connect(this.compressor || this.masterGain);
            swishSrc.start(now);
            swishSrc.stop(now + 0.28);
        }

        _playProceduralGoalRoar(isWinner = false) {
            if (!this.ctx || !this.noiseBuffer) return;
            const now = this.ctx.currentTime;
            const roarSrc = this.ctx.createBufferSource();
            roarSrc.buffer = this.noiseBuffer;
            roarSrc.loop = true;
            const roarFilter = this.ctx.createBiquadFilter();
            roarFilter.type = 'bandpass';
            roarFilter.frequency.setValueAtTime(700, now);
            roarFilter.frequency.exponentialRampToValueAtTime(1450, now + 0.45);
            roarFilter.frequency.exponentialRampToValueAtTime(800, now + (isWinner ? 3.2 : 2.1));
            roarFilter.Q.value = 0.65;

            const roarGain = this.ctx.createGain();
            const peak = isWinner ? 0.52 : 0.36;
            const dur = isWinner ? 3.4 : 2.1;
            roarGain.gain.setValueAtTime(0.001, now);
            roarGain.gain.linearRampToValueAtTime(peak, now + 0.22);
            roarGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

            roarSrc.connect(roarFilter);
            roarFilter.connect(roarGain);
            roarGain.connect(this.compressor || this.masterGain);
            roarSrc.start(now);
            roarSrc.stop(now + dur + 0.1);
        }

        playMiss(isWinner = false) {
            if (!this.enabled) return;
            this._duckChantsBriefly(2400);

            this._playMp3OneShot(SFX_FILES.crowdWhistle, {
                maxDurationMs: 2600,
                onFallback: () => this._playProceduralMissGroan(),
            });

            if (this.ctx) {
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(150, now);
                osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
                const thudGain = this.ctx.createGain();
                thudGain.gain.setValueAtTime(0.24, now);
                thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                osc.connect(thudGain);
                thudGain.connect(this.compressor || this.masterGain);
                osc.start(now);
                osc.stop(now + 0.18);
            }

            if (isWinner) {
                setTimeout(() => this.playFullTimeWhistle(), 650);
            }
        }

        _playProceduralMissGroan() {
            if (!this.ctx || !this.noiseBuffer) return;
            const now = this.ctx.currentTime;
            const groanSrc = this.ctx.createBufferSource();
            groanSrc.buffer = this.noiseBuffer;
            groanSrc.loop = true;
            const groanFilter = this.ctx.createBiquadFilter();
            groanFilter.type = 'bandpass';
            groanFilter.frequency.setValueAtTime(980, now + 0.05);
            groanFilter.frequency.exponentialRampToValueAtTime(340, now + 1.25);
            groanFilter.Q.value = 1.6;

            const groanGain = this.ctx.createGain();
            groanGain.gain.setValueAtTime(0.001, now + 0.04);
            groanGain.gain.linearRampToValueAtTime(0.38, now + 0.2);
            groanGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

            groanSrc.connect(groanFilter);
            groanFilter.connect(groanGain);
            groanGain.connect(this.compressor || this.masterGain);
            groanSrc.start(now + 0.04);
            groanSrc.stop(now + 1.55);
        }

        playRedCard() {
            if (!this.enabled) return;
            this._duckChantsBriefly(2800);
            this._playMp3OneShot(SFX_FILES.referee, {
                onFallback: () => this.whistleBlast(0.0, 0.35),
            });
            setTimeout(() => {
                if (this.enabled) {
                    this._playMp3OneShot(SFX_FILES.crowdWhistle, {
                        maxDurationMs: 3000,
                    });
                }
            }, 420);
        }

        playKickoffWhistle() {
            if (!this.enabled) return;
            this._duckChantsBriefly(3200);
            this._playMp3OneShot(SFX_FILES.kickoff, {
                maxDurationMs: 4200,
                onFallback: () => this.whistleBlast(0.0, 0.32),
            });
        }

        playHalfTimeWhistle() {
            if (!this.enabled) return;
            this._duckChantsBriefly(2200);
            this._playMp3OneShot(SFX_FILES.referee, {
                onFallback: () => {
                    this.whistleBlast(0.0, 0.18);
                    this.whistleBlast(0.28, 0.36);
                },
            });
        }

        playFullTimeWhistle() {
            if (!this.enabled) return;
            this._duckChantsBriefly(2800);
            this._playMp3OneShot(SFX_FILES.finalWhistle, {
                onFallback: () => {
                    const blasts = [
                        { offset: 0.0, dur: 0.16 },
                        { offset: 0.28, dur: 0.16 },
                        { offset: 0.56, dur: 0.55 },
                    ];
                    blasts.forEach(({ offset, dur }) => this.whistleBlast(offset, dur));
                },
            });
        }

        whistleBlast(offset, dur) {
            if (!this.ctx) return;
            const start = this.ctx.currentTime + offset;
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();
            const gain = this.ctx.createGain();

            osc1.type = 'sine';
            osc2.type = 'sine';
            osc1.frequency.setValueAtTime(2820, start);
            osc2.frequency.setValueAtTime(2980, start);

            lfo.frequency.value = 34;
            lfoGain.gain.value = 75;
            lfo.connect(lfoGain);
            lfoGain.connect(osc1.frequency);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(0.16, start + 0.025);
            gain.gain.setValueAtTime(0.15, start + dur - 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.compressor || this.masterGain);

            osc1.start(start);
            osc2.start(start);
            lfo.start(start);
            osc1.stop(start + dur + 0.02);
            osc2.stop(start + dur + 0.02);
            lfo.stop(start + dur + 0.02);
        }
    }

    global.StadiumAudioEngine = StadiumAudioEngine;
})(window);
