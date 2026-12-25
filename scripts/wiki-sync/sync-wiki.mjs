#!/usr/bin/env node
/**
 * ============================================================================
 * WIKIPEDIA CURRENT SQUAD COLLECTOR & POSTGRESQL SQL EXPORTER
 * Free, zero API key, batched MediaWiki API (15 clubs/request -> ~20 req total!)
 * Extracts: name, shirt_number, nationality, position (GK/DF/MF/FW), is_captain, is_loan
 * Outputs:
 *   1. scripts/wiki-sync/football_seed.sql  (PostgreSQL / Supabase ready)
 *   2. js/squads-data.js                    (Zero-latency local browser cache)
 * ============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const DB_FILE = path.join(__dirname, 'db.json');
const SQL_OUT = path.join(__dirname, 'football_seed.sql');
const APP_SQUADS_OUT = path.join(ROOT_DIR, 'js', 'squads-data.js');

// Load our existing CompetitionsDB (14 leagues + 19 continental pools = 325 clubs)
global.window = {};
require(path.join(ROOT_DIR, 'js', 'teams.js'));
require(path.join(ROOT_DIR, 'js', 'competitions.js'));
const CDB = global.window.CompetitionsDB;

// Exact English Wikipedia page titles for clubs whose short name differs from Wiki title
const WIKI_TITLE_OVERRIDES = {
    'Persebaya': 'Persebaya Surabaya',
    'Bali United': 'Bali United F.C.',
    'Borneo FC': 'Borneo F.C. Samarinda',
    'Arema FC': 'Arema F.C.',
    'Madura United': 'Madura United F.C.',
    'Dewa United': 'Dewa United Banten F.C.',
    'Persita': 'Persita Tangerang',
    'Bhayangkara FC': 'Bhayangkara Presisi Indonesia F.C.',
    'Java United FC': 'Malut United F.C.',
    'Garudayaksa FC': 'Garudayaksa F.C.',
    'Isenmulang FC': 'Adhyaksa F.C.',
    'Barito Putera': 'PS Barito Putera',
    'Semen Padang': 'Semen Padang F.C.',
    'Persiraja Aceh': 'Persiraja Banda Aceh',
    'Deltras FC': 'Deltras F.C.',
    'Crystal Palace': 'Crystal Palace F.C.',
    'Willem II': 'Willem II (football club)',
    'Al Wakrah SC': 'Al-Wakrah SC',
    'Al-Raed': 'Al-Raed SFC',
    'Tainan City FC': 'Tainan City F.C.',
    'Sriwijaya FC': 'Sriwijaya FC',
    'Gresik United': 'Gresik United F.C.',
    'Nusantara United': 'Nusantara United F.C.',
    'Johor Darul Tazim': "Johor Darul Ta'zim F.C.",
    'Selangor FC': 'Selangor F.C.',
    'Terengganu FC': 'Terengganu F.C.',
    'Sabah FC': 'Sabah F.C. (Malaysia)',
    'Kuala Lumpur City': 'Kuala Lumpur City F.C.',
    'Kuching City': 'Kuching City F.C.',
    'Sri Pahang FC': 'Sri Pahang F.C.',
    'Kedah Darul Aman': 'Kedah Darul Aman F.C.',
    'Perak FC': 'Perak F.C.',
    'Penang FC': 'Penang F.C.',
    'PDRM FC': 'PDRM F.C.',
    'Negeri Sembilan': 'Negeri Sembilan F.C.',
    'Kelantan DN': 'Kelantan Darul Naim F.C.',
    'Melaka FC': 'Melaka F.C.',
    'Buriram United': 'Buriram United F.C.',
    'Bangkok United': 'Bangkok United F.C.',
    'BG Pathum United': 'BG Pathum United F.C.',
    'Port FC': 'Port F.C.',
    'Muangthong United': 'Muangthong United F.C.',
    'Ratchaburi FC': 'Ratchaburi F.C.',
    'Chiangrai United': 'Chiangrai United F.C.',
    'Lamphun Warriors': 'Lamphun Warriors F.C.',
    'Uthai Thani FC': 'Uthai Thani F.C.',
    'Prachuap FC': 'PT Prachuap F.C.',
    'Nakhon Ratchasima': 'Nakhon Ratchasima F.C.',
    'Sukhothai FC': 'Sukhothai F.C.',
    'Rayong FC': 'Rayong F.C.',
    'Nongbua Pitchaya': 'Nongbua Pitchaya F.C.',
    'Khon Kaen United': 'Khon Kaen United F.C.',
    'Nakhon Pathom': 'Nakhon Pathom United F.C.',
    'Nam Dinh FC': 'Thep Xanh Nam Dinh F.C.',
    'Cong An Ha Noi': 'Cong An Hanoi FC',
    'The Cong-Viettel': 'Thể Công-Viettel FC',
    'Thanh Hoa FC': 'Thanh Hoa FC',
    'Binh Duong FC': 'Becamex Bình Dương F.C.',
    'Hai Phong FC': 'Hải Phòng F.C.',
    'Hoang Anh Gia Lai': 'Hoàng Anh Gia Lai F.C.',
    'Binh Dinh FC': 'Quy Nhon United FC',
    'Hong Linh Ha Tinh': 'Hong Linh Ha Tinh FC',
    'Ho Chi Minh City': 'Ho Chi Minh City F.C.',
    'Quang Nam FC': 'Quang Nam FC',
    'Song Lam Nghe An': 'Sông Lam Nghệ An F.C.',
    'SHB Da Nang': 'SHB Đà Nẵng F.C.',
    'Machida Zelvia': 'FC Machida Zelvia',
    'Yokohama F Marinos': 'Yokohama F. Marinos',
    'Ulsan HD': 'Ulsan HD FC',
    'Jeonbuk Hyundai': 'Jeonbuk Hyundai Motors FC',
    'Daejeon Hana': 'Daejeon Hana Citizen FC',
    'Jeju SK': 'Jeju SK FC',
    'Al-Hilal': 'Al-Hilal SFC',
    'Al-Ittihad': 'Al-Ittihad Club (Jeddah)',
    'Al-Nassr': 'Al-Nassr FC',
    'Al-Ahli Saudi': 'Al-Ahli Saudi FC',
    'Al-Qadsiah': 'Al-Qadsiah FC',
    'Al-Shabab': 'Al-Shabab FC (Riyadh)',
    'Al-Taawoun': 'Al-Taawoun FC',
    'Al-Ettifaq': 'Al-Ettifaq FC',
    'Al-Riyadh': 'Al-Riyadh SC',
    'Al-Khaleej': 'Al-Khaleej FC',
    'Al-Fayha': 'Al-Fayha FC',
    'Al-Fateh': 'Al-Fateh SC',
    'Al-Raed': 'Al-Raed SFC',
    'Al-Okhdood': 'Al-Okhdood Club',
    'Al-Kholood': 'Al-Kholood Club',
    'Al-Orobah': 'Al-Orobah FC',
    'Al-Wehda': 'Al-Wehda FC (Mecca)',
    'Man City': 'Manchester City F.C.',
    'Man United': 'Manchester United F.C.',
    'Newcastle': 'Newcastle United F.C.',
    'Tottenham': 'Tottenham Hotspur F.C.',
    'West Ham': 'West Ham United F.C.',
    'Wolves': 'Wolverhampton Wanderers F.C.',
    'Brighton': 'Brighton & Hove Albion F.C.',
    'Bournemouth': 'AFC Bournemouth',
    'Liverpool': 'Liverpool F.C.',
    'Arsenal': 'Arsenal F.C.',
    'Chelsea': 'Chelsea F.C.',
    'Fulham': 'Fulham F.C.',
    'Brentford': 'Brentford F.C.',
    'Everton': 'Everton F.C.',
    'Southampton': 'Southampton F.C.',
    'Barcelona': 'FC Barcelona',
    'Real Madrid': 'Real Madrid CF',
    'Atletico Madrid': 'Atlético Madrid',
    'Villarreal': 'Villarreal CF',
    'Girona': 'Girona FC',
    'Osasuna': 'CA Osasuna',
    'Mallorca': 'RCD Mallorca',
    'Sevilla': 'Sevilla FC',
    'Getafe': 'Getafe CF',
    'Espanyol': 'RCD Espanyol',
    'Alaves': 'Deportivo Alavés',
    'Valencia': 'Valencia CF',
    'Leganes': 'CD Leganés',
    'Las Palmas': 'UD Las Palmas',
    'Valladolid': 'Real Valladolid',
    'Napoli': 'SSC Napoli',
    'Atalanta': 'Atalanta BC',
    'Juventus': 'Juventus FC',
    'Lazio': 'SS Lazio',
    'Fiorentina': 'ACF Fiorentina',
    'Bologna': 'Bologna FC 1909',
    'Udinese': 'Udinese Calcio',
    'Torino': 'Torino FC',
    'Genoa': 'Genoa CFC',
    'Como': 'Como 1907',
    'Cagliari': 'Cagliari Calcio',
    'Parma': 'Parma Calcio 1913',
    'Lecce': 'US Lecce',
    'Empoli': 'Empoli FC',
    'Venezia': 'Venezia FC',
    'Monza': 'AC Monza',
    'Bayern Munich': 'FC Bayern Munich',
    'Leverkusen': 'Bayer 04 Leverkusen',
    'Dortmund': 'Borussia Dortmund',
    'Stuttgart': 'VfB Stuttgart',
    'Freiburg': 'SC Freiburg',
    'Mainz 05': '1. FSV Mainz 05',
    'Werder Bremen': 'SV Werder Bremen',
    'Gladbach': 'Borussia Mönchengladbach',
    'Wolfsburg': 'VfL Wolfsburg',
    'Augsburg': 'FC Augsburg',
    'Union Berlin': '1. FC Union Berlin',
    'Hoffenheim': 'TSG 1899 Hoffenheim',
    'St. Pauli': 'FC St. Pauli',
    'Heidenheim': '1. FC Heidenheim',
    'Bochum': 'VfL Bochum',
    'Paris SG': 'Paris Saint-Germain F.C.',
    'Marseille': 'Olympique de Marseille',
    'Monaco': 'AS Monaco FC',
    'Lille': 'Lille OSC',
    'Nice': 'OGC Nice',
    'Lyon': 'Olympique Lyonnais',
    'Lens': 'RC Lens',
    'Strasbourg': 'RC Strasbourg Alsace',
    'Brest': 'Stade Brestois 29',
    'Toulouse': 'Toulouse FC',
    'Auxerre': 'AJ Auxerre',
    'Rennes': 'Stade Rennais F.C.',
    'Reims': 'Stade de Reims',
    'Angers': 'Angers SCO',
    'Nantes': 'FC Nantes',
    'Saint-Etienne': 'AS Saint-Étienne',
    'Le Havre': 'Le Havre AC',
    'Montpellier': 'Montpellier HSC',
    'Ajax': 'AFC Ajax',
    'Feyenoord': 'Feyenoord',
    'Heerenveen': 'SC Heerenveen',
    'Heracles': 'Heracles Almelo',
    'Al-Wasl FC': 'Al Wasl F.C.',
    'Shabab Al Ahli': 'Shabab Al Ahli Club',
    'Al Jazira': 'Al Jazira Club',
    'Persepolis FC': 'Persepolis F.C.',
    'Esteghlal FC': 'Esteghlal F.C.',
    'Sepahan SC': 'Sepahan S.C.',
    'Tractor SC': 'Tractor S.C.',
    'Pakhtakor': 'Pakhtakor FC',
    'Nasaf Qarshi': 'FC Nasaf',
    'Navbahor': 'PFC Navbahor Namangan',
    'Al-Hussein Irbid': 'Al-Hussein SC (Irbid)',
    'Al-Faisaly': 'Al-Faisaly SC',
    'Mohun Bagan SG': 'Mohun Bagan Super Giant',
    'Shanghai Port': 'Shanghai Port F.C.',
    'Shanghai Shenhua': 'Shanghai Shenhua F.C.',
    'Shandong Taishan': 'Shandong Taishan F.C.',
    'Zhejiang FC': 'Zhejiang Professional F.C.',
    'Beijing Guoan': 'Beijing Guoan F.C.',
    'Central Coast': 'Central Coast Mariners FC',
    'Melbourne Victory': 'Melbourne Victory FC',
    'Lion City Sailors': 'Lion City Sailors FC',
    'Tampines Rovers': 'Tampines Rovers FC',
    'Geylang Intl': 'Geylang International FC',
    'Eastern SC': 'Eastern Sports Club',
    'Kaya-Iloilo': 'Kaya F.C.–Iloilo',
    'Dynamic Herb Cebu': 'Cebu F.C.',
    'Stallion Laguna': 'Stallion Laguna F.C.',
    'Svay Rieng FC': 'Preah Khan Reach Svay Rieng FC',
    'Shan United': 'Shan United F.C.',
    'Young Elephants': 'Young Elephants FC',
    'Benfica': 'S.L. Benfica',
    'SC Braga': 'S.C. Braga',
    'Club Brugge': 'Club Brugge KV',
    'Anderlecht': 'R.S.C. Anderlecht',
    'Union SG': 'Royale Union Saint-Gilloise',
    'KAA Gent': 'K.A.A. Gent',
    'Celtic': 'Celtic F.C.',
    'Rangers': 'Rangers F.C.',
    'Hearts': 'Heart of Midlothian F.C.',
    'RB Salzburg': 'FC Red Bull Salzburg',
    'Sturm Graz': 'SK Sturm Graz',
    'Rapid Wien': 'SK Rapid Wien',
    'Galatasaray': 'Galatasaray S.K. (football)',
    'Fenerbahce': 'Fenerbahçe S.K. (football)',
    'Besiktas': 'Beşiktaş J.K.',
    'Basaksehir': 'İstanbul Başakşehir F.K.',
    'Shakhtar Donetsk': 'FC Shakhtar Donetsk',
    'Dinamo Zagreb': 'GNK Dinamo Zagreb',
    'Sparta Prague': 'AC Sparta Prague',
    'Slavia Prague': 'SK Slavia Prague',
    'Olympiacos': 'Olympiacos F.C.',
    'PAOK': 'PAOK FC',
    'FC Copenhagen': 'F.C. Copenhagen',
    'Young Boys': 'BSC Young Boys',
    'Bodo/Glimt': 'FK Bodø/Glimt',
    'Ferencvaros': 'Ferencvárosi TC',
};

function slugify(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function sqlStr(val) {
    if (val === null || val === undefined) return 'NULL';
    return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlInt(val) {
    return Number.isFinite(Number(val)) && val !== null && val !== '' ? String(Math.round(Number(val))) : 'NULL';
}

function cleanWikiName(raw) {
    if (!raw) return '';
    let s = raw
        .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
        .replace(/<ref[^>]*\/>/gi, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\{\{sortname\|([^|}]+)\|([^|}]+)(?:\|[^}]*)?\}\}/gi, '$1 $2')
        .replace(/\{\{ill\|([^|}]+)(?:\|[^}]*)?\}\}/gi, '$1')
        .replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1')
        .replace(/\[\[([^\]]+)\]\]/g, '$1')
        .replace(/\{\{[^}]+\}\}/g, '')
        .replace(/''+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    // Strip trailing disambiguation like "(footballer)" if any slipped through
    s = s.replace(/\s*\([^)]*football[^)]*\)\s*$/i, '').trim();
    return s;
}

/**
 * Parses Wikipedia Current Squad section wikitext for {{Fs player|...}} templates.
 * Stops before "Out on loan" / "Other players under contract" / "Reserve" subsections!
 */
