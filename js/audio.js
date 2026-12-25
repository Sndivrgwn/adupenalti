/* ==========================================================================
   WEB AUDIO STADIUM ACOUSTICS ENGINE (Procedural, Zero External Files)
   Crowd bed, match-point hush, net swish + goal roar, miss gasp, referee whistle.
   ========================================================================== */
(function (global) {
    'use strict';

    class StadiumAudioEngine {
        constructor() {
            this.ctx = null;
            this.enabled = false;
            this.masterGain = null;
            this.crowdGain = null;
            this.crowdSource = null;
            this.crowdFilter = null;
            this.noiseBuffer = null;
        }

        init() {
            if (this.ctx) return;
            const AudioCtx = global.AudioContext || global.webkitAudioContext;
            if (!AudioCtx) return;

            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.7;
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

        toggle() {
            this.init();
            if (!this.ctx) return false;
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            this.enabled = !this.enabled;
            if (this.enabled) {
                this.startCrowdBed();
            } else {
                this.stopCrowdBed();
            }
            return this.enabled;
        }

        startCrowdBed() {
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
            gain.gain.exponentialRampToValueAtTime(0.16, this.ctx.currentTime + 0.8);

            src.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);
            src.start();

            this.crowdSource = src;
            this.crowdFilter = filter;
            this.crowdGain = gain;
        }

        stopCrowdBed() {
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

        setTension(isHigh) {
            if (!this.enabled || !this.crowdFilter || !this.ctx) return;
            const now = this.ctx.currentTime;
            this.crowdFilter.frequency.setTargetAtTime(isHigh ? 420 : 620, now, 0.4);
            this.crowdGain.gain.setTargetAtTime(isHigh ? 0.11 : 0.16, now, 0.4);
        }

        playGoal(isWinner = false) {
            if (!this.enabled || !this.ctx) return;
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
            swishGain.connect(this.masterGain);
            swishSrc.start(now);
            swishSrc.stop(now + 0.28);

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
            const peak = isWinner ? 0.72 : 0.52;
            const dur = isWinner ? 3.6 : 2.3;
            roarGain.gain.setValueAtTime(0.001, now);
            roarGain.gain.linearRampToValueAtTime(peak, now + 0.22);
            roarGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

            roarSrc.connect(roarFilter);
            roarFilter.connect(roarGain);
            roarGain.connect(this.masterGain);
            roarSrc.start(now);
            roarSrc.stop(now + dur + 0.1);

            if (isWinner) {
                setTimeout(() => this.playFullTimeWhistle(), 320);
            }
        }

        playMiss(isWinner = false) {
            if (!this.enabled || !this.ctx) return;
            const now = this.ctx.currentTime;

            const osc = this.ctx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
            const thudGain = this.ctx.createGain();
            thudGain.gain.setValueAtTime(0.32, now);
            thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            osc.connect(thudGain);
            thudGain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.18);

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
            groanGain.gain.linearRampToValueAtTime(0.42, now + 0.2);
            groanGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

            groanSrc.connect(groanFilter);
            groanFilter.connect(groanGain);
            groanGain.connect(this.masterGain);
            groanSrc.start(now + 0.04);
            groanSrc.stop(now + 1.55);

            if (isWinner) {
                setTimeout(() => this.playFullTimeWhistle(), 360);
            }
        }

        playKickoffWhistle() {
            if (!this.enabled || !this.ctx) return;
            this.whistleBlast(0.0, 0.32);
        }

        playHalfTimeWhistle() {
            if (!this.enabled || !this.ctx) return;
            this.whistleBlast(0.0, 0.18);
            this.whistleBlast(0.28, 0.36);
        }

        playFullTimeWhistle() {
            if (!this.enabled || !this.ctx) return;
            const blasts = [
                { offset: 0.0, dur: 0.16 },
                { offset: 0.28, dur: 0.16 },
                { offset: 0.56, dur: 0.55 },
            ];
            blasts.forEach(({ offset, dur }) => this.whistleBlast(offset, dur));
        }

        whistleBlast(offset, dur) {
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
            gain.connect(this.masterGain);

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
