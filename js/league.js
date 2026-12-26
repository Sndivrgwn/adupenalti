/* ==========================================================================
   LEAGUE & GROUP STAGE ENGINE
   - Round-robin Berger schedule generator (1 or 2 legs / Home & Away)
   - Automatic standings calculation (P, W, D, L, GF, GA, GD, PTS)
   - Group Stage (2 or 4 groups) -> Knockout Bracket qualification seeding
   ========================================================================== */
(function (global) {
    'use strict';

    function cloneTeam(t) {
        if (!t) return null;
        return {
            name: t.name,
            abbr: t.abbr,
            color: t.color || '#1e40af',
            badge: t.badge || '',
            country: t.country || '',
            region: t.region || '',
            league: t.league || '',
        };
    }

    function createLeagueMatch(id, groupId, matchday, teamA, teamB, halfMinutes) {
        const ME = global.MatchEngine;
        return {
            id,
            scope: groupId ? 'group' : 'league',
            groupId: groupId || null,
            matchday,
            label: groupId ? `GROUP ${groupId} // MD ${matchday}` : `MATCHDAY ${matchday}`,
            shortLabel: groupId ? `GRP ${groupId} M${matchday}` : `MD ${matchday}`,
            teamA: cloneTeam(teamA),
            teamB: cloneTeam(teamB),
            clock: ME.createMatchClockState(halfMinutes),
            // Penalty fields unused in league/group draws, kept for shape compatibility
            firstTeam: 'A',
            kicksA: [],
            kicksB: [],
            history: [],
            completed: false,
            winner: null, // 'A' | 'B' | 'DRAW'
            winReason: '',
        };
    }

    function shuffleArray(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    /**
     * Generates a randomized, balanced round-robin schedule using the circle method.
     * Shuffles team seeding and matchday order so every new tournament has fresh matchups!
     */
    function generateRoundRobinFixtures(teams, { groupId = null, doubleRound = false, halfMinutes = 5 } = {}) {
        const list = shuffleArray(teams.map(cloneTeam));
        const hasGhost = list.length % 2 === 1;
        if (hasGhost) list.push(null);

        const n = list.length;
        const numRounds = n - 1;
        const half = n / 2;
        const rotating = list.slice(1);
        const roundBuckets = [];

        for (let round = 0; round < numRounds; round++) {
            const roundOrder = [list[0], ...rotating];
            const pairs = [];
            for (let i = 0; i < half; i++) {
                const t1 = roundOrder[i];
                const t2 = roundOrder[n - 1 - i];
                if (!t1 || !t2) continue;
                const swapHome = (round + i) % 2 === 1;
                pairs.push(swapHome ? [t2, t1] : [t1, t2]);
            }
            roundBuckets.push(shuffleArray(pairs));
            rotating.unshift(rotating.pop());
        }

        // Shuffle matchday order for First Half of the season
        const firstHalfRounds = shuffleArray(roundBuckets);
        const fixtures = [];
        let matchCounter = 1;

        firstHalfRounds.forEach((pairs, idx) => {
            const md = idx + 1;
            pairs.forEach(([home, away]) => {
                const id = groupId ? `G_${groupId}_M${matchCounter++}` : `L_M${matchCounter++}`;
                fixtures.push(createLeagueMatch(id, groupId, md, home, away, halfMinutes));
            });
        });

        if (doubleRound) {
            // Shuffle return-leg matchdays too and flip Home/Away
            const secondHalfRounds = shuffleArray(firstHalfRounds);
            secondHalfRounds.forEach((pairs, idx) => {
                const md = numRounds + idx + 1;
                pairs.forEach(([home, away]) => {
                    const id = groupId ? `G_${groupId}_M${matchCounter++}` : `L_M${matchCounter++}`;
                    fixtures.push(createLeagueMatch(id, groupId, md, away, home, halfMinutes));
                });
            });
        }

        return fixtures;
    }

    /**
     * Computes Head-to-Head mini-table stats among a specific set of tied team names.
     */
    function computeH2HMiniMap(tiedNamesSet, fixtures, opts = {}) {
        const { includeMatchId = null, excludeMatchId = null } = opts || {};
        const mini = new Map();
        tiedNamesSet.forEach((n) => mini.set(n, { pts: 0, gf: 0, ga: 0, gd: 0 }));

        fixtures.forEach((m) => {
            if (!m) return;
            if (excludeMatchId && m.id === excludeMatchId) return;
            const isIncludedLive = includeMatchId && m.id === includeMatchId;
            if (!m.completed && !isIncludedLive) return;
            if (!tiedNamesSet.has(m.teamA.name) || !tiedNamesSet.has(m.teamB.name)) return;

            const rA = mini.get(m.teamA.name);
            const rB = mini.get(m.teamB.name);
            const sA = m.clock ? m.clock.scoreA : 0;
            const sB = m.clock ? m.clock.scoreB : 0;
            rA.gf += sA; rA.ga += sB;
            rB.gf += sB; rB.ga += sA;
            if (sA > sB) rA.pts += 3;
            else if (sB > sA) rB.pts += 3;
            else { rA.pts += 1; rB.pts += 1; }
        });
        mini.forEach((v) => { v.gd = v.gf - v.ga; });
        return mini;
    }

    /**
     * Calculates sorted standings table from a team list and fixtures array.
     * Supports official AFC/UEFA Head-to-Head tie-breaker when opts.tieBreaker === 'h2h'
     * (H2H pts -> H2H GD -> H2H GF -> overall GD -> overall GF -> fewer red cards).
     */
    function computeStandings(teams, fixtures, opts = {}) {
        const { includeMatchId = null, excludeMatchId = null, tieBreaker = 'h2h' } = opts || {};
        const map = new Map();
        teams.forEach((t) => {
            if (!t) return;
            map.set(t.name, {
                team: cloneTeam(t),
                played: 0,
                won: 0,
                drawn: 0,
                lost: 0,
                gf: 0,
                ga: 0,
                gd: 0,
                pts: 0,
                redCards: 0,
                form: [],
            });
        });

        fixtures.forEach((m) => {
            if (!m) return;
            if (excludeMatchId && m.id === excludeMatchId) return;
            const isIncludedLive = includeMatchId && m.id === includeMatchId;
            if (!m.completed && !isIncludedLive) return;
            const rowA = map.get(m.teamA.name);
            const rowB = map.get(m.teamB.name);
            if (!rowA || !rowB) return;

            const sA = m.clock ? m.clock.scoreA : 0;
            const sB = m.clock ? m.clock.scoreB : 0;

            rowA.played++;
            rowB.played++;
            rowA.gf += sA;
            rowA.ga += sB;
            rowB.gf += sB;
            rowB.ga += sA;
            rowA.redCards += (m.clock && m.clock.redCardsA) || 0;
            rowB.redCards += (m.clock && m.clock.redCardsB) || 0;

            if (sA > sB) {
                rowA.won++;
                rowA.pts += 3;
                rowA.form.push('W');
                rowB.lost++;
                rowB.form.push('L');
            } else if (sB > sA) {
                rowB.won++;
                rowB.pts += 3;
                rowB.form.push('W');
                rowA.lost++;
                rowA.form.push('L');
            } else {
                rowA.drawn++;
                rowB.drawn++;
                rowA.pts += 1;
                rowB.pts += 1;
                rowA.form.push('D');
                rowB.form.push('D');
            }
        });

        const rows = Array.from(map.values());
        rows.forEach((r) => {
            r.gd = r.gf - r.ga;
            if (r.form.length > 5) r.form = r.form.slice(-5);
        });

        // Precompute H2H mini-tables per tied-points cluster if tieBreaker === 'h2h'
        const h2hByPts = new Map();
        if (tieBreaker === 'h2h') {
            const clusters = new Map();
            rows.forEach((r) => {
                if (!clusters.has(r.pts)) clusters.set(r.pts, []);
                clusters.get(r.pts).push(r.team.name);
            });
            clusters.forEach((names, ptsVal) => {
                if (names.length > 1) {
                    h2hByPts.set(ptsVal, computeH2HMiniMap(new Set(names), fixtures, opts));
                }
            });
        }

        rows.sort((a, b) => {
            if (b.pts !== a.pts) return b.pts - a.pts;
            if (tieBreaker === 'h2h') {
                const mini = h2hByPts.get(a.pts);
                if (mini) {
                    const hA = mini.get(a.team.name);
                    const hB = mini.get(b.team.name);
                    if (hA && hB) {
                        if (hB.pts !== hA.pts) return hB.pts - hA.pts;
                        if (hB.gd !== hA.gd) return hB.gd - hA.gd;
                        if (hB.gf !== hA.gf) return hB.gf - hA.gf;
                    }
                }
            }
            if (b.gd !== a.gd) return b.gd - a.gd;
            if (b.gf !== a.gf) return b.gf - a.gf;
            if (a.redCards !== b.redCards) return a.redCards - b.redCards;
            return a.team.name.localeCompare(b.team.name);
        });
        return rows;
    }

    /**
     * Computes live "As It Stands" standings incorporating the active match's
     * current score (once kicked off or any goal scored), along with rank movement
     * compared to pre-match standings.
     */
    function computeLiveStandings(teams, fixtures, activeMatch) {
        const clk = activeMatch && activeMatch.clock;
        const matchHasLiveImpact = Boolean(
            activeMatch && (
                activeMatch.completed ||
                (clk && (clk.phase !== 'PRE' || clk.scoreA > 0 || clk.scoreB > 0))
            )
        );

        const baseline = computeStandings(teams, fixtures, {
            excludeMatchId: activeMatch ? activeMatch.id : null,
        });
        const baselineRankMap = new Map();
        baseline.forEach((r, idx) => baselineRankMap.set(r.team.name, idx + 1));

        const liveRows = matchHasLiveImpact
            ? computeStandings(teams, fixtures, { includeMatchId: activeMatch.id })
            : baseline;

        const nameA = activeMatch && activeMatch.teamA ? activeMatch.teamA.name : null;
        const nameB = activeMatch && activeMatch.teamB ? activeMatch.teamB.name : null;
        const sA = clk ? clk.scoreA : 0;
        const sB = clk ? clk.scoreB : 0;

        return liveRows.map((row, idx) => {
            const rank = idx + 1;
            const prevRank = baselineRankMap.get(row.team.name) || rank;
            const isTeamA = row.team.name === nameA;
            const isTeamB = row.team.name === nameB;
            const isPlaying = isTeamA || isTeamB;

            let liveResult = null;
            let livePtsGain = 0;
            if (isPlaying && matchHasLiveImpact) {
                if (isTeamA) {
                    liveResult = sA > sB ? 'W' : (sA < sB ? 'L' : 'D');
                } else {
                    liveResult = sB > sA ? 'W' : (sB < sA ? 'L' : 'D');
                }
                livePtsGain = liveResult === 'W' ? 3 : (liveResult === 'D' ? 1 : 0);
            }

            return {
                ...row,
                rank,
                prevRank,
                rankDelta: matchHasLiveImpact ? (prevRank - rank) : 0,
                isPlaying,
                isProvisional: Boolean(isPlaying && matchHasLiveImpact && !activeMatch.completed),
                liveResult,
                livePtsGain,
            };
        });
    }

    /**
     * Generates a Swiss-style League Phase schedule where every team plays
     * EXACTLY `matchesPerTeam` matches against distinct opponents (half Home, half Away),
     * organized cleanly into Matchday 1 .. Matchday K (e.g. UCL/UEL/ACLE = 8, UECL = 6).
     */
    function generateSwissLeagueFixtures(teams, { groupId = null, matchesPerTeam = 8, halfMinutes = 5 } = {}) {
        const list = shuffleArray(teams.map(cloneTeam));
        const hasGhost = list.length % 2 === 1;
        if (hasGhost) list.push(null);

        const n = list.length;
        const maxPossibleRounds = n - 1;
        const targetRounds = Math.max(1, Math.min(maxPossibleRounds, Math.round(Number(matchesPerTeam) || 8)));
        const half = n / 2;
        const rotating = list.slice(1);
        const roundBuckets = [];

        for (let round = 0; round < maxPossibleRounds; round++) {
            const roundOrder = [list[0], ...rotating];
            const pairs = [];
            for (let i = 0; i < half; i++) {
                const t1 = roundOrder[i];
                const t2 = roundOrder[n - 1 - i];
                if (!t1 || !t2) continue;
                const swapHome = (round + i) % 2 === 1;
                pairs.push(swapHome ? [t2, t1] : [t1, t2]);
            }
            roundBuckets.push(shuffleArray(pairs));
            rotating.unshift(rotating.pop());
        }

        const selectedRounds = shuffleArray(roundBuckets).slice(0, targetRounds);
        const fixtures = [];
        let matchCounter = 1;

        selectedRounds.forEach((pairs, idx) => {
            const md = idx + 1;
            pairs.forEach(([home, away]) => {
                const id = groupId ? `G_${groupId}_M${matchCounter++}` : `L_M${matchCounter++}`;
                fixtures.push(createLeagueMatch(id, groupId, md, home, away, halfMinutes));
            });
        });

        return fixtures;
    }

    /**
     * Splits teams into 1 to 8 balanced groups (A..H) and builds fixtures for each group.
     * Supports:
     * - groupCount = 1 with matchesPerTeam > 0: Single-table Swiss League Phase (UCL/UEL/UECL)
     * - groupCount = 2 with regionalSplit & matchesPerTeam > 0: Regional League Stage (ACLE West & East)
     * - preserveOrder: keeps Step 3 visual group order 1:1
     * - regionalSplit: labels West (first half) & East (second half) for official AFC formats
     */
    function createGroups(teams, { groupCount = 2, doubleRound = false, halfMinutes = 5, preserveOrder = false, regionalSplit = false, matchesPerTeam = 0 } = {}) {
        const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
        const minGroups = matchesPerTeam > 0 ? 1 : 2;
        const maxGroups = Math.min(12, Math.max(minGroups, Math.floor(teams.length / 2)));
        const count = Math.max(minGroups, Math.min(maxGroups, Math.round(Number(groupCount) || 2)));
        const westGroupCount = regionalSplit ? Math.ceil(count / 2) : 0;

        const groups = Array.from({ length: count }, (_, idx) => {
            if (count === 1 && matchesPerTeam > 0) {
                return {
                    id: 'LP',
                    name: `LEAGUE PHASE (${matchesPerTeam} LAGA/TIM)`,
                    region: null,
                    teams: [],
                    fixtures: [],
                };
            }
            if (count === 2 && regionalSplit && matchesPerTeam > 0) {
                const isWest = idx === 0;
                return {
                    id: isWest ? 'W' : 'E',
                    name: isWest ? `WEST REGION (${matchesPerTeam} LAGA/TIM)` : `EAST REGION (${matchesPerTeam} LAGA/TIM)`,
                    region: isWest ? 'WEST' : 'EAST',
                    teams: [],
                    fixtures: [],
                };
            }
            const regionTag = regionalSplit ? (idx < westGroupCount ? 'WEST' : 'EAST') : '';
            return {
                id: letters[idx],
                name: regionTag ? `GROUP ${letters[idx]} (${regionTag})` : `GROUP ${letters[idx]}`,
                region: regionTag || null,
                teams: [],
                fixtures: [],
            };
        });

        if (preserveOrder || count === 1) {
            const list = teams.map(cloneTeam);
            const basePer = Math.floor(list.length / count);
            const rem = list.length % count;
            let cursor = 0;
            for (let g = 0; g < count; g++) {
                const take = basePer + (g < rem ? 1 : 0);
                for (let k = 0; k < take && cursor < list.length; k++) {
                    groups[g].teams.push(list[cursor++]);
                }
            }
        } else {
            const shuffled = shuffleArray(teams.map(cloneTeam));
            shuffled.forEach((t, i) => {
                groups[i % count].teams.push(t);
            });
        }

        groups.forEach((g) => {
            g.fixtures = matchesPerTeam > 0
                ? generateSwissLeagueFixtures(g.teams, {
                    groupId: g.id,
                    matchesPerTeam,
                    halfMinutes,
                })
                : generateRoundRobinFixtures(g.teams, {
                    groupId: g.id,
                    doubleRound,
                    halfMinutes,
                });
        });

        return groups;
    }

    /**
     * Computes the Best Runners-Up (when qualifyPerGroup=1) or Best 3rd-Place (when qualifyPerGroup=2)
     * ranking table across all groups.
     */
    function computeBestExtraTable(groups, qualifyPerGroup = 1) {
        const rankIdx = Math.max(1, Math.min(2, Number(qualifyPerGroup) || 1)); // 1 => 2nd place, 2 => 3rd place
        const candidates = [];
        groups.forEach((g) => {
            const table = computeStandings(g.teams, g.fixtures);
            if (table[rankIdx]) {
                candidates.push({
                    ...table[rankIdx],
                    groupId: g.id,
                });
            }
        });
        candidates.sort((a, b) => {
            if (b.pts !== a.pts) return b.pts - a.pts;
            if (b.gd !== a.gd) return b.gd - a.gd;
            if (b.gf !== a.gf) return b.gf - a.gf;
            return a.team.name.localeCompare(b.team.name);
        });
        return candidates;
    }

    /**
     * Seeds direct qualifiers + best extra qualifiers into Knockout Round 0:
     * - Classic 2-group Top 2: A1 vs B2, B1 vs A2
     * - Classic 4-group Top 2: A1 vs B2, C1 vs D2, B1 vs A2, D1 vs C2
     * - Flexible N-group (e.g. 5 groups: Pos 1 + 3 Best Runners-Up = 8 teams):
     *   Ranks direct winners vs extra qualifiers and folds top seed vs bottom seed
     *   (1 vs 8, 4 vs 5, 2 vs 7, 3 vs 6) so strongest seeds meet in the Final!
     */
    function getKnockoutQualifiersFromGroups(groups, qualifyPerGroup = 2, bestExtraCount = 0) {
        const qPer = Math.max(1, Math.min(16, Number(qualifyPerGroup) || 1));
        const extra = Math.max(0, Math.min(groups.length, Number(bestExtraCount) || 0));
        const standings = groups.map((g) => computeStandings(g.teams, g.fixtures));

        // Single-table Swiss League Phase (UCL / UEL / UECL): Top 16 -> R16 bracket fold
        if (groups.length === 1 && qPer === 16) {
            const S = standings[0];
            const order = [0, 15, 7, 8, 3, 12, 4, 11, 1, 14, 6, 9, 2, 13, 5, 10];
            return order.map((idx) => S[idx]?.team || null);
        }

        // 2-Region League Stage (ACLE West 12 + East 12, Top 8 each -> R16):
        // West half on top (W1vW8, W4vW5, W2vW7, W3vW6), East half on bottom -> West vs East in Final!
        if (groups.length === 2 && qPer === 8 && extra === 0) {
            const [W, E] = standings;
            const halfOrder = [0, 7, 3, 4, 1, 6, 2, 5];
            return [
                ...halfOrder.map((idx) => W[idx]?.team || null),
                ...halfOrder.map((idx) => E[idx]?.team || null),
            ];
        }

        // Preserve classic cross-group pairing for standard 2-group / 4-group Top-2 with 0 extra
        if (qPer === 2 && extra === 0 && groups.length === 2) {
            const [A, B] = standings;
            return [A[0]?.team || null, B[1]?.team || null, B[0]?.team || null, A[1]?.team || null];
        }
        if (qPer === 2 && extra === 0 && groups.length === 4) {
            const [A, B, C, D] = standings;
            return [
                A[0]?.team || null, B[1]?.team || null,
                B[0]?.team || null, A[1]?.team || null,
                C[0]?.team || null, D[1]?.team || null,
                D[0]?.team || null, C[1]?.team || null,
            ];
        }
        // Official 8-group Top-2 (UCL & AFC ACL2 West A-D vs East E-H):
        // Top half of bracket = Groups A-D (West), Bottom half = Groups E-H (East)
        // so West Champion and East Champion only meet in the Single-Leg Final!
        if (qPer === 2 && extra === 0 && groups.length === 8) {
            const [A, B, C, D, E, F, G, H] = standings;
            return [
                A[0]?.team || null, B[1]?.team || null,
                C[0]?.team || null, D[1]?.team || null,
                B[0]?.team || null, A[1]?.team || null,
                D[0]?.team || null, C[1]?.team || null,
                E[0]?.team || null, F[1]?.team || null,
                G[0]?.team || null, H[1]?.team || null,
                F[0]?.team || null, E[1]?.team || null,
                H[0]?.team || null, G[1]?.team || null,
            ];
        }

        // General flexible seeding for any groupCount (2..6), qualifyPerGroup (1..2), bestExtraCount (0..groupCount)
        const directPool = [];
        for (let pos = 0; pos < qPer; pos++) {
            const tier = [];
            standings.forEach((st, idx) => {
                if (st[pos]) tier.push({ ...st[pos], groupId: groups[idx].id });
            });
            tier.sort((a, b) => (b.pts - a.pts) || (b.gd - a.gd) || (b.gf - a.gf));
            directPool.push(...tier);
        }

        const extraPool = extra > 0 ? computeBestExtraTable(groups, qPer).slice(0, extra) : [];
        const seeded = [...directPool, ...extraPool].map((r) => cloneTeam(r.team));

        // Fold seeding (1 vs N, 2 vs N-1, ...) into bracket match pairs
        const n = seeded.length;
        const paired = [];
        let left = 0;
        let right = n - 1;
        while (left < right) {
            paired.push(seeded[left++]);
            paired.push(seeded[right--]);
        }
        if (left === right) paired.push(seeded[left]);
        return paired;
    }

    function areAllFixturesComplete(fixtures) {
        return fixtures.length > 0 && fixtures.every((m) => m.completed);
    }

    global.LeagueEngine = {
        generateRoundRobinFixtures,
        generateSwissLeagueFixtures,
        computeStandings,
        computeLiveStandings,
        createGroups,
        computeBestExtraTable,
        getKnockoutQualifiersFromGroups,
        areAllFixturesComplete,
    };
})(window);