function parseSquadFromWikitext(wikitext) {
    if (!wikitext) return [];

    // Narrow down to the Current Squad / First-team squad section if present
    const squadHeaderMatch = wikitext.match(/==+\s*(?:Current squad|First[- ]team squad|Players|Squad)\s*==+/i);
    let section = squadHeaderMatch ? wikitext.slice(squadHeaderMatch.index) : wikitext;

    // Cut off at Out on loan / Coaching / Reserve / Next major section
    const stopMatch = section.slice(30).search(
        /==+\s*(?:Out on loan|Other players|Reserve|Academy|Youth|Coaching|Staff|Technical|Management|Honours|Transfers|Former players|Notable players|Club officials|Current technical|Season)\b/i
    );
    if (stopMatch > 0) {
        section = section.slice(0, stopMatch + 30);
    }

    const players = [];
    const seen = new Set();

    // Match {{Fs player|...}}, {{Fs player2|...}}, {{Football squad player|...}}
    const tplRegex = /\{\{\s*(?:Fs player2?|Football squad player)\s*\|([\s\S]*?)\}\}/gi;
    let m;
    while ((m = tplRegex.exec(section)) !== null) {
        const body = m[1];
        // Split top-level pipes (ignoring pipes inside [[...]] or {{...}})
        const parts = [];
        let buf = '';
        let depthSq = 0;
        let depthCu = 0;
        for (let i = 0; i < body.length; i++) {
            const ch = body[i];
            const next = body[i + 1];
            if (ch === '[' && next === '[') { depthSq++; buf += '[['; i++; continue; }
            if (ch === ']' && next === ']') { depthSq = Math.max(0, depthSq - 1); buf += ']]'; i++; continue; }
            if (ch === '{' && next === '{') { depthCu++; buf += '{{'; i++; continue; }
            if (ch === '}' && next === '}') { depthCu = Math.max(0, depthCu - 1); buf += '}}'; i++; continue; }
            if (ch === '|' && depthSq === 0 && depthCu === 0) {
                parts.push(buf);
                buf = '';
            } else {
                buf += ch;
            }
        }
        if (buf) parts.push(buf);

        const kv = {};
        for (const p of parts) {
            const eq = p.indexOf('=');
            if (eq > 0) {
                const k = p.slice(0, eq).trim().toLowerCase();
                const v = p.slice(eq + 1).trim();
                kv[k] = v;
            }
        }

        const name = cleanWikiName(kv.name || '');
        if (!name || name.length < 2) continue;
        const lowKey = name.toLowerCase();
        if (seen.has(lowKey)) continue;
        seen.add(lowKey);

        const noNum = parseInt((kv.no || '').replace(/[^0-9]/g, ''), 10);
        const shirtNumber = Number.isFinite(noNum) && noNum > 0 && noNum <= 99 ? noNum : null;
        const nat = (kv.nat || '').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3);
        const posRaw = (kv.pos || '').replace(/[^A-Za-z]/g, '').toUpperCase();
        const pos = ['GK', 'DF', 'MF', 'FW'].includes(posRaw) ? posRaw : '';
        const other = (kv.other || '').toLowerCase();
        const isCaptain = /\bcaptain\b/.test(other) && !/vice/.test(other);
        const isLoan = /\bon loan\b|\bloan\b/.test(other);

        players.push({
            name,
            no: shirtNumber,
            nat,
            pos,
            cap: isCaptain,
            loan: isLoan,
        });
    }

    return players;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWikiWikitextBatch(titles, lang = 'en') {
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(titles.join('|'))}`;
    const res = await fetch(url, {
        headers: { 'User-Agent': 'AduPenaltiSquadSync/1.0 (personal football project)' },
    });
    const txt = await res.text();
    if (!txt.trim().startsWith('{')) {
        throw new Error(`Wiki ${lang} non-JSON response (rate-limit or error)`);
    }
    const json = JSON.parse(txt);
    const normMap = new Map();
    (json.query?.normalized || []).forEach((n) => normMap.set(n.to, n.from));
    const redirMap = new Map();
    (json.query?.redirects || []).forEach((r) => redirMap.set(r.to, r.from));

    const out = new Map(); // original requested title (lowercase) -> wikitext
    Object.values(json.query?.pages || {}).forEach((p) => {
        const content = p.revisions?.[0]?.slots?.main?.['*'] || '';
        if (!content) return;
        let orig = p.title;
        if (redirMap.has(orig)) orig = redirMap.get(orig);
        if (normMap.has(orig)) orig = normMap.get(orig);
        out.set(orig.toLowerCase(), content);
    });
    return out;
}

function exportPostgresSql(db) {
    const lines = [
        '-- ============================================================================',
        `-- Generated by scripts/wiki-sync/sync-wiki.mjs on ${new Date().toISOString()}`,
        '-- Import: psql -d mydb -f scripts/wiki-sync/schema.sql && psql -d mydb -f scripts/wiki-sync/football_seed.sql',
        '-- ============================================================================',
        'begin;',
        '',
        '-- 1. LEAGUES',
    ];

    for (const lg of CDB.getAllPools()) {
        lines.push(
            `insert into public.leagues (id, name, country, region, logo_url, synced_at) values (` +
            `${sqlStr(lg.id)}, ${sqlStr(lg.name)}, ${sqlStr(lg.country || '')}, ${sqlStr(lg.region || '')}, ${sqlStr(lg.logo || '')}, ${sqlStr(new Date().toISOString())}) ` +
            `on conflict (id) do update set name = excluded.name, logo_url = excluded.logo_url, synced_at = excluded.synced_at;`
        );
    }

    lines.push('', '-- 2. TEAMS');
    const nowIso = new Date().toISOString();
    let totalPlayers = 0;
    const playerSqlLines = [];

    for (const lg of CDB.getAllPools()) {
        for (const t of lg.teams) {
            const teamId = `${lg.id}__${slugify(t.name)}`;
            const rec = db.squads[t.name.toLowerCase()];
            const syncedAt = rec?.syncedAt || null;
            lines.push(
                `insert into public.teams (id, league_id, name, abbr, color, country, logo_url, squad_synced_at, synced_at) values (` +
                `${sqlStr(teamId)}, ${sqlStr(lg.id)}, ${sqlStr(t.name)}, ${sqlStr(t.abbr)}, ${sqlStr(t.color || '#1e40af')}, ` +
                `${sqlStr(lg.country || '')}, ${sqlStr(t.badge || '')}, ${sqlStr(syncedAt)}, ${sqlStr(nowIso)}) ` +
                `on conflict (id) do update set name = excluded.name, logo_url = excluded.logo_url, squad_synced_at = coalesce(excluded.squad_synced_at, public.teams.squad_synced_at), synced_at = excluded.synced_at;`
            );

            if (rec && Array.isArray(rec.players)) {
                for (const p of rec.players) {
                    const playerId = `${teamId}__${slugify(p.name)}`;
                    totalPlayers++;
                    playerSqlLines.push(
                        `insert into public.players (id, team_id, league_id, name, shirt_number, nationality, position, is_captain, is_loan, synced_at) values (` +
                        `${sqlStr(playerId)}, ${sqlStr(teamId)}, ${sqlStr(lg.id)}, ${sqlStr(p.name)}, ${sqlInt(p.no)}, ${sqlStr(p.nat || '')}, ` +
                        `${sqlStr(p.pos || '')}, ${p.cap ? 'true' : 'false'}, ${p.loan ? 'true' : 'false'}, ${sqlStr(syncedAt || nowIso)}) ` +
                        `on conflict (id) do update set shirt_number = excluded.shirt_number, nationality = excluded.nationality, position = excluded.position, is_captain = excluded.is_captain, is_loan = excluded.is_loan, synced_at = excluded.synced_at;`
                    );
                }
            }
        }
    }

    lines.push('', '-- 3. PLAYERS', ...playerSqlLines, '', 'commit;');
    fs.writeFileSync(SQL_OUT, lines.join('\n'), 'utf8');
    console.log(`[SQL] Exported ${CDB.getAllPools().length} leagues, ${totalPlayers} players -> ${path.relative(ROOT_DIR, SQL_OUT)}`);
}

function exportAppSquadsJs(db) {
    const out = {};
    for (const [lowName, rec] of Object.entries(db.squads)) {
        if (!rec || !Array.isArray(rec.players) || !rec.players.length) continue;
        out[lowName] = rec.players.map((p) => ({
            name: p.name,
            no: p.no,
            nat: p.nat,
            pos: p.pos,
            cap: p.cap || undefined,
            loan: p.loan || undefined,
        }));
    }
    const content =
        `/* Auto-generated by scripts/wiki-sync/sync-wiki.mjs on ${new Date().toISOString()} */\n` +
        `window.WIKI_SQUADS = ${JSON.stringify(out)};\n`;
    fs.writeFileSync(APP_SQUADS_OUT, content, 'utf8');
    console.log(`[APP] Exported ${Object.keys(out).length} club squads -> ${path.relative(ROOT_DIR, APP_SQUADS_OUT)}`);
}

async function run() {
    const leagueFilter = process.argv.find((a) => a.startsWith('--league='))?.split('=')[1] || null;
    const exportOnly = process.argv.includes('--export-only');
    const force = process.argv.includes('--force');

    const db = fs.existsSync(DB_FILE)
        ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
        : { squads: {} };

    if (!exportOnly) {
        const pools = leagueFilter
            ? CDB.getAllPools().filter((p) => p.id === leagueFilter)
            : CDB.getAllPools();

        const clubMap = new Map();
        pools.forEach((lg) => {
            lg.teams.forEach((t) => {
                const key = t.name.toLowerCase();
                if (!clubMap.has(key)) clubMap.set(key, { name: t.name, country: lg.country || '' });
            });
        });

        const queue = Array.from(clubMap.values()).filter((c) => {
            const existing = db.squads[c.name.toLowerCase()];
            return force || !existing || !existing.players || existing.players.length === 0;
        });

        console.log(`Fetching Wikipedia Current Squads for ${queue.length} clubs (batch=15)...`);
        const BATCH = 15;
        let fetchedOk = 0;

        for (let i = 0; i < queue.length; i += BATCH) {
            const slice = queue.slice(i, i + BATCH);
            const titleToClub = new Map();
            const titles = slice.map((c) => {
                const t = WIKI_TITLE_OVERRIDES[c.name] || c.name;
                titleToClub.set(t.toLowerCase(), c);
                return t;
            });

            try {
                const contentMap = await fetchWikiWikitextBatch(titles, 'en');
                const missedInd = [];
                for (const [lowTitle, club] of titleToClub.entries()) {
                    const wt = contentMap.get(lowTitle);
                    const players = wt ? parseSquadFromWikitext(wt) : [];
                    if (players.length > 0) {
                        db.squads[club.name.toLowerCase()] = {
                            name: club.name,
                            syncedAt: new Date().toISOString(),
                            players,
                        };
                        fetchedOk++;
                    } else if (club.country === 'Indonesia') {
                        missedInd.push({ lowTitle, club, title: WIKI_TITLE_OVERRIDES[club.name] || club.name });
                    }
                }
                // Indonesian Wikipedia fallback for Liga 1 / Liga 2 clubs
                if (missedInd.length) {
                    const idMap = await fetchWikiWikitextBatch(missedInd.map((x) => x.title), 'id');
                    for (const item of missedInd) {
                        const wt = idMap.get(item.lowTitle);
                        const players = wt ? parseSquadFromWikitext(wt) : [];
                        if (players.length > 0) {
                            db.squads[item.club.name.toLowerCase()] = {
                                name: item.club.name,
                                syncedAt: new Date().toISOString(),
                                players,
                            };
                            fetchedOk++;
                        }
                    }
                }
            } catch (err) {
                console.warn(`Batch ${i}-${i + BATCH} warning:`, err.message);
            }
            fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
            if (i + BATCH < queue.length) await sleep(1200);
        }
        console.log(`Collected squads for ${fetchedOk}/${queue.length} clubs in this run!`);
    }

    exportPostgresSql(db);
    exportAppSquadsJs(db);
}

run();
