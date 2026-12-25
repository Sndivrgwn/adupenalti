/* ==========================================================================
   SHOOTOUT ENGINE — FIFA/IFAB RULES, MATCH-POINT STAKES & SLOT BUILDERS
   ========================================================================== */
(function (global) {
    'use strict';

    function getScore(kicks) {
        return kicks.filter(Boolean).length;
    }

    function getCurrentTurn(match) {
        const lenA = match.kicksA.length;
        const lenB = match.kicksB.length;
        const first = match.firstTeam || 'A';
        const second = first === 'A' ? 'B' : 'A';
        if (lenA === lenB) {
            return { team: first, kickerNumber: lenA + 1 };
        }
        return { team: second, kickerNumber: (second === 'A' ? lenA : lenB) + 1 };
    }

    function evaluateOutcome(kicksA, kicksB, regularKicks = 5) {
        const scoreA = getScore(kicksA);
        const scoreB = getScore(kicksB);
        const lenA = kicksA.length;
        const lenB = kicksB.length;

        if (lenA <= regularKicks && lenB <= regularKicks) {
            const remA = regularKicks - lenA;
            const remB = regularKicks - lenB;
            if (scoreA > scoreB + remB) {
                return {
                    winner: 'A',
                    reason: (lenA === regularKicks && lenB === regularKicks)
                        ? `Menang di akhir ${regularKicks} tendangan reguler`
                        : 'Unggul secara matematis dan tidak mungkin terkejar'
                };
            }
            if (scoreB > scoreA + remA) {
                return {
                    winner: 'B',
                    reason: (lenA === regularKicks && lenB === regularKicks)
                        ? `Menang di akhir ${regularKicks} tendangan reguler`
                        : 'Unggul secara matematis dan tidak mungkin terkejar'
                };
            }
        }

        if (lenA >= regularKicks && lenB >= regularKicks && lenA === lenB) {
            if (scoreA > scoreB) {
                return { winner: 'A', reason: `Menang di babak Sudden Death (Tendangan ${lenA})` };
            }
            if (scoreB > scoreA) {
                return { winner: 'B', reason: `Menang di babak Sudden Death (Tendangan ${lenB})` };
            }
        }
        return { winner: null, reason: '' };
    }

    function getCurrentStakes(match, regularKicks = 5) {
        if (!match || match.winner || !match.teamA || !match.teamB) return null;
        const turn = getCurrentTurn(match);
        const simGoalA = [...match.kicksA];
        const simGoalB = [...match.kicksB];
        const simMissA = [...match.kicksA];
        const simMissB = [...match.kicksB];

        if (turn.team === 'A') {
            simGoalA.push(true);
            simMissA.push(false);
        } else {
            simGoalB.push(true);
            simMissB.push(false);
        }

        const ifGoal = evaluateOutcome(simGoalA, simGoalB, regularKicks);
        const ifMiss = evaluateOutcome(simMissA, simMissB, regularKicks);
        const kickerTeam = turn.team === 'A' ? match.teamA : match.teamB;

        if (ifGoal.winner === turn.team) {
            return {
                type: 'score-to-win',
                kicker: `${kickerTeam.abbr} // KICK ${turn.kickerNumber}`,
                label: 'SCORE TO WIN',
            };
        }
        if (ifMiss.winner && ifMiss.winner !== turn.team) {
            return {
                type: 'must-score',
                kicker: `${kickerTeam.abbr} // KICK ${turn.kickerNumber}`,
                label: 'MUST SCORE TO STAY IN',
            };
        }
        return null;
    }

    function createUCLSlot(status, isActive, slotNumber) {
        const div = document.createElement('div');
        div.title = `Tendangan ${slotNumber}`;
        div.className = 'ucl-slot ' + (
            status === true ? 'scored' :
            status === false ? 'missed' :
            isActive ? 'active' : 'pending'
        );

        if (status === true) {
            div.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2"><circle cx="12" cy="12" r="7.5"/></svg>`;
        } else if (status === false) {
            div.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square"><path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"/></svg>`;
        } else {
            div.textContent = slotNumber;
        }
        return div;
    }

    function createLiga1Pip(status, isActive, slotNumber) {
        const div = document.createElement('div');
        div.title = `Tendangan ${slotNumber}`;
        div.className = 'l1-pip ' + (
            status === true ? 'scored' :
            status === false ? 'missed' :
            isActive ? 'active' : ''
        );

        if (status === true) {
            div.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>`;
        } else if (status === false) {
            div.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><path stroke-linecap="square" d="M6 6l12 12M18 6L6 18"/></svg>`;
        } else {
            div.textContent = slotNumber;
        }
        return div;
    }

    global.ShootoutEngine = {
        getScore,
        getCurrentTurn,
        evaluateOutcome,
        getCurrentStakes,
        createUCLSlot,
        createLiga1Pip,
    };
})(window);
