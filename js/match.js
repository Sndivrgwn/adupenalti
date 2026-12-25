/* ==========================================================================
   LIVE MATCH ENGINE — PROPORTIONAL 90' CLOCK, ADDED TIME, RED CARDS & SCORERS
   ========================================================================== */
(function (global) {
    'use strict';

    function createMatchClockState(halfMinutes = 5) {
        const mins = Math.max(1, Math.min(45, Number(halfMinutes) || 5));
        return {
            phase: 'PRE',        // 'PRE' | '1ST' | 'HT' | '2ND' | 'FT_DECIDE' | 'ET1' | 'ET_HT' | 'ET2' | 'PEN' | 'FT'
            halfMinutes: mins,
            elapsedSec: 0,
            addedMinutes: 0,     // Injury / stoppage time added to current half (e.g. +1, +3, +5)
            redCardsA: 0,
            redCardsB: 0,
            goals: [],           // [{ team: 'A'|'B', minute: 45, addedMin: 2, phase: '1ST', scorer: 'David da Silva' }]
            scoreA: 0,
            scoreB: 0,
        };
    }

    function getPhaseRealDurationSec(phase, halfMinutes) {
        const baseSec = Math.max(1, Number(halfMinutes) || 5) * 60;
        if (phase === 'ET1' || phase === 'ET2') {
            return Math.max(30, Math.round(baseSec / 3));
        }
        return baseSec;
    }

    function getAddedRealDurationSec(clock) {
        const added = Math.max(0, Number(clock.addedMinutes) || 0);
        if (added === 0) return 0;
        const range = getPhaseFootballRange(clock.phase);
        if (range.spanMin === 0) return 0;
        const baseReal = getPhaseRealDurationSec(clock.phase, clock.halfMinutes);
        return (added / range.spanMin) * baseReal;
    }

    function getPhaseTotalRealDurationSec(clock) {
        return getPhaseRealDurationSec(clock.phase, clock.halfMinutes) + getAddedRealDurationSec(clock);
    }

    function getPhaseFootballRange(phase) {
        switch (phase) {
            case '1ST': return { startMin: 0, spanMin: 45, label: '1ST HALF', short: '1ST' };
            case 'HT':  return { startMin: 45, spanMin: 0, label: 'HALF TIME', short: 'HT' };
            case '2ND': return { startMin: 45, spanMin: 45, label: '2ND HALF', short: '2ND' };
            case 'ET1': return { startMin: 90, spanMin: 15, label: 'EXTRA TIME 1', short: 'ET1' };
            case 'ET_HT': return { startMin: 105, spanMin: 0, label: 'ET HALF TIME', short: 'ET HT' };
            case 'ET2': return { startMin: 105, spanMin: 15, label: 'EXTRA TIME 2', short: 'ET2' };
            case 'PEN': return { startMin: 120, spanMin: 0, label: 'PENALTIES', short: 'PEN' };
            case 'FT':
            case 'FT_DECIDE': return { startMin: 90, spanMin: 0, label: 'FULL TIME', short: 'FT' };
            default:    return { startMin: 0, spanMin: 45, label: 'KICK OFF', short: 'PRE' };
        }
    }

    /**
     * Returns { minute, addedMin } for a goal scored at the current clock position.
     * Supports stoppage time like { minute: 45, addedMin: 2 } -> "45+2'".
     */
    function getGoalTimeStamp(clock) {
        const range = getPhaseFootballRange(clock.phase);
        if (range.spanMin === 0) return { minute: range.startMin, addedMin: 0 };
        const baseDur = getPhaseRealDurationSec(clock.phase, clock.halfMinutes);

        if (clock.elapsedSec <= baseDur) {
            const ratio = Math.max(0, Math.min(1, clock.elapsedSec / baseDur));
            const offset = Math.max(1, Math.min(range.spanMin, Math.ceil(ratio * range.spanMin)));
            return { minute: range.startMin + offset, addedMin: 0 };
        }

        // In stoppage / added time!
        const extraElapsed = clock.elapsedSec - baseDur;
        const addedDur = Math.max(1, getAddedRealDurationSec(clock));
        const addedRatio = Math.max(0, Math.min(1, extraElapsed / addedDur));
        const addedMin = Math.max(1, Math.min(clock.addedMinutes || 1, Math.ceil(addedRatio * (clock.addedMinutes || 1))));
        return { minute: range.startMin + range.spanMin, addedMin };
    }

    function formatGoalMinute(g) {
        if (g.addedMin && g.addedMin > 0) return `${g.minute}+${g.addedMin}'`;
        return `${g.minute}'`;
    }

    function formatBroadcastClock(clock) {
        if (clock.phase === 'PRE') return '00:00';
        if (clock.phase === 'HT') return '45:00';
        if (clock.phase === 'ET_HT') return '105:00';
        if (clock.phase === 'PEN') return 'PEN';
        if (clock.phase === 'FT' || clock.phase === 'FT_DECIDE') {
            const hadET = clock.goals.some((g) => g.phase === 'ET1' || g.phase === 'ET2');
            return hadET ? '120:00' : '90:00';
        }

        const range = getPhaseFootballRange(clock.phase);
        const baseDur = getPhaseRealDurationSec(clock.phase, clock.halfMinutes);

        if (clock.elapsedSec <= baseDur) {
            const ratio = Math.max(0, Math.min(1, clock.elapsedSec / baseDur));
            const totalFootballSec = Math.round((range.startMin * 60) + (ratio * range.spanMin * 60));
            const mm = Math.floor(totalFootballSec / 60);
            const ss = totalFootballSec % 60;
            return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
        }

        const endMin = range.startMin + range.spanMin;
        const extraElapsed = clock.elapsedSec - baseDur;
        const addedDur = Math.max(1, getAddedRealDurationSec(clock));
        const extraMin = Math.max(1, Math.min(clock.addedMinutes || 1, Math.ceil((extraElapsed / addedDur) * (clock.addedMinutes || 1))));
        return `${endMin}+${extraMin}'`;
    }

    function formatRealCountdown(clock) {
        const activePhases = ['1ST', '2ND', 'ET1', 'ET2'];
        if (!activePhases.includes(clock.phase)) {
            if (clock.phase === 'PRE') {
                return formatSeconds(getPhaseRealDurationSec('1ST', clock.halfMinutes));
            }
            return '00:00';
        }
        const totalDur = getPhaseTotalRealDurationSec(clock);
        const rem = Math.max(0, Math.ceil(totalDur - clock.elapsedSec));
        return formatSeconds(rem);
    }

    function formatSeconds(sec) {
        const s = Math.max(0, Math.floor(sec));
        const mm = Math.floor(s / 60);
        const ss = s % 60;
        return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    }

    function isClockPlayablePhase(phase) {
        return ['1ST', '2ND', 'ET1', 'ET2'].includes(phase);
    }

    function getPhaseBadgeText(phase) {
        return getPhaseFootballRange(phase).short;
    }

    function getPhaseFullLabel(phase) {
        return getPhaseFootballRange(phase).label;
    }

    global.MatchEngine = {
        createMatchClockState,
        getPhaseRealDurationSec,
        getPhaseTotalRealDurationSec,
        getPhaseFootballRange,
        getGoalTimeStamp,
        formatGoalMinute,
        formatBroadcastClock,
        formatRealCountdown,
        isClockPlayablePhase,
        getPhaseBadgeText,
        getPhaseFullLabel,
    };
})(window);
