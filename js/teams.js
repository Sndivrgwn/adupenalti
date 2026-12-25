/* ==========================================================================
   TEAM DATABASE & THESPORTSDB FREE API (v1, key 3)
   Hybrid architecture: instant local database (Liga 1, UCL, Timnas)
   + live online search & league fetch via TheSportsDB Free API.
   ========================================================================== */
(function (global) {
    'use strict';

    const API_BASE = 'https://www.thesportsdb.com/api/v1/json/123';
    const apiCache = new Map();

    const LOCAL_DB = {
        liga1: [
            { name: 'Persib Bandung', abbr: 'PSB', color: '#1d4ed8', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/ea/Persib_Bandung_Crest.svg/330px-Persib_Bandung_Crest.svg.png' },
            { name: 'Persija Jakarta', abbr: 'PSJ', color: '#ea580c', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/7/76/Persija_Jakarta_Football_Logo.png' },
            { name: 'Persebaya', abbr: 'PBY', color: '#15803d', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a1/Persebaya_logo.svg/330px-Persebaya_logo.svg.png' },
            { name: 'Bali United', abbr: 'BLU', color: '#dc2626', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/5e/Bali_United_logo.svg/330px-Bali_United_logo.svg.png' },
            { name: 'PSM Makassar', abbr: 'PSM', color: '#b91c1c', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/4/43/PSM_Makassar_logo.svg/330px-PSM_Makassar_logo.svg.png' },
            { name: 'Borneo FC', abbr: 'BOR', color: '#c2410c', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6c/Borneo_FC_logo_%282021%29.svg/330px-Borneo_FC_logo_%282021%29.svg.png' },
            { name: 'Arema FC', abbr: 'ARE', color: '#2563eb', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c2/Arema_FC_2017_logo.svg/330px-Arema_FC_2017_logo.svg.png' },
            { name: 'Madura United', abbr: 'MAD', color: '#e11d48', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/9/9d/Madura_United_F.C._logo.png' },
            { name: 'Dewa United', abbr: 'DEW', color: '#eab308', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/52/Dewa_United_F.C._logo.svg/330px-Dewa_United_F.C._logo.svg.png' },
            { name: 'PSIS Semarang', abbr: 'SIS', color: '#0284c7', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/05/PSIS_Logo_with_1_star.svg/330px-PSIS_Logo_with_1_star.svg.png' },
            { name: 'Persis Solo', abbr: 'PRS', color: '#dc2626', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d6/Persis_Solo_logo.svg/330px-Persis_Solo_logo.svg.png' },
            { name: 'Barito Putera', abbr: 'BRT', color: '#facc15', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/4/46/Barito_Putera_logo-en.svg/330px-Barito_Putera_logo-en.svg.png' },
            { name: 'Persik Kediri', abbr: 'PSK', color: '#7e22ce', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/4/4c/Persik_Kediri_logo.svg/330px-Persik_Kediri_logo.svg.png' },
            { name: 'PSS Sleman', abbr: 'PSS', color: '#16a34a', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c9/PSS_Sleman_logo.svg/330px-PSS_Sleman_logo.svg.png' },
            { name: 'Persita', abbr: 'PST', color: '#6d28d9', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/95/Persita_logo_%282020%29.svg/330px-Persita_logo_%282020%29.svg.png' },
            { name: 'Malut United', abbr: 'MLT', color: '#b91c1c', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/commons/5/53/Malut_United_Football_Club.png' },
            { name: 'PSBS Biak', abbr: 'BSB', color: '#0ea5e9', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/PSBS_Biak_crest.jpg/330px-PSBS_Biak_crest.jpg' },
            { name: 'Semen Padang', abbr: 'SPD', color: '#dc2626', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/59/Semen_Padang_FC_logo.svg/330px-Semen_Padang_FC_logo.svg.png' },
            { name: 'PSIM Yogyakarta', abbr: 'PIM', color: '#1d4ed8', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/a/a6/PSIM_Yogyakarta_logo.png' },
            { name: 'Persijap Jepara', abbr: 'PJP', color: '#dc2626', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/b/bc/Persijap.png' },
            { name: 'Bhayangkara FC', abbr: 'BHY', color: '#eab308', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6a/Bhayangkara_FC_logo.svg/330px-Bhayangkara_FC_logo.svg.png' },
            { name: 'Java United FC', abbr: 'JVA', color: '#b91c1c', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/e/e8/Java_United_FC.png' },
            { name: 'Garudayaksa FC', abbr: 'GRY', color: '#16a34a', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/3/39/Garudayaksa_logo.png' },
            { name: 'Isenmulang FC', abbr: 'ISM', color: '#0f766e', league: 'Liga 1', badge: 'https://upload.wikimedia.org/wikipedia/en/5/53/Isen_Mulang_FC.png' },
        ],
        ucl: [
            { name: 'Paris SG', abbr: 'PSG', color: '#1e40af', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/6851.png' },
            { name: 'Arsenal', abbr: 'ARS', color: '#dc2626', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/359.png' },
            { name: 'Real Madrid', abbr: 'RMA', color: '#e2e8f0', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/86.png' },
            { name: 'Man City', abbr: 'MCI', color: '#38bdf8', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/382.png' },
            { name: 'Bayern Munich', abbr: 'BAY', color: '#b91c1c', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/132.png' },
            { name: 'Inter Milan', abbr: 'INT', color: '#1d4ed8', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/103.png' },
            { name: 'Barcelona', abbr: 'BAR', color: '#991b1b', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/83.png' },
            { name: 'Liverpool', abbr: 'LIV', color: '#e11d48', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/364.png' },
            { name: 'Atletico Madrid', abbr: 'ATM', color: '#dc2626', league: 'UCL', badge: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f9/Atletico_Madrid_Logo_2024.svg/330px-Atletico_Madrid_Logo_2024.svg.png' },
            { name: 'Dortmund', abbr: 'BVB', color: '#eab308', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/124.png' },
            { name: 'AC Milan', abbr: 'ACM', color: '#991b1b', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/103.png' },
            { name: 'Juventus', abbr: 'JUV', color: '#cbd5e1', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/111.png' },
            { name: 'Chelsea', abbr: 'CHE', color: '#2563eb', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/363.png' },
            { name: 'Benfica', abbr: 'BEN', color: '#ef4444', league: 'UCL', badge: '' },
            { name: 'Leverkusen', abbr: 'B04', color: '#dc2626', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/131.png' },
            { name: 'Sporting CP', abbr: 'SCP', color: '#16a34a', league: 'UCL', badge: '' },
            { name: 'Napoli', abbr: 'NAP', color: '#0284c7', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/114.png' },
            { name: 'Atalanta', abbr: 'ATA', color: '#1d4ed8', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/105.png' },
            { name: 'Aston Villa', abbr: 'AVL', color: '#7f1d1d', league: 'UCL', badge: 'https://a.espncdn.com/i/teamlogos/soccer/500/362.png' },
            { name: 'FC Porto', abbr: 'POR', color: '#1e40af', league: 'UCL', badge: '' },
        ],
        national: [
            { name: 'Indonesia', abbr: 'IDN', color: '#dc2626', league: 'Timnas', badge: '' },
            { name: 'Argentina', abbr: 'ARG', color: '#38bdf8', league: 'Timnas', badge: '' },
            { name: 'France', abbr: 'FRA', color: '#1d4ed8', league: 'Timnas', badge: '' },
            { name: 'Brazil', abbr: 'BRA', color: '#eab308', league: 'Timnas', badge: '' },
            { name: 'Spain', abbr: 'ESP', color: '#dc2626', league: 'Timnas', badge: '' },
            { name: 'England', abbr: 'ENG', color: '#e2e8f0', league: 'Timnas', badge: '' },
            { name: 'Germany', abbr: 'GER', color: '#94a3b8', league: 'Timnas', badge: '' },
            { name: 'Portugal', abbr: 'POR', color: '#b91c1c', league: 'Timnas', badge: '' },
            { name: 'Netherlands', abbr: 'NED', color: '#f97316', league: 'Timnas', badge: '' },
            { name: 'Italy', abbr: 'ITA', color: '#2563eb', league: 'Timnas', badge: '' },
            { name: 'Japan', abbr: 'JPN', color: '#1e3a8a', league: 'Timnas', badge: '' },
            { name: 'South Korea', abbr: 'KOR', color: '#e11d48', league: 'Timnas', badge: '' },
            { name: 'Croatia', abbr: 'CRO', color: '#ef4444', league: 'Timnas', badge: '' },
            { name: 'Morocco', abbr: 'MAR', color: '#991b1b', league: 'Timnas', badge: '' },
            { name: 'Uruguay', abbr: 'URU', color: '#60a5fa', league: 'Timnas', badge: '' },
            { name: 'Belgium', abbr: 'BEL', color: '#dc2626', league: 'Timnas', badge: '' },
            { name: 'Colombia', abbr: 'COL', color: '#facc15', league: 'Timnas', badge: '' },
            { name: 'Switzerland', abbr: 'SUI', color: '#dc2626', league: 'Timnas', badge: '' },
            { name: 'Denmark', abbr: 'DEN', color: '#e11d48', league: 'Timnas', badge: '' },
            { name: 'Senegal', abbr: 'SEN', color: '#16a34a', league: 'Timnas', badge: '' },
        ],
    };

    const ONLINE_LEAGUES = [
        { label: 'Premier League', query: 'English Premier League' },
        { label: 'La Liga', query: 'Spanish La Liga' },
        { label: 'Serie A', query: 'Italian Serie A' },
        { label: 'Bundesliga', query: 'German Bundesliga' },
        { label: 'Ligue 1', query: 'French Ligue 1' },
        { label: 'Liga 1 ID', query: 'Indonesian Super League' },
    ];

    function deriveAbbr(name) {
        const clean = (name || 'TEM').replace(/[^a-zA-Z0-9\s]/g, '').trim();
        const words = clean.split(/\s+/).filter(Boolean);
        if (words.length >= 3) {
            return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
        }
        if (words.length === 2) {
            return (words[0].slice(0, 2) + words[1][0]).toUpperCase();
        }
        return clean.slice(0, 3).toUpperCase().padEnd(3, 'X');
    }

    function normalizeHex(raw, fallback = '#1e40af') {
        if (!raw || typeof raw !== 'string') return fallback;
        const m = raw.trim().match(/^#?([0-9a-fA-F]{6})$/);
        return m ? `#${m[1]}` : fallback;
    }

    function mapApiTeam(raw) {
        const name = (raw.strTeam || 'Unknown').trim();
        const shortRaw = (raw.strTeamShort || '').replace(/[^a-zA-Z0-9]/g, '').trim();
        const abbr = (shortRaw.length >= 2 ? shortRaw.slice(0, 3) : deriveAbbr(name)).toUpperCase();
        const color = normalizeHex(raw.strColour1) || normalizeHex(raw.strColour2) || '#1e40af';
        const badge = raw.strBadge || raw.strTeamBadge || raw.strLogo || '';
        return {
            name: name.slice(0, 24),
            abbr,
            color,
            badge,
            league: raw.strLeague || raw.strCountry || 'TheSportsDB',
        };
    }

    async function searchOnlineTeams(query) {
        const q = (query || '').trim();
        if (q.length < 2) return [];
        const cacheKey = `search:${q.toLowerCase()}`;
        if (apiCache.has(cacheKey)) return apiCache.get(cacheKey);

        const url = `${API_BASE}/searchteams.php?t=${encodeURIComponent(q)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const list = (data.teams || [])
            .filter((t) => !t.strSport || t.strSport.toLowerCase() === 'soccer')
            .slice(0, 24)
            .map(mapApiTeam);

        apiCache.set(cacheKey, list);
        return list;
    }

    async function fetchOnlineLeague(leagueName) {
        const cacheKey = `league:${leagueName.toLowerCase()}`;
        if (apiCache.has(cacheKey)) return apiCache.get(cacheKey);

        const url = `${API_BASE}/search_all_teams.php?l=${encodeURIComponent(leagueName)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const list = (data.teams || [])
            .filter((t) => !t.strSport || t.strSport.toLowerCase() === 'soccer')
            .map(mapApiTeam);

        apiCache.set(cacheKey, list);
        return list;
    }

    function getLocalCategory(cat) {
        return (LOCAL_DB[cat] || []).map((t) => ({ ...t }));
    }

    function searchLocal(query) {
        const q = (query || '').trim().toLowerCase();
        const all = [...LOCAL_DB.liga1, ...LOCAL_DB.ucl, ...LOCAL_DB.national];
        if (!q) return all.map((t) => ({ ...t }));
        return all
            .filter((t) =>
                t.name.toLowerCase().includes(q) ||
                t.abbr.toLowerCase().includes(q) ||
                t.league.toLowerCase().includes(q)
            )
            .map((t) => ({ ...t }));
    }

    global.TeamDatabase = {
        LOCAL_DB,
        ONLINE_LEAGUES,
        getLocalCategory,
        searchLocal,
        searchOnlineTeams,
        fetchOnlineLeague,
        deriveAbbr,
    };
})(window);
