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
     * Calculates sorted standings table from a team list and fixtures array.
     */
    function computeStandings(teams, fixtures) {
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
                form: [],
            });
        });

        fixtures.forEach((m) => {
            if (!m.completed) return;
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
        rows.sort((a, b) => {
            if (b.pts !== a.pts) return b.pts - a.pts;
            if (b.gd !== a.gd) return b.gd - a.gd;
            if (b.gf !== a.gf) return b.gf - a.gf;
            return a.team.name.localeCompare(b.team.name);
        });
        return rows;
    }

    /**
     * Splits teams into 2 to 6 balanced groups (A..F) and builds randomized fixtures for each group.
     */
    function createGroups(teams, { groupCount = 2, doubleRound = false, halfMinutes = 5 } = {}) {
        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        const maxGroups = Math.min(6, Math.max(2, Math.floor(teams.length / 2)));
        const count = Math.max(2, Math.min(maxGroups, Math.round(Number(groupCount) || 2)));
        const groups = Array.from({ length: count }, (_, idx) => ({
            id: letters[idx],
            name: `GROUP ${letters[idx]}`,
            teams: [],
            fixtures: [],
        }));

        const shuffled = shuffleArray(teams.map(cloneTeam));
        shuffled.forEach((t, i) => {
            groups[i % count].teams.push(t);
        });

        groups.forEach((g) => {
            g.fixtures = generateRoundRobinFixtures(g.teams, {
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
        const qPer = Math.max(1, Math.min(2, Number(qualifyPerGroup) || 1));
        const extra = Math.max(0, Math.min(groups.length, Number(bestExtraCount) || 0));
        const standings = groups.map((g) => computeStandings(g.teams, g.fixtures));

        // Preserve classic cross-group pairing for standard 2-group / 4-group Top-2 with 0 extra
        if (qPer === 2 && extra === 0 && groups.length === 2) {
            const [A, B] = standings;
            return [A[0]?.team || null, B[1]?.team || null, B[0]?.team || null, A[1]?.team || null];
        }
        if (qPer === 2 && extra === 0 && groups.length === 4) {
            const [A, B, C, D] = standings;
            return [
                A[0]?.team || null, B[1]?.team || null,
                C[0]?.team || null, D[1]?.team || null,
                B[0]?.team || null, A[1]?.team || null,
                D[0]?.team || null, C[1]?.team || null,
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
        computeStandings,
        createGroups,
        computeBestExtraTable,
        getKnockoutQualifiersFromGroups,
        areAllFixturesComplete,
    };
})(window);
