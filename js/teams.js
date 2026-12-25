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
            { name: 'Persib Bandung', abbr: 'PSB', color: '#1d4ed8', league: 'Liga 1', badge: '' },
            { name: 'Persija Jakarta', abbr: 'PSJ', color: '#ea580c', league: 'Liga 1', badge: '' },
            { name: 'Persebaya', abbr: 'PBY', color: '#15803d', league: 'Liga 1', badge: '' },
            { name: 'Bali United', abbr: 'BLU', color: '#dc2626', league: 'Liga 1', badge: '' },
            { name: 'PSM Makassar', abbr: 'PSM', color: '#b91c1c', league: 'Liga 1', badge: '' },
            { name: 'Borneo FC', abbr: 'BOR', color: '#c2410c', league: 'Liga 1', badge: '' },
            { name: 'Arema FC', abbr: 'ARE', color: '#2563eb', league: 'Liga 1', badge: '' },
            { name: 'Madura United', abbr: 'MAD', color: '#e11d48', league: 'Liga 1', badge: '' },
            { name: 'Dewa United', abbr: 'DEW', color: '#eab308', league: 'Liga 1', badge: '' },
            { name: 'PSIS Semarang', abbr: 'SIS', color: '#0284c7', league: 'Liga 1', badge: '' },
            { name: 'Persis Solo', abbr: 'PRS', color: '#dc2626', league: 'Liga 1', badge: '' },
            { name: 'Barito Putera', abbr: 'BRT', color: '#facc15', league: 'Liga 1', badge: '' },
            { name: 'Persik Kediri', abbr: 'PSK', color: '#7e22ce', league: 'Liga 1', badge: '' },
            { name: 'PSS Sleman', abbr: 'PSS', color: '#16a34a', league: 'Liga 1', badge: '' },
            { name: 'Persita', abbr: 'PST', color: '#6d28d9', league: 'Liga 1', badge: '' },
            { name: 'Malut United', abbr: 'MLT', color: '#b91c1c', league: 'Liga 1', badge: '' },
            { name: 'PSBS Biak', abbr: 'BSB', color: '#0ea5e9', league: 'Liga 1', badge: '' },
            { name: 'Semen Padang', abbr: 'SPD', color: '#dc2626', league: 'Liga 1', badge: '' },
            { name: 'Persikabo', abbr: 'PKB', color: '#15803d', league: 'Liga 1', badge: '' },
            { name: 'Bhayangkara FC', abbr: 'BHY', color: '#eab308', league: 'Liga 1', badge: '' },
        ],
        ucl: [
            { name: 'Paris SG', abbr: 'PSG', color: '#1e40af', league: 'UCL', badge: '' },
            { name: 'Arsenal', abbr: 'ARS', color: '#dc2626', league: 'UCL', badge: '' },
            { name: 'Real Madrid', abbr: 'RMA', color: '#e2e8f0', league: 'UCL', badge: '' },
            { name: 'Man City', abbr: 'MCI', color: '#38bdf8', league: 'UCL', badge: '' },
            { name: 'Bayern Munich', abbr: 'BAY', color: '#b91c1c', league: 'UCL', badge: '' },
            { name: 'Inter Milan', abbr: 'INT', color: '#1d4ed8', league: 'UCL', badge: '' },
            { name: 'Barcelona', abbr: 'BAR', color: '#991b1b', league: 'UCL', badge: '' },
            { name: 'Liverpool', abbr: 'LIV', color: '#e11d48', league: 'UCL', badge: '' },
            { name: 'Atletico Madrid', abbr: 'ATM', color: '#dc2626', league: 'UCL', badge: '' },
            { name: 'Dortmund', abbr: 'BVB', color: '#eab308', league: 'UCL', badge: '' },
            { name: 'AC Milan', abbr: 'ACM', color: '#991b1b', league: 'UCL', badge: '' },
            { name: 'Juventus', abbr: 'JUV', color: '#cbd5e1', league: 'UCL', badge: '' },
            { name: 'Chelsea', abbr: 'CHE', color: '#2563eb', league: 'UCL', badge: '' },
            { name: 'Benfica', abbr: 'BEN', color: '#ef4444', league: 'UCL', badge: '' },
            { name: 'Leverkusen', abbr: 'B04', color: '#dc2626', league: 'UCL', badge: '' },
            { name: 'Sporting CP', abbr: 'SCP', color: '#16a34a', league: 'UCL', badge: '' },
            { name: 'Napoli', abbr: 'NAP', color: '#0284c7', league: 'UCL', badge: '' },
            { name: 'Atalanta', abbr: 'ATA', color: '#1d4ed8', league: 'UCL', badge: '' },
            { name: 'Aston Villa', abbr: 'AVL', color: '#7f1d1d', league: 'UCL', badge: '' },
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
