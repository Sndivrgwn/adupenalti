/* ==========================================================================
   UNIFIED TOURNAMENT & BRACKET ENGINE
   Supports:
   - Mode 1: Knockout (1-16 teams, auto-BYE, 1-Leg or 2-Leg Home/Away, 3rd Place)
   - Mode 2: Group Stage -> Knockout (2 or 4 groups, 1 or 2 rounds, auto-seed to Bracket)
   - Mode 3: League (Full Round-Robin table, 1 or 2 rounds Home/Away)
   - Play Modes: Normal Match (proportional 90' clock + optional ET + Penalties)
                 OR Direct Penalty Shootout
   ========================================================================== */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'stadium_penalty_tournament_v4';
    const LIBRARY_KEY = 'stadium_penalty_library_v1';
    const MAX_TEAMS = 48;
    let saveTimer = null;

    function generateId() {
        return 'trn_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    }

    function cloneTeam(t) {
        if (!t) return null;
        return {
            name: t.name,
            abbr: t.abbr,
            color: t.color || '#1e40af',
            badge: t.badge || '',
        };
    }

    function createEmptyMatch(id, roundIndex, label, shortLabel, nextMatchId, nextSlot, halfMinutes = 5, twoLeg = false) {
        const ME = global.MatchEngine;
        return {
            id,
            scope: 'knockout',
            roundIndex,
            label,
            shortLabel,
            nextMatchId: nextMatchId || null,
            nextSlot: nextSlot || null,
            loserNextMatchId: null,
            loserNextSlot: null,
            isByeMatch: false,
            isSolo: false,
            twoLeg: Boolean(twoLeg),
            currentLeg: 1,
            leg1: { scoreA: 0, scoreB: 0, goals: [], completed: false },
            leg2: { scoreA: 0, scoreB: 0, goals: [], completed: false },
            clock: ME.createMatchClockState(halfMinutes),
            teamA: null,
            teamB: null,
            firstTeam: 'A',
            kicksA: [],
            kicksB: [],
            history: [],
            completed: false,
            winner: null,
            winReason: '',
        };
    }

    function getBracketCapacity(teamCount) {
        if (teamCount <= 1) return 1;
        if (teamCount <= 2) return 2;
        if (teamCount <= 4) return 4;
        if (teamCount <= 8) return 8;
        if (teamCount <= 16) return 16;
        return 32;
    }

    function getRoundNames(capacity) {
        if (capacity <= 2) return ['FINAL'];
        if (capacity === 4) return ['SEMI-FINAL', 'FINAL'];
        if (capacity === 8) return ['QUARTER-FINAL', 'SEMI-FINAL', 'FINAL'];
        if (capacity === 16) return ['ROUND OF 16', 'QUARTER-FINAL', 'SEMI-FINAL', 'FINAL'];
        return ['ROUND OF 32', 'ROUND OF 16', 'QUARTER-FINAL', 'SEMI-FINAL', 'FINAL'];
    }

    function getRoundPrefixes(capacity) {
        if (capacity <= 2) return ['FINAL'];
        if (capacity === 4) return ['SF', 'FINAL'];
        if (capacity === 8) return ['QF', 'SF', 'FINAL'];
        if (capacity === 16) return ['R16', 'QF', 'SF', 'FINAL'];
        return ['R32', 'R16', 'QF', 'SF', 'FINAL'];
    }

    function getByeMatchOrder(matchCount) {
        if (matchCount === 2) return [1, 0];
        if (matchCount === 4) return [1, 3, 0, 2];
        if (matchCount === 8) return [1, 5, 3, 7, 0, 4, 2, 6];
        if (matchCount === 16) return [1, 9, 5, 13, 3, 11, 7, 15, 0, 8, 4, 12, 2, 10, 6, 14];
        return [];
    }

    function getDefaultTeams(theme, count) {
        const db = global.TeamDatabase;
        const pool = db
            ? db.getLocalCategory(theme === 'liga1' ? 'liga1' : 'ucl')
            : [];
        return pool.slice(0, count).map(cloneTeam);
    }

    function buildKnockoutStructure({
        teamCount,
        includeThirdPlace,
        halfMinutes,
        twoLegKnockout,
        roster,
        startEmpty,
    }) {
        const capacity = getBracketCapacity(teamCount);
        const byeCount = capacity > 1 ? capacity - teamCount : 0;
        const canThirdPlace = Boolean(includeThirdPlace && teamCount >= 4);
        const roundNames = getRoundNames(capacity);
        const prefixes = getRoundPrefixes(capacity);
        const totalRounds = roundNames.length;

        const matches = {};
        const rounds = [];

        if (teamCount === 1) {
            const soloMatch = createEmptyMatch('FINAL', 0, 'SOLO SHOWCASE', 'CHAMPION', null, null, halfMinutes, false);
            soloMatch.isSolo = true;
            if (!startEmpty && roster && roster[0]) {
                soloMatch.teamA = cloneTeam(roster[0]);
                soloMatch.winner = 'A';
                soloMatch.completed = true;
                soloMatch.winReason = 'Juara tunggal (1 tim)';
            }
            matches['FINAL'] = soloMatch;
            rounds.push({ index: 0, name: 'FINAL', prefix: 'FINAL', matchIds: ['FINAL'] });
            return { capacity: 1, byeCount: 0, canThirdPlace: false, rounds, matches };
        }

        const r0MatchCount = capacity / 2;
        const byeSet = new Set(getByeMatchOrder(r0MatchCount).slice(0, byeCount));
        let rosterCursor = 0;

        for (let r = 0; r < totalRounds; r++) {
            const matchCount = capacity / Math.pow(2, r + 1);
            const ids = [];
            for (let m = 0; m < matchCount; m++) {
                const isFinal = r === totalRounds - 1;
                const id = isFinal ? 'FINAL' : `R${r}_M${m}`;
                const nextIsFinal = r === totalRounds - 2;
                const nextMatchId = isFinal ? null : (nextIsFinal ? 'FINAL' : `R${r + 1}_M${Math.floor(m / 2)}`);
                const nextSlot = isFinal ? null : (m % 2 === 0 ? 'A' : 'B');
                const label = isFinal ? 'FINAL' : `${roundNames[r]} ${m + 1}`;
                const shortLabel = isFinal ? 'FINAL' : `${prefixes[r]} ${m + 1}`;
                const isBye = r === 0 && byeSet.has(m);
                const useTwoLeg = Boolean(twoLegKnockout && !isFinal && !isBye);

                const matchObj = createEmptyMatch(id, r, label, shortLabel, nextMatchId, nextSlot, halfMinutes, useTwoLeg);

                if (r === 0) {
                    if (isBye) {
                        matchObj.isByeMatch = true;
                        if (!startEmpty && roster && roster[rosterCursor]) {
                            matchObj.teamA = cloneTeam(roster[rosterCursor++]);
                        }
                    } else {
                        if (!startEmpty && roster && roster[rosterCursor]) {
                            matchObj.teamA = cloneTeam(roster[rosterCursor++]);
                        }
                        if (!startEmpty && roster && roster[rosterCursor]) {
                            matchObj.teamB = cloneTeam(roster[rosterCursor++]);
                        }
                    }
                }

                if (canThirdPlace && totalRounds >= 2 && r === totalRounds - 2) {
                    matchObj.loserNextMatchId = 'THIRD';
                    matchObj.loserNextSlot = m === 0 ? 'A' : 'B';
                }

                matches[id] = matchObj;
                ids.push(id);
            }
            rounds.push({
                index: r,
                name: roundNames[r],
                prefix: prefixes[r],
                matchIds: ids,
            });
        }

        if (canThirdPlace) {
            matches['THIRD'] = createEmptyMatch('THIRD', totalRounds - 1, '3RD PLACE PLAYOFF', '3RD PLACE', null, null, halfMinutes, false);
        }

        return { capacity, byeCount, canThirdPlace, rounds, matches };
    }

    /**
     * Unified Tournament Factory supporting Knockout, Group+Knockout, and League.
     */
    function createTournament({
        name,
        theme = 'ucl',
        mode = 'knockout',           // 'knockout' | 'group_knockout' | 'league'
        playMode = 'match',          // 'match' | 'penalties'
        halfMinutes = 5,
        allowExtraTime = true,
        twoLegKnockout = false,
        homeAwayLeague = false,
        groupCount = 2,
        qualifyPerGroup = 2,
        bestExtraCount = 0,
        size = 8,
        includeThirdPlace = true,
        regularKicks = 5,
        teams = null,
        startEmpty = false,
        randomizeDraw = false,
        regionalSplit = false,
        tieBreaker = 'h2h',
        matchesPerTeam = 0,
        broadcastSkin = '',
        logo = '',
        regulationsSummary = '',
    }) {
        const validMode = ['knockout', 'group_knockout', 'league'].includes(mode) ? mode : 'knockout';
        const validPlayMode = validMode === 'knockout' ? (playMode === 'penalties' ? 'penalties' : 'match') : 'match';
        const validHalf = Math.max(1, Math.min(45, Number(halfMinutes) || 5));

        let teamCount = Math.max(1, Math.min(MAX_TEAMS, Math.round(Number(size) || 8)));
        if (validMode === 'league') teamCount = Math.max(3, Math.min(MAX_TEAMS, teamCount));
        if (validMode === 'group_knockout') {
            teamCount = Math.max(4, Math.min(MAX_TEAMS, teamCount));
        }
        const validMatchesPerTeam = Math.max(0, Math.min(20, Math.round(Number(matchesPerTeam) || 0)));
        const minGroups = validMatchesPerTeam > 0 ? 1 : 2;
        const maxGroups = Math.min(12, Math.max(minGroups, Math.floor(teamCount / 2)));
        const validGroupCount = Math.max(minGroups, Math.min(maxGroups, Math.round(Number(groupCount) || 2)));
        const minGroupSize = Math.floor(teamCount / validGroupCount);
        const maxQPer = validMatchesPerTeam > 0 ? Math.min(16, minGroupSize) : (minGroupSize >= 2 ? 2 : 1);
        const validQualifyPerGroup = Math.max(1, Math.min(maxQPer, Math.round(Number(qualifyPerGroup) || 1)));
        const maxExtra = (validMatchesPerTeam === 0 && minGroupSize > validQualifyPerGroup) ? validGroupCount : 0;
        const validBestExtra = Math.max(0, Math.min(maxExtra, Math.round(Number(bestExtraCount) || 0)));

        const defaults = getDefaultTeams(theme, MAX_TEAMS);
        let roster = Array.from({ length: teamCount }, (_, i) => {
            if (teams && teams[i]) return cloneTeam(teams[i]);
            return cloneTeam(defaults[i]);
        });
        if (randomizeDraw && !startEmpty) {
            for (let i = roster.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [roster[i], roster[j]] = [roster[j], roster[i]];
            }
        }

        const base = {
            id: generateId(),
            updatedAt: Date.now(),
            name: (name || (theme === 'liga1' ? 'BRI LIGA 1' : 'UEFA CHAMPIONS LEAGUE')).trim(),
            theme,
            broadcastSkin: broadcastSkin || (theme === 'liga1' ? 'original' : 'ucl'),
            logo: logo || '',
            mode: validMode,
            playMode: validPlayMode,
            halfMinutes: validHalf,
            allowExtraTime: Boolean(allowExtraTime),
            twoLegKnockout: Boolean(twoLegKnockout && validPlayMode === 'match'),
            homeAwayLeague: Boolean(homeAwayLeague),
            groupCount: validGroupCount,
            qualifyPerGroup: validQualifyPerGroup,
            bestExtraCount: validBestExtra,
            regionalSplit: Boolean(regionalSplit),
            tieBreaker: tieBreaker || (validMode === 'league' || validMatchesPerTeam > 0 ? 'gd' : 'h2h'),
            matchesPerTeam: validMatchesPerTeam,
            regulationsSummary: regulationsSummary || '',
            size: teamCount,
            regularKicks: regularKicks === 3 ? 3 : 5,
            includeThirdPlace: Boolean(includeThirdPlace),
            capacity: 0,
            byeCount: 0,
            rounds: [],
            matches: {},
            groups: [],
            groupsAdvanced: false,
            league: null,
            activeMatchRef: null, // { scope: 'knockout'|'group'|'league', matchId, groupId? }
        };

        const LE = global.LeagueEngine;

        if (validMode === 'knockout') {
            const ko = buildKnockoutStructure({
                teamCount,
                includeThirdPlace,
                halfMinutes: validHalf,
                twoLegKnockout: base.twoLegKnockout,
                roster,
                startEmpty,
            });
            base.capacity = ko.capacity;
            base.byeCount = ko.byeCount;
            base.includeThirdPlace = ko.canThirdPlace;
            base.rounds = ko.rounds;
            base.matches = ko.matches;

            base.rounds[0].matchIds.forEach((id) => {
                if (base.matches[id].isByeMatch) resolveByeMatch(base, id);
            });
            const firstId = base.rounds[0].matchIds.find((id) => !base.matches[id].isByeMatch) || base.rounds[0].matchIds[0];
            base.activeMatchRef = { scope: 'knockout', matchId: firstId };
        } else if (validMode === 'group_knockout') {
            base.groups = LE.createGroups(roster, {
                groupCount: base.groupCount,
                doubleRound: base.homeAwayLeague,
                halfMinutes: validHalf,
                preserveOrder: !randomizeDraw,
                regionalSplit: base.regionalSplit,
                matchesPerTeam: base.matchesPerTeam,
            });
            const koSize = Math.max(2, Math.min(MAX_TEAMS, base.groupCount * base.qualifyPerGroup + base.bestExtraCount));
            const ko = buildKnockoutStructure({
                teamCount: koSize,
                includeThirdPlace,
                halfMinutes: validHalf,
                twoLegKnockout: base.twoLegKnockout,
                roster: null,
                startEmpty: true,
            });
            base.koSize = koSize;
            base.capacity = ko.capacity;
            base.byeCount = ko.byeCount;
            base.includeThirdPlace = ko.canThirdPlace;
            base.rounds = ko.rounds;
            base.matches = ko.matches;
            base.activeMatchRef = {
                scope: 'group',
                groupId: base.groups[0].id,
                matchId: base.groups[0].fixtures[0].id,
            };
        } else {
            // Mode: League
            const fixtures = LE.generateRoundRobinFixtures(roster, {
                doubleRound: base.homeAwayLeague,
                halfMinutes: validHalf,
            });
            base.league = { teams: roster, fixtures };
            base.includeThirdPlace = false;
            base.activeMatchRef = {
                scope: 'league',
                matchId: fixtures[0].id,
            };
        }

        return base;
    }

    function getMatchByRef(tournament, ref) {
        if (!ref) return null;
        if (ref.scope === 'knockout') {
            return tournament.matches[ref.matchId] || null;
        }
        if (ref.scope === 'group') {
            const g = (tournament.groups || []).find((x) => x.id === ref.groupId);
            return g ? g.fixtures.find((m) => m.id === ref.matchId) || null : null;
        }
        if (ref.scope === 'league' && tournament.league) {
            return tournament.league.fixtures.find((m) => m.id === ref.matchId) || null;
        }
        return null;
    }

    function getTieAggregate(match) {
        if (!match || !match.twoLeg) {
            return {
                aggA: match && match.clock ? match.clock.scoreA : 0,
                aggB: match && match.clock ? match.clock.scoreB : 0,
            };
        }
        const l1A = match.leg1.completed ? match.leg1.scoreA : (match.currentLeg === 1 ? match.clock.scoreA : 0);
        const l1B = match.leg1.completed ? match.leg1.scoreB : (match.currentLeg === 1 ? match.clock.scoreB : 0);
        const l2A = match.leg2.completed ? match.leg2.scoreA : (match.currentLeg === 2 ? match.clock.scoreA : 0);
        const l2B = match.leg2.completed ? match.leg2.scoreB : (match.currentLeg === 2 ? match.clock.scoreB : 0);
        return {
            aggA: l1A + l2A,
            aggB: l1B + l2B,
        };
    }

    function resolveByeMatch(tournament, matchId) {
        const m = tournament.matches[matchId];
        if (!m || !m.isByeMatch) return;
        if (m.teamA) {
            m.winner = 'A';
            m.completed = true;
            m.winReason = 'Lolos otomatis (BYE)';
        } else {
            m.winner = null;
            m.completed = false;
            m.winReason = '';
        }
        syncProgression(tournament, matchId);
    }

    function resetMatchProgress(match, halfMinutes = 5) {
        const ME = global.MatchEngine;
        match.kicksA = [];
        match.kicksB = [];
        match.history = [];
        match.clock = ME.createMatchClockState(halfMinutes || (match.clock ? match.clock.halfMinutes : 5));
        if (match.twoLeg) {
            match.currentLeg = 1;
            match.leg1 = { scoreA: 0, scoreB: 0, goals: [], completed: false };
            match.leg2 = { scoreA: 0, scoreB: 0, goals: [], completed: false };
        }
        if (!match.isByeMatch && !match.isSolo) {
            match.winner = null;
            match.completed = false;
            match.winReason = '';
        }
        match.firstTeam = 'A';
    }

    function clearDownstreamSlot(tournament, targetMatchId, slotKey) {
        if (!targetMatchId || !tournament.matches[targetMatchId]) return;
        const target = tournament.matches[targetMatchId];
        const field = slotKey === 'A' ? 'teamA' : 'teamB';
        target[field] = null;

        if (target.history.length > 0 || target.winner || (target.clock && target.clock.phase !== 'PRE')) {
            resetMatchProgress(target, tournament.halfMinutes);
            if (target.nextMatchId) clearDownstreamSlot(tournament, target.nextMatchId, target.nextSlot);
            if (target.loserNextMatchId) clearDownstreamSlot(tournament, target.loserNextMatchId, target.loserNextSlot);
        }
    }

    function syncProgression(tournament, matchId) {
        const match = tournament.matches[matchId];
        if (!match) return;

        const winTeam = match.winner === 'A' ? match.teamA : match.winner === 'B' ? match.teamB : null;
        const loseTeam = match.isByeMatch
            ? null
            : (match.winner === 'A' ? match.teamB : match.winner === 'B' ? match.teamA : null);

        if (match.nextMatchId && tournament.matches[match.nextMatchId]) {
            const nextMatch = tournament.matches[match.nextMatchId];
            const field = match.nextSlot === 'A' ? 'teamA' : 'teamB';
            const prev = nextMatch[field];
            const changed = (!prev && winTeam) || (prev && !winTeam) ||
                (prev && winTeam && (prev.name !== winTeam.name || prev.abbr !== winTeam.abbr || prev.badge !== winTeam.badge));

            if (changed) {
                clearDownstreamSlot(tournament, match.nextMatchId, match.nextSlot);
                nextMatch[field] = cloneTeam(winTeam);
            }
        }

        if (match.loserNextMatchId && tournament.matches[match.loserNextMatchId]) {
            const thirdMatch = tournament.matches[match.loserNextMatchId];
            const field = match.loserNextSlot === 'A' ? 'teamA' : 'teamB';
            const prev = thirdMatch[field];
            const changed = (!prev && loseTeam) || (prev && !loseTeam) ||
                (prev && loseTeam && (prev.name !== loseTeam.name || prev.abbr !== loseTeam.abbr || prev.badge !== loseTeam.badge));

            if (changed) {
                clearDownstreamSlot(tournament, match.loserNextMatchId, match.loserNextSlot);
                thirdMatch[field] = cloneTeam(loseTeam);
            }
        }
    }

    /**
     * Seeds direct group qualifiers + best extra qualifiers into Knockout Round 0.
     */
    function seedKnockoutFromGroups(tournament) {
        if (tournament.mode !== 'group_knockout' || !tournament.groups.length) return false;
        const qPer = tournament.qualifyPerGroup || 2;
        const extra = tournament.bestExtraCount || 0;
        const qualifiers = global.LeagueEngine.getKnockoutQualifiersFromGroups(tournament.groups, qPer, extra);
        const r0Ids = tournament.rounds[0].matchIds;
        let idx = 0;
        r0Ids.forEach((id) => {
            const m = tournament.matches[id];
            setRoundZeroSlot(tournament, id, 'A', qualifiers[idx++] || null);
            if (!m.isByeMatch && !m.isSolo) {
                setRoundZeroSlot(tournament, id, 'B', qualifiers[idx++] || null);
            }
        });
        tournament.groupsAdvanced = true;
        return true;
    }

    function setRoundZeroSlot(tournament, matchId, side, teamObj) {
        const m = tournament.matches[matchId];
        if (!m || m.roundIndex !== 0) return false;
        if ((m.isByeMatch || m.isSolo) && side === 'B') return false;

        const field = side === 'A' ? 'teamA' : 'teamB';
        m[field] = cloneTeam(teamObj);

        if (m.isSolo) {
            m.winner = m.teamA ? 'A' : null;
            m.completed = Boolean(m.teamA);
            m.winReason = m.teamA ? 'Juara tunggal (1 tim)' : '';
            return true;
        }
        if (m.isByeMatch) {
            resolveByeMatch(tournament, m.id);
            return true;
        }
        if (m.history.length > 0 || m.winner || (m.clock && m.clock.phase !== 'PRE')) {
            resetMatchProgress(m, tournament.halfMinutes);
            syncProgression(tournament, m.id);
        }
        return true;
    }

    function countEmptyRoundZeroSlots(tournament) {
        if (!tournament.rounds || !tournament.rounds.length) return 0;
        let count = 0;
        tournament.rounds[0].matchIds.forEach((id) => {
            const m = tournament.matches[id];
            if (!m.teamA) count++;
            if (!m.isByeMatch && !m.isSolo && !m.teamB) count++;
        });
        return count;
    }

    function autoFillEmptySlots(tournament, pool) {
        const usedNames = new Set();
        tournament.rounds[0].matchIds.forEach((id) => {
            const m = tournament.matches[id];
            if (m.teamA) usedNames.add(m.teamA.name.toLowerCase());
            if (m.teamB) usedNames.add(m.teamB.name.toLowerCase());
        });

        const available = pool.filter((t) => !usedNames.has(t.name.toLowerCase()));
        let cursor = 0;
        tournament.rounds[0].matchIds.forEach((id) => {
            const m = tournament.matches[id];
            if (!m.teamA && available[cursor]) setRoundZeroSlot(tournament, id, 'A', available[cursor++]);
            if (!m.isByeMatch && !m.isSolo && !m.teamB && available[cursor]) setRoundZeroSlot(tournament, id, 'B', available[cursor++]);
        });
    }

    function swapRoundZeroTeams(tournament, slot1, slot2) {
        if (!slot1 || !slot2) return false;
        if (slot1.matchId === slot2.matchId && slot1.side === slot2.side) return false;

        const m1 = tournament.matches[slot1.matchId];
        const m2 = tournament.matches[slot2.matchId];
        if (!m1 || !m2 || m1.roundIndex !== 0 || m2.roundIndex !== 0) return false;
        if ((m1.isByeMatch && slot1.side === 'B') || (m2.isByeMatch && slot2.side === 'B')) return false;

        const f1 = slot1.side === 'A' ? 'teamA' : 'teamB';
        const f2 = slot2.side === 'A' ? 'teamA' : 'teamB';
        const temp = cloneTeam(m1[f1]);
        m1[f1] = cloneTeam(m2[f2]);
        m2[f2] = temp;

        [m1, m2].forEach((m) => {
            if (m.isByeMatch) resolveByeMatch(tournament, m.id);
            else if (m.history.length > 0 || m.winner || (m.clock && m.clock.phase !== 'PRE')) {
                resetMatchProgress(m, tournament.halfMinutes);
                syncProgression(tournament, m.id);
            }
        });
        return true;
    }

    function getRoundZeroRoster(tournament) {
        if (tournament.mode === 'league' && tournament.league) {
            return tournament.league.teams.map(cloneTeam);
        }
        if (tournament.mode === 'group_knockout' && tournament.groups.length) {
            return tournament.groups.flatMap((g) => g.teams.map(cloneTeam));
        }
        const list = [];
        tournament.rounds[0].matchIds.forEach((id) => {
            const m = tournament.matches[id];
            list.push(cloneTeam(m.teamA));
            if (!m.isByeMatch && !m.isSolo) list.push(cloneTeam(m.teamB));
        });
        return list;
    }

    function shuffleRoundZero(tournament) {
        const slots = getRoundZeroRoster(tournament);
        for (let i = slots.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [slots[i], slots[j]] = [slots[j], slots[i]];
        }
        return createTournament({
            name: tournament.name,
            theme: tournament.theme,
            mode: tournament.mode,
            playMode: tournament.playMode,
            halfMinutes: tournament.halfMinutes,
            allowExtraTime: tournament.allowExtraTime,
            twoLegKnockout: tournament.twoLegKnockout,
            homeAwayLeague: tournament.homeAwayLeague,
            groupCount: tournament.groupCount,
            size: tournament.size,
            includeThirdPlace: tournament.includeThirdPlace,
            regularKicks: tournament.regularKicks,
            teams: slots,
        });
    }

    function getChampion(tournament) {
        if (tournament.mode === 'league' && tournament.league) {
            if (!global.LeagueEngine.areAllFixturesComplete(tournament.league.fixtures)) return null;
            const table = global.LeagueEngine.computeStandings(tournament.league.teams, tournament.league.fixtures);
            return table[0] ? table[0].team : null;
        }
        const fin = tournament.matches['FINAL'];
        if (!fin || !fin.winner) return null;
        return fin.winner === 'A' ? fin.teamA : fin.teamB;
    }

    function getRunnerUp(tournament) {
        if (tournament.mode === 'league' && tournament.league) {
            if (!global.LeagueEngine.areAllFixturesComplete(tournament.league.fixtures)) return null;
            const table = global.LeagueEngine.computeStandings(tournament.league.teams, tournament.league.fixtures);
            return table[1] ? table[1].team : null;
        }
        const fin = tournament.matches['FINAL'];
        if (!fin || !fin.winner || fin.isSolo) return null;
        return fin.winner === 'A' ? fin.teamB : fin.teamA;
    }

    function getThirdPlaceWinner(tournament) {
        const third = tournament.matches['THIRD'];
        if (!third || !third.winner) return null;
        return third.winner === 'A' ? third.teamA : third.teamB;
    }

    function getLibrary() {
        try {
            const raw = global.localStorage.getItem(LIBRARY_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            return [];
        }
    }

    function writeLibrary(list) {
        try {
            global.localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
        } catch (_) {}
    }

    function saveTournament(tournament) {
        if (!tournament.id) tournament.id = generateId();
        tournament.updatedAt = Date.now();
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            try {
                global.localStorage.setItem(STORAGE_KEY, JSON.stringify(tournament));
                const lib = getLibrary();
                const idx = lib.findIndex((item) => item.id === tournament.id);
                if (idx >= 0) lib[idx] = tournament;
                else lib.unshift(tournament);
                // Keep up to 12 most recent tournaments in localStorage
                writeLibrary(lib.slice(0, 12));
            } catch (_) {}
        }, 60);
    }

    function deleteFromLibrary(id) {
        const lib = getLibrary().filter((item) => item.id !== id);
        writeLibrary(lib);
        return lib;
    }

    /**
     * Aggregates Golden Boot / Top Scorers across ALL matches in the tournament.
     */
    function computeTopScorers(tournament) {
        const tally = new Map();
        const collect = (goals, teamA, teamB) => {
            (goals || []).forEach((g) => {
                const name = (g.scorer || '').trim();
                if (!name) return;
                const team = g.team === 'A' ? teamA : teamB;
                if (!team) return;
                const key = `${name.toLowerCase()}::${team.abbr}`;
                const prev = tally.get(key) || { scorer: name, team: cloneTeam(team), goals: 0 };
                prev.goals++;
                tally.set(key, prev);
            });
        };

        Object.values(tournament.matches || {}).forEach((m) => {
            if (m.twoLeg) {
                if (m.leg1 && m.leg1.completed) collect(m.leg1.goals, m.teamA, m.teamB);
                if (m.leg2 && m.leg2.completed) collect(m.leg2.goals, m.teamA, m.teamB);
                if (!m.leg1.completed || (m.currentLeg === 2 && !m.leg2.completed)) {
                    collect(m.clock && m.clock.goals, m.teamA, m.teamB);
                }
            } else {
                collect(m.clock && m.clock.goals, m.teamA, m.teamB);
            }
        });
        (tournament.groups || []).forEach((g) => {
            g.fixtures.forEach((m) => collect(m.clock && m.clock.goals, m.teamA, m.teamB));
        });
        if (tournament.league && tournament.league.fixtures) {
            tournament.league.fixtures.forEach((m) => collect(m.clock && m.clock.goals, m.teamA, m.teamB));
        }

        return Array.from(tally.values()).sort((a, b) => (b.goals - a.goals) || a.scorer.localeCompare(b.scorer));
    }

    function loadTournament() {
        try {
            const raw = global.localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.mode) return null;
            return parsed;
        } catch (_) {
            return null;
        }
    }

    /**
     * Live in-place rule update (name, theme, halfMinutes, allowExtraTime, regularKicks, playMode)
     * WITHOUT resetting any played scores, standings, or bracket progress!
     */
    function updateTournamentRules(tournament, updates) {
        if (typeof updates.name === 'string' && updates.name.trim()) {
            tournament.name = updates.name.trim();
        }
        if (updates.theme === 'ucl' || updates.theme === 'liga1') {
            tournament.theme = updates.theme;
        }
        if (updates.halfMinutes !== undefined) {
            const mins = Math.max(1, Math.min(45, Number(updates.halfMinutes) || 5));
            tournament.halfMinutes = mins;
            // Apply new half duration to all unplayed / pre-kickoff matches
            const applyToMatch = (m) => {
                if (m && m.clock && m.clock.phase === 'PRE') {
                    m.clock.halfMinutes = mins;
                }
            };
            Object.values(tournament.matches || {}).forEach(applyToMatch);
            (tournament.groups || []).forEach((g) => g.fixtures.forEach(applyToMatch));
            if (tournament.league && tournament.league.fixtures) {
                tournament.league.fixtures.forEach(applyToMatch);
            }
        }
        if (typeof updates.allowExtraTime === 'boolean') {
            tournament.allowExtraTime = updates.allowExtraTime;
        }
        if (updates.regularKicks === 3 || updates.regularKicks === 5) {
            tournament.regularKicks = updates.regularKicks;
        }
        if (tournament.mode === 'knockout' && (updates.playMode === 'match' || updates.playMode === 'penalties')) {
            tournament.playMode = updates.playMode;
        }
    }

    /**
     * Computes full Tournament Statistics:
     * - Summary KPIs (matches, goals, avgGoals, redCards)
     * - Top Scorers & Top Assists (with club badges)
     * - Club Leaderboards: Most Goals, Most Clean Sheets, Best Defense, Most Wins
     */
    function computeTournamentStats(tournament) {
        const playerMap = new Map();
        const clubMap = new Map();
        let totalMatches = 0;
        let totalGoals = 0;
        let totalRedCards = 0;

        const ensureClub = (teamObj) => {
            if (!teamObj || !teamObj.name) return null;
            const key = teamObj.name;
            if (!clubMap.has(key)) {
                clubMap.set(key, {
                    team: teamObj.name,
                    abbr: teamObj.abbr || 'TEM',
                    color: teamObj.color || '#1e40af',
                    badge: teamObj.badge || '',
                    played: 0,
                    won: 0,
                    drawn: 0,
                    lost: 0,
                    gf: 0,
                    ga: 0,
                    cs: 0,
                    redCards: 0,
                });
            }
            return clubMap.get(key);
        };

        const ensurePlayer = (name, teamObj) => {
            const clean = (name || '').trim();
            if (!clean || !teamObj) return null;
            const key = `${clean.toLowerCase()}::${teamObj.name}`;
            if (!playerMap.has(key)) {
                playerMap.set(key, {
                    name: clean,
                    team: teamObj.name,
                    abbr: teamObj.abbr || 'TEM',
                    color: teamObj.color || '#1e40af',
                    badge: teamObj.badge || '',
                    goals: 0,
                    assists: 0,
                });
            }
            return playerMap.get(key);
        };

        const scanGoals = (goals, teamA, teamB) => {
            (goals || []).forEach((g) => {
                const tm = g.team === 'A' ? teamA : teamB;
                if (!tm) return;
                if (g.scorer) {
                    const p = ensurePlayer(g.scorer, tm);
                    if (p) p.goals++;
                }
                if (g.assist) {
                    const a = ensurePlayer(g.assist, tm);
                    if (a) a.assists++;
                }
            });
        };

        const recordFixtureScore = (teamA, teamB, sA, sB, rA = 0, rB = 0) => {
            const cA = ensureClub(teamA);
            const cB = ensureClub(teamB);
            if (!cA || !cB) return;
            totalMatches++;
            totalGoals += (sA + sB);
            totalRedCards += (rA + rB);

            cA.played++; cB.played++;
            cA.gf += sA; cA.ga += sB;
            cB.gf += sB; cB.ga += sA;
            cA.redCards += rA; cB.redCards += rB;
            if (sB === 0) cA.cs++;
            if (sA === 0) cB.cs++;
            if (sA > sB) { cA.won++; cB.lost++; }
            else if (sB > sA) { cB.won++; cA.lost++; }
            else { cA.drawn++; cB.drawn++; }
        };

        const scanMatch = (m) => {
            if (!m || !m.teamA || !m.teamB || m.isByeMatch || m.isSolo) return;
            if (m.twoLeg) {
                if (m.leg1 && m.leg1.completed) {
                    scanGoals(m.leg1.goals, m.teamA, m.teamB);
                    recordFixtureScore(m.teamA, m.teamB, m.leg1.scoreA || 0, m.leg1.scoreB || 0);
                }
                if (m.leg2 && m.leg2.completed) {
                    scanGoals(m.leg2.goals, m.teamA, m.teamB);
                    recordFixtureScore(m.teamA, m.teamB, m.leg2.scoreA || 0, m.leg2.scoreB || 0, (m.clock && m.clock.redCardsA) || 0, (m.clock && m.clock.redCardsB) || 0);
                } else if (m.clock && m.clock.phase !== 'PRE' && m.currentLeg === 2) {
                    scanGoals(m.clock.goals, m.teamA, m.teamB);
                }
                return;
            }
            if (m.clock) {
                scanGoals(m.clock.goals, m.teamA, m.teamB);
                if (m.completed) {
                    recordFixtureScore(m.teamA, m.teamB, m.clock.scoreA || 0, m.clock.scoreB || 0, m.clock.redCardsA || 0, m.clock.redCardsB || 0);
                }
            }
        };

        if (tournament.league && tournament.league.fixtures) {
            tournament.league.fixtures.forEach(scanMatch);
        }
        if (tournament.groups) {
            tournament.groups.forEach((g) => g.fixtures.forEach(scanMatch));
        }
        if (tournament.matches) {
            Object.values(tournament.matches).forEach(scanMatch);
        }

        const players = Array.from(playerMap.values());
        const clubs = Array.from(clubMap.values()).filter((c) => c.played > 0);

        const topScorers = players
            .filter((p) => p.goals > 0)
            .sort((a, b) => (b.goals - a.goals) || (b.assists - a.assists) || a.name.localeCompare(b.name));

        const topAssists = players
            .filter((p) => p.assists > 0)
            .sort((a, b) => (b.assists - a.assists) || (b.goals - a.goals) || a.name.localeCompare(b.name));

        const mostGoals = [...clubs].sort((a, b) => (b.gf - a.gf) || ((b.gf - b.ga) - (a.gf - a.ga)) || a.team.localeCompare(b.team));
        const mostCleanSheets = [...clubs].sort((a, b) => (b.cs - a.cs) || (a.ga - b.ga) || a.team.localeCompare(b.team));
        const bestDefense = [...clubs].sort((a, b) => (a.ga / a.played - b.ga / b.played) || (a.ga - b.ga) || (b.cs - a.cs));
        const mostWins = [...clubs].sort((a, b) => (b.won - a.won) || ((b.gf - b.ga) - (a.gf - a.ga)) || a.team.localeCompare(b.team));

        return {
            summary: {
                totalMatches,
                totalGoals,
                avgGoals: totalMatches > 0 ? (totalGoals / totalMatches).toFixed(2) : '0.00',
                totalRedCards,
            },
            topScorers,
            topAssists,
            mostGoals,
            mostCleanSheets,
            bestDefense,
            mostWins,
        };
    }

    /**
     * Computes a comprehensive season profile for a single club:
     * record (M/W/D/L/GF/GA/GD/PTS/CS/Form), match history (completed + upcoming),
     * per-player season goal & assist totals, and most recent saved lineup (if any).
     */
    function computeClubProfile(tournament, clubName) {
        if (!tournament || !clubName) return null;
        const target = clubName.trim().toLowerCase();

        // 1. Find team object
        let team = null;
        const scanTeam = (t) => {
            if (!team && t && t.name && t.name.trim().toLowerCase() === target) team = t;
        };
        (tournament.teams || []).forEach(scanTeam);
        if (tournament.league && tournament.league.teams) tournament.league.teams.forEach(scanTeam);
        if (tournament.groups) {
            tournament.groups.forEach((g) => (g.teams || []).forEach(scanTeam));
        }
        if (tournament.matches) {
            Object.values(tournament.matches).forEach((m) => {
                if (m) { scanTeam(m.teamA); scanTeam(m.teamB); }
            });
        }
        if (!team) {
            team = { name: clubName, abbr: clubName.slice(0, 3).toUpperCase(), color: '#1e40af', badge: '' };
        }

        const record = {
            played: 0, won: 0, drawn: 0, lost: 0,
            gf: 0, ga: 0, gd: 0, pts: 0, cs: 0, redCards: 0,
            form: [],
        };
        const matches = [];
        const playerMap = new Map();
        let savedLineup = null;

        const addPlayerStat = (name, type) => {
            const clean = (name || '').trim();
            if (!clean) return;
            const k = clean.toLowerCase();
            if (!playerMap.has(k)) playerMap.set(k, { name: clean, goals: 0, assists: 0 });
            if (type === 'g') playerMap.get(k).goals++;
            if (type === 'a') playerMap.get(k).assists++;
        };

        const processFixture = (fx, stageLabel) => {
            if (!fx || !fx.teamA || !fx.teamB) return;
            const isHome = fx.teamA.name && fx.teamA.name.trim().toLowerCase() === target;
            const isAway = fx.teamB.name && fx.teamB.name.trim().toLowerCase() === target;
            if (!isHome && !isAway) return;

            const side = isHome ? 'A' : 'B';
            const opponent = isHome ? fx.teamB : fx.teamA;

            // Capture latest custom lineup if user edited it
            if (fx.lineups && fx.lineups[side] && Array.isArray(fx.lineups[side].starters)) {
                savedLineup = fx.lineups[side];
            }

            // Scan goals & assists (both completed and live in-progress!)
            const goals = (fx.clock && Array.isArray(fx.clock.goals)) ? fx.clock.goals : [];
            const clubGoalEvents = [];
            goals.forEach((g) => {
                if (g.team === side) {
                    if (g.scorer) addPlayerStat(g.scorer, 'g');
                    if (g.assist) addPlayerStat(g.assist, 'a');
                    clubGoalEvents.push({ min: g.minute || 0, scorer: g.scorer || '', assist: g.assist || '' });
                }
            });

            const completed = !!fx.completed;
            let myScore = null;
            let oppScore = null;
            let result = 'UPCOMING';
            if (completed) {
                const sA = fx.scoreA != null ? fx.scoreA : (fx.clock ? fx.clock.scoreA : 0);
                const sB = fx.scoreB != null ? fx.scoreB : (fx.clock ? fx.clock.scoreB : 0);
                myScore = isHome ? sA : sB;
                oppScore = isHome ? sB : sA;
                const myRed = isHome ? (fx.clock?.redA || 0) : (fx.clock?.redB || 0);

                record.played++;
                record.gf += myScore;
                record.ga += oppScore;
                record.redCards += myRed;
                if (oppScore === 0) record.cs++;
                if (myScore > oppScore) { record.won++; record.pts += 3; result = 'W'; }
                else if (myScore < oppScore) { record.lost++; result = 'L'; }
                else { record.drawn++; record.pts += 1; result = 'D'; }
                record.form.push(result);
            }

            matches.push({
                id: fx.id || '',
                stage: stageLabel,
                isHome,
                opponent,
                myScore,
                oppScore,
                result,
                completed,
                clubGoalEvents,
            });
        };

        if (tournament.mode === 'league' && tournament.league && Array.isArray(tournament.league.fixtures)) {
            tournament.league.fixtures.forEach((fx) => processFixture(fx, `MD ${fx.matchday || 1}`));
        }
        if (Array.isArray(tournament.groups)) {
            tournament.groups.forEach((grp) => {
                (grp.fixtures || []).forEach((fx) => processFixture(fx, `GRP ${grp.id} • MD ${fx.matchday || 1}`));
            });
        }
        if (Array.isArray(tournament.rounds) && tournament.matches) {
            tournament.rounds.forEach((rd) => {
                (rd.matchIds || []).forEach((id) => {
                    const m = tournament.matches[id];
                    if (m && !m.isByeMatch) processFixture(m, rd.name || 'KNOCKOUT');
                });
            });
            if (tournament.matches['THIRD']) {
                processFixture(tournament.matches['THIRD'], '3RD PLACE');
            }
        }

        record.gd = record.gf - record.ga;
        record.form = record.form.slice(-5);

        const allPlayers = Array.from(playerMap.values());
        const topScorers = allPlayers
            .filter((p) => p.goals > 0)
            .sort((a, b) => (b.goals - a.goals) || (b.assists - a.assists) || a.name.localeCompare(b.name));
        const topAssists = allPlayers
            .filter((p) => p.assists > 0)
            .sort((a, b) => (b.assists - a.assists) || (b.goals - a.goals) || a.name.localeCompare(b.name));

        return {
            team,
            record,
            matches,
            playerMap,
            topScorers,
            topAssists,
            savedLineup,
        };
    }

    global.BracketEngine = {
        getBracketCapacity,
        createTournament,
        updateTournamentRules,
        getDefaultTeams,
        getMatchByRef,
        getTieAggregate,
        resetMatchProgress,
        syncProgression,
        seedKnockoutFromGroups,
        setRoundZeroSlot,
        countEmptyRoundZeroSlots,
        autoFillEmptySlots,
        swapRoundZeroTeams,
        shuffleRoundZero,
        getRoundZeroRoster,
        getChampion,
        getRunnerUp,
        getThirdPlaceWinner,
        saveTournament,
        loadTournament,
        getLibrary,
        deleteFromLibrary,
        computeTopScorers,
        computeTournamentStats,
        computeClubProfile,
    };
})(window);
