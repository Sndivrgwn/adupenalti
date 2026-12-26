/* ==========================================================================
   COMPETITIONS DATABASE — 14 LEAGUE TEMPLATES & 7 TOURNAMENT TEMPLATES
   Supports dynamic country/league slot quota allocation for continental
   tournaments (UCL, UEL, UECL, Piala Presiden, ACLE, ACL2, ACGL).
   ========================================================================== */
(function (global) {
    'use strict';

    function makeTeam(name, abbr, color, league, badge = '') {
        return { name, abbr, color, league, badge };
    }

    function flagBadge(iso2) {
        return `https://flagcdn.com/w80/${iso2}.png`;
    }

    // Reuse Liga 1 badges from TeamDatabase if already loaded
    const existingLiga1 = (global.TeamDatabase && global.TeamDatabase.LOCAL_DB && global.TeamDatabase.LOCAL_DB.liga1) || [];
    const liga1BadgeMap = new Map(existingLiga1.map((t) => [t.name.toLowerCase(), t.badge || '']));
    function l1Badge(name) {
        return liga1BadgeMap.get(name.toLowerCase()) || '';
    }

    const LEAGUE_CATALOG = [
        {
            id: 'bri_super_league',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/13/BRI_Super_League_2026.svg/330px-BRI_Super_League_2026.svg.png',
            name: 'BRI Super League',
            short: 'Indonesia (Liga 1)',
            country: 'Indonesia',
            region: 'ASEAN',
            theme: 'liga1',
            homeAway: true,
            teams: [
                makeTeam('Persib Bandung', 'PSB', '#1d4ed8', 'BRI Super League', l1Badge('Persib Bandung')),
                makeTeam('Dewa United', 'DEW', '#eab308', 'BRI Super League', l1Badge('Dewa United')),
                makeTeam('Persebaya', 'PBY', '#15803d', 'BRI Super League', l1Badge('Persebaya')),
                makeTeam('Borneo FC', 'BOR', '#c2410c', 'BRI Super League', l1Badge('Borneo FC')),
                makeTeam('PSM Makassar', 'PSM', '#b91c1c', 'BRI Super League', l1Badge('PSM Makassar')),
                makeTeam('Persija Jakarta', 'PSJ', '#ea580c', 'BRI Super League', l1Badge('Persija Jakarta')),
                makeTeam('Bali United', 'BLU', '#dc2626', 'BRI Super League', l1Badge('Bali United')),
                makeTeam('Arema FC', 'ARE', '#2563eb', 'BRI Super League', l1Badge('Arema FC')),
                makeTeam('Persita', 'PST', '#6d28d9', 'BRI Super League', l1Badge('Persita')),
                makeTeam('Persik Kediri', 'PSK', '#7e22ce', 'BRI Super League', l1Badge('Persik Kediri')),
                makeTeam('Madura United', 'MAD', '#e11d48', 'BRI Super League', l1Badge('Madura United')),
                makeTeam('PSIM Yogyakarta', 'PIM', '#1d4ed8', 'BRI Super League', 'https://upload.wikimedia.org/wikipedia/en/a/a6/PSIM_Yogyakarta_logo.png'),
                makeTeam('Bhayangkara FC', 'BHY', '#eab308', 'BRI Super League', l1Badge('Bhayangkara FC')),
                makeTeam('Persijap Jepara', 'PJP', '#dc2626', 'BRI Super League', 'https://upload.wikimedia.org/wikipedia/en/b/bc/Persijap.png'),
                makeTeam('PSS Sleman', 'PSS', '#16a34a', 'BRI Super League', l1Badge('PSS Sleman')),
                makeTeam('Java United FC', 'JVA', '#b91c1c', 'BRI Super League', 'https://upload.wikimedia.org/wikipedia/en/e/e8/Java_United_FC.png'),
                makeTeam('Garudayaksa FC', 'GRY', '#16a34a', 'BRI Super League', 'https://upload.wikimedia.org/wikipedia/en/3/39/Garudayaksa_logo.png'),
                makeTeam('Isenmulang FC', 'ISM', '#0f766e', 'BRI Super League', 'https://upload.wikimedia.org/wikipedia/en/5/53/Isen_Mulang_FC.png'),
            ],
        },
        {
            id: 'pegadaian_championship',
            name: 'Pegadaian Championship',
            short: 'Indonesia (Liga 2)',
            country: 'Indonesia',
            region: 'ASEAN',
            theme: 'liga1',
            homeAway: true,
            teams: [
                makeTeam('Persis Solo', 'PRS', '#dc2626', 'Pegadaian Championship', l1Badge('Persis Solo')),
                makeTeam('Semen Padang', 'SPD', '#dc2626', 'Pegadaian Championship', l1Badge('Semen Padang')),
                makeTeam('PSBS Biak', 'BSB', '#0ea5e9', 'Pegadaian Championship', l1Badge('PSBS Biak')),
                makeTeam('Barito Putera', 'BRT', '#facc15', 'Pegadaian Championship', l1Badge('Barito Putera')),
                makeTeam('PSIS Semarang', 'SIS', '#0284c7', 'Pegadaian Championship', l1Badge('PSIS Semarang')),
                makeTeam('Persiraja Aceh', 'PRJ', '#ea580c', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/en/thumb/3/3c/Persiraja_logo.svg/330px-Persiraja_logo.svg.png'),
                makeTeam('PSMS Medan', 'PMS', '#15803d', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/en/6/66/PSMS.png'),
                makeTeam('Persela Lamongan', 'PSL', '#0284c7', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f4/Persela_logo.svg/330px-Persela_logo.svg.png'),
                makeTeam('Deltras FC', 'DLT', '#b91c1c', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/en/thumb/5/56/Deltras_FC_logo.png/330px-Deltras_FC_logo.png'),
                makeTeam('Persipura Jayapura', 'PPR', '#dc2626', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/en/thumb/6/60/Persipura_logo.svg/330px-Persipura_logo.svg.png'),
                makeTeam('Persikabo 1973', 'PKB', '#15803d', 'Pegadaian Championship', l1Badge('Persikabo')),
                makeTeam('Sriwijaya FC', 'SFC', '#eab308', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/en/thumb/9/93/Sriwijaya_FC_logo.svg/330px-Sriwijaya_FC_logo.svg.png'),
                makeTeam('Gresik United', 'GRS', '#facc15', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/en/6/64/Gresik_United_logo.png'),
                makeTeam('Persibo Bojonegoro', 'PBO', '#ea580c', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/en/c/cb/Persibo.jpeg'),
                makeTeam('Nusantara United', 'NUS', '#16a34a', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/en/e/ec/Persikotas_Nusantara_F.C._logo.png'),
                makeTeam('Persiku Kudus', 'PKU', '#2563eb', 'Pegadaian Championship', 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Logo_Persiku_2025.png/330px-Logo_Persiku_2025.png'),
            ],
        },
        {
            id: 'liga_malaysia',
            logo: 'https://upload.wikimedia.org/wikipedia/en/d/d0/Football_Malaysia_LLP.png',
            name: 'Liga Super Malaysia',
            short: 'Malaysia',
            country: 'Malaysia',
            region: 'ASEAN',
            theme: 'liga1',
            homeAway: true,
            teams: [
                makeTeam('Johor Darul Tazim', 'JDT', '#1d4ed8', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c0/Johor_Darul_Ta%27zim_F.C..svg/330px-Johor_Darul_Ta%27zim_F.C..svg.png'),
                makeTeam('Selangor FC', 'SEL', '#dc2626', 'Liga Malaysia', 'https://a.espncdn.com/i/teamlogos/soccer/500/17739.png'),
                makeTeam('Terengganu FC', 'TFC', '#e2e8f0', 'Liga Malaysia', 'https://a.espncdn.com/i/teamlogos/soccer/500/8830.png'),
                makeTeam('Sabah FC', 'SBH', '#ef4444', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/0/01/Sabah_Football_Club_%28Malaysia%29.png'),
                makeTeam('Kuala Lumpur City', 'KLC', '#b91c1c', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/1/16/Kuala_Lumpur_City_F.C..png'),
                makeTeam('Kuching City', 'KCH', '#16a34a', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Logo_Kuching_City_FC.jpg/330px-Logo_Kuching_City_FC.jpg'),
                makeTeam('Sri Pahang FC', 'PHG', '#eab308', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c5/Sri_Pahang_FC_logo.svg/330px-Sri_Pahang_FC_logo.svg.png'),
                makeTeam('Kedah Darul Aman', 'KDA', '#15803d', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/thumb/3/37/Kedah_Darul_Aman_FC_logo.svg/330px-Kedah_Darul_Aman_FC_logo.svg.png'),
                makeTeam('Perak FC', 'PRK', '#facc15', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/8/82/Perak_The_Bos_Gaurus.png'),
                makeTeam('Penang FC', 'PNG', '#0284c7', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/thumb/3/37/Penang_FC_logo.svg/330px-Penang_FC_logo.svg.png'),
                makeTeam('PDRM FC', 'PDR', '#1e3a8a', 'Liga Malaysia', 'https://a.espncdn.com/i/teamlogos/soccer/500/8834.png'),
                makeTeam('Negeri Sembilan', 'NS9', '#eab308', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/3/36/Negeri_Sembilan_FC_logo.png'),
                makeTeam('Kelantan DN', 'KDN', '#dc2626', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/b/b9/Kelantan_The_Real_Warriors.png'),
                makeTeam('Melaka FC', 'MLK', '#16a34a', 'Liga Malaysia', 'https://upload.wikimedia.org/wikipedia/en/b/b0/MFC_Melaka_FC.png'),
            ],
        },
        {
            id: 'liga_thailand',
            logo: 'https://upload.wikimedia.org/wikipedia/en/4/45/2024_Thai_League_1_logo.png',
            name: 'Thai League 1',
            short: 'Thailand',
            country: 'Thailand',
            region: 'ASEAN',
            theme: 'liga1',
            homeAway: true,
            teams: [
                makeTeam('Buriram United', 'BRU', '#1e3a8a', 'Thai League 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/7138.png'),
                makeTeam('Bangkok United', 'BKU', '#dc2626', 'Thai League 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/7522.png'),
                makeTeam('BG Pathum United', 'BGP', '#2563eb', 'Thai League 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/8519.png'),
                makeTeam('Port FC', 'PRT', '#ea580c', 'Thai League 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/17757.png'),
                makeTeam('Muangthong United', 'MTU', '#b91c1c', 'Thai League 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/15106.png'),
                makeTeam('Ratchaburi FC', 'RBM', '#ea580c', 'Thai League 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/17760.png'),
                makeTeam('Chiangrai United', 'CRU', '#f97316', 'Thai League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/0/08/Chiangrai_United_FC_logo.svg/330px-Chiangrai_United_FC_logo.svg.png'),
                makeTeam('Lamphun Warriors', 'LPW', '#e2e8f0', 'Thai League 1', 'https://upload.wikimedia.org/wikipedia/en/e/eb/Lamphun_warrior_2013.png'),
                makeTeam('Uthai Thani FC', 'UTH', '#eab308', 'Thai League 1', 'https://upload.wikimedia.org/wikipedia/en/1/1e/Uthai_Thani_FC_2020.png'),
                makeTeam('Prachuap FC', 'PRC', '#ea580c', 'Thai League 1', 'https://upload.wikimedia.org/wikipedia/en/f/f3/PT_Prachuap_2018_logo.png'),
                makeTeam('Nakhon Ratchasima', 'NRM', '#f97316', 'Thai League 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/17759.png'),
                makeTeam('Sukhothai FC', 'SKT', '#dc2626', 'Thai League 1', 'https://upload.wikimedia.org/wikipedia/en/c/cb/Sukhothai_FC_2020.png'),
                makeTeam('Rayong FC', 'RYG', '#0284c7', 'Thai League 1', 'https://upload.wikimedia.org/wikipedia/en/9/9e/Rayong_F.C._logo_2025_version.png'),
                makeTeam('Nongbua Pitchaya', 'NBP', '#e11d48', 'Thai League 1', 'https://upload.wikimedia.org/wikipedia/en/7/79/Nongbua_Pitchaya_F.C._logo_2017.png'),
                makeTeam('Khon Kaen United', 'KKU', '#dc2626', 'Thai League 1'),
                makeTeam('Nakhon Pathom', 'NKP', '#1d4ed8', 'Thai League 1', 'https://upload.wikimedia.org/wikipedia/en/3/3a/Nakhon_Pathom_United_logo_2022.png'),
            ],
        },
        {
            id: 'liga_vietnam',
            name: 'V.League 1',
            short: 'Vietnam',
            country: 'Vietnam',
            region: 'ASEAN',
            theme: 'liga1',
            homeAway: true,
            teams: [
                makeTeam('Nam Dinh FC', 'NDF', '#eab308', 'V.League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/cd/Thep_Xanh_Nam_Dinh_FC_logo.svg/330px-Thep_Xanh_Nam_Dinh_FC_logo.svg.png'),
                makeTeam('Hanoi FC', 'HAN', '#7e22ce', 'V.League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/a/af/HN_FC_Logo.svg/330px-HN_FC_Logo.svg.png'),
                makeTeam('Cong An Ha Noi', 'CAH', '#dc2626', 'V.League 1'),
                makeTeam('The Cong-Viettel', 'VTL', '#b91c1c', 'V.League 1'),
                makeTeam('Thanh Hoa FC', 'THH', '#facc15', 'V.League 1'),
                makeTeam('Binh Duong FC', 'BDU', '#2563eb', 'V.League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d2/Becamex_HCMC_logo.svg/330px-Becamex_HCMC_logo.svg.png'),
                makeTeam('Hai Phong FC', 'HPF', '#ef4444', 'V.League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/a/ad/Haiphong_FC_Logo_%282022-present%29.svg/330px-Haiphong_FC_Logo_%282022-present%29.svg.png'),
                makeTeam('Hoang Anh Gia Lai', 'HAG', '#15803d', 'V.League 1', 'https://upload.wikimedia.org/wikipedia/en/4/4d/Hoang_Anh_Gia_Lai_FC_logo.png'),
                makeTeam('Binh Dinh FC', 'BDI', '#ea580c', 'V.League 1'),
                makeTeam('Hong Linh Ha Tinh', 'HLH', '#e11d48', 'V.League 1'),
                makeTeam('Ho Chi Minh City', 'HCM', '#dc2626', 'V.League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/6/67/CAHCMC_logo_%282025%29.svg/330px-CAHCMC_logo_%282025%29.svg.png'),
                makeTeam('Quang Nam FC', 'QNM', '#16a34a', 'V.League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c3/Quang_Nam_FC_logo.svg/330px-Quang_Nam_FC_logo.svg.png'),
                makeTeam('Song Lam Nghe An', 'SLN', '#eab308', 'V.League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/70/SLNA_FC_logo.svg/330px-SLNA_FC_logo.svg.png'),
                makeTeam('SHB Da Nang', 'DNG', '#f97316', 'V.League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/5/54/SHB_Danang_logo.svg/330px-SHB_Danang_logo.svg.png'),
            ],
        },
        {
            id: 'liga_jepang',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/J1_league_logo_26.svg/330px-J1_league_logo_26.svg.png',
            name: 'J1 League',
            short: 'Jepang',
            country: 'Jepang',
            region: 'ASIA',
            theme: 'ucl',
            homeAway: true,
            teams: [
                makeTeam('Vissel Kobe', 'VKB', '#991b1b', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7477.png'),
                makeTeam('Sanfrecce Hiroshima', 'SFR', '#6d28d9', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7114.png'),
                makeTeam('Machida Zelvia', 'MCZ', '#1d4ed8', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/22167.png'),
                makeTeam('Gamba Osaka', 'GMB', '#1e40af', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7102.png'),
                makeTeam('Kashima Antlers', 'KSM', '#b91c1c', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7115.png'),
                makeTeam('Kawasaki Frontale', 'KWF', '#0284c7', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7112.png'),
                makeTeam('Yokohama F Marinos', 'YFM', '#1d4ed8', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7116.png'),
                makeTeam('Urawa Red Diamonds', 'URW', '#dc2626', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/3385.png'),
                makeTeam('FC Tokyo', 'FCT', '#2563eb', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/3384.png'),
                makeTeam('Cerezo Osaka', 'CRZ', '#e11d48', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7109.png'),
                makeTeam('Nagoya Grampus', 'NGY', '#dc2626', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7108.png'),
                makeTeam('Tokyo Verdy', 'TKV', '#15803d', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/3384.png'),
                makeTeam('Avispa Fukuoka', 'AVF', '#1e3a8a', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7107.png'),
                makeTeam('Kyoto Sanga', 'KYS', '#7e22ce', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/21361.png'),
                makeTeam('Shonan Bellmare', 'SHN', '#16a34a', 'J1 League', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c8/Shonan_Bellmare_logo.svg/330px-Shonan_Bellmare_logo.svg.png'),
                makeTeam('Albirex Niigata', 'ALB', '#ea580c', 'J1 League', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/cd/Albirex_Niigata_logo.svg/330px-Albirex_Niigata_logo.svg.png'),
                makeTeam('Kashiwa Reysol', 'KSW', '#eab308', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7476.png'),
                makeTeam('Shimizu S-Pulse', 'SHM', '#f97316', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7104.png'),
                makeTeam('Yokohama FC', 'YFC', '#38bdf8', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/7116.png'),
                makeTeam('Fagiano Okayama', 'FGO', '#991b1b', 'J1 League', 'https://a.espncdn.com/i/teamlogos/soccer/500/22522.png'),
            ],
        },
        {
            id: 'liga_korea',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/2d/K_League_1.svg/330px-K_League_1.svg.png',
            name: 'K League 1',
            short: 'Korea Selatan',
            country: 'Korea Selatan',
            region: 'ASIA',
            theme: 'ucl',
            homeAway: true,
            teams: [
                makeTeam('Ulsan HD', 'ULS', '#1d4ed8', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/b/b5/Ulsan_Hyundai_FC.svg/330px-Ulsan_Hyundai_FC.svg.png'),
                makeTeam('Gangwon FC', 'GWN', '#ea580c', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/f/fe/Gangwon_FC.svg/330px-Gangwon_FC.svg.png'),
                makeTeam('Gimcheon Sangmu', 'GIM', '#b91c1c', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/1/19/Gimcheon_Sangmu_FC.svg/330px-Gimcheon_Sangmu_FC.svg.png'),
                makeTeam('FC Seoul', 'SEO', '#dc2626', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9e/FC_Seoul_logo.svg/330px-FC_Seoul_logo.svg.png'),
                makeTeam('Pohang Steelers', 'POH', '#991b1b', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/4/46/Pohang_Steelers_emblem_%285_stars%29.svg/330px-Pohang_Steelers_emblem_%285_stars%29.svg.png'),
                makeTeam('Gwangju FC', 'GWJ', '#eab308', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/6/65/Gwangju_FC.svg/330px-Gwangju_FC.svg.png'),
                makeTeam('Jeonbuk Hyundai', 'JNB', '#15803d', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/2/23/Jeonbuk_Hyundai_Motors.svg/330px-Jeonbuk_Hyundai_Motors.svg.png'),
                makeTeam('Suwon FC', 'SWN', '#1e40af', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/0/01/Suwon_FC_2016.svg/330px-Suwon_FC_2016.svg.png'),
                makeTeam('Jeju SK', 'JEJ', '#f97316', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/4/47/Jeju_SK_FC.svg/330px-Jeju_SK_FC.svg.png'),
                makeTeam('Daejeon Hana', 'DJN', '#991b1b', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/4/40/Daejeon_Hana_Citizen.svg/330px-Daejeon_Hana_Citizen.svg.png'),
                makeTeam('Daegu FC', 'DGU', '#38bdf8', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a4/Daegu_FC.svg/330px-Daegu_FC.svg.png'),
                makeTeam('FC Anyang', 'ANY', '#6d28d9', 'K League 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6a/FC_Anyang_logo.svg/330px-FC_Anyang_logo.svg.png'),
            ],
        },
        {
            id: 'liga_saudi',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/7/75/Roshn_Saudi_League_Logo.svg/330px-Roshn_Saudi_League_Logo.svg.png',
            name: 'Saudi Pro League',
            short: 'Arab Saudi',
            country: 'Arab Saudi',
            region: 'ASIA',
            theme: 'ucl',
            homeAway: true,
            teams: [
                makeTeam('Al-Hilal', 'HIL', '#1d4ed8', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/929.png'),
                makeTeam('Al-Ittihad', 'ITT', '#eab308', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/2276.png'),
                makeTeam('Al-Nassr', 'NSR', '#facc15', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/817.png'),
                makeTeam('Al-Ahli Saudi', 'AHL', '#15803d', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/8346.png'),
                makeTeam('Al-Qadsiah', 'QDS', '#dc2626', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/22022.png'),
                makeTeam('Al-Shabab', 'SHB', '#e2e8f0', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/793.png'),
                makeTeam('Al-Taawoun', 'TWN', '#eab308', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/18459.png'),
                makeTeam('Al-Ettifaq', 'ETF', '#16a34a', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/8363.png'),
                makeTeam('Al-Riyadh', 'RYD', '#b91c1c', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/21965.png'),
                makeTeam('Al-Khaleej', 'KHL', '#15803d', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/21829.png'),
                makeTeam('Damac FC', 'DMC', '#dc2626', 'Saudi Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/7e/Damac_FC_Logo.svg/330px-Damac_FC_Logo.svg.png'),
                makeTeam('Al-Fayha', 'FYH', '#ea580c', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/21827.png'),
                makeTeam('Al-Fateh', 'FTH', '#2563eb', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/13033.png'),
                makeTeam('Al-Raed', 'RAE', '#dc2626', 'Saudi Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f3/Al_Raed_FC.svg/330px-Al_Raed_FC.svg.png'),
                makeTeam('Al-Okhdood', 'OKH', '#0284c7', 'Saudi Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/1/1e/Al-Okhdood_Club.svg/330px-Al-Okhdood_Club.svg.png'),
                makeTeam('Al-Kholood', 'KLD', '#16a34a', 'Saudi Pro League', 'https://a.espncdn.com/i/teamlogos/soccer/500/22028.png'),
                makeTeam('Al-Orobah', 'ORB', '#eab308', 'Saudi Pro League'),
                makeTeam('Al-Wehda', 'WHD', '#dc2626', 'Saudi Pro League'),
            ],
        },
        {
            id: 'premier_league',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f2/Premier_League_Logo.svg/330px-Premier_League_Logo.svg.png',
            name: 'Premier League',
            short: 'Inggris',
            country: 'Inggris',
            region: 'EUROPE',
            theme: 'ucl',
            homeAway: true,
            teams: [
                makeTeam('Liverpool', 'LIV', '#e11d48', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/364.png'),
                makeTeam('Arsenal', 'ARS', '#dc2626', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/359.png'),
                makeTeam('Man City', 'MCI', '#38bdf8', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/382.png'),
                makeTeam('Chelsea', 'CHE', '#2563eb', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/363.png'),
                makeTeam('Newcastle', 'NEW', '#94a3b8', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/361.png'),
                makeTeam('Aston Villa', 'AVL', '#7f1d1d', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/362.png'),
                makeTeam('Nottingham Forest', 'NFO', '#dc2626', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/393.png'),
                makeTeam('Brighton', 'BHA', '#0284c7', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/331.png'),
                makeTeam('Bournemouth', 'BOU', '#b91c1c', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/349.png'),
                makeTeam('Fulham', 'FUL', '#e2e8f0', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/370.png'),
                makeTeam('Brentford', 'BRE', '#ef4444', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/337.png'),
                makeTeam('Crystal Palace', 'CRY', '#1d4ed8', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/384.png'),
                makeTeam('Man United', 'MUN', '#dc2626', 'Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/330px-Manchester_United_FC_crest.svg.png'),
                makeTeam('Tottenham', 'TOT', '#cbd5e1', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/367.png'),
                makeTeam('West Ham', 'WHU', '#7f1d1d', 'Premier League', 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/West_Ham_Church_-_geograph.org.uk_-_272731.jpg/330px-West_Ham_Church_-_geograph.org.uk_-_272731.jpg'),
                makeTeam('Everton', 'EVE', '#1d4ed8', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/368.png'),
                makeTeam('Wolves', 'WOL', '#eab308', 'Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c9/Wolverhampton_Wanderers_FC_crest.svg/330px-Wolverhampton_Wanderers_FC_crest.svg.png'),
                makeTeam('Ipswich Town', 'IPS', '#2563eb', 'Premier League', 'https://a.espncdn.com/i/teamlogos/soccer/500/373.png'),
                makeTeam('Leicester City', 'LEI', '#1d4ed8', 'Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/2/2d/Leicester_City_crest.svg/330px-Leicester_City_crest.svg.png'),
                makeTeam('Southampton', 'SOU', '#dc2626', 'Premier League', 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/View_across_Ocean_Village_Marina_%28geograph_5432669%29.jpg/330px-View_across_Ocean_Village_Marina_%28geograph_5432669%29.jpg'),
            ],
        },
        {
            id: 'la_liga',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/LaLiga_EA_Sports_2023_Vertical_Logo.svg/330px-LaLiga_EA_Sports_2023_Vertical_Logo.svg.png',
            name: 'La Liga',
            short: 'Spanyol',
            country: 'Spanyol',
            region: 'EUROPE',
            theme: 'ucl',
            homeAway: true,
            teams: [
                makeTeam('Barcelona', 'BAR', '#991b1b', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/83.png'),
                makeTeam('Real Madrid', 'RMA', '#e2e8f0', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/86.png'),
                makeTeam('Atletico Madrid', 'ATM', '#dc2626', 'La Liga', 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f9/Atletico_Madrid_Logo_2024.svg/330px-Atletico_Madrid_Logo_2024.svg.png'),
                makeTeam('Athletic Bilbao', 'ATH', '#b91c1c', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/93.png'),
                makeTeam('Villarreal', 'VIL', '#eab308', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/102.png'),
                makeTeam('Real Betis', 'BET', '#15803d', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/244.png'),
                makeTeam('Real Sociedad', 'RSO', '#0284c7', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/89.png'),
                makeTeam('Girona', 'GIR', '#dc2626', 'La Liga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Girona_des_de_l_aire_edited.jpg/330px-Girona_des_de_l_aire_edited.jpg'),
                makeTeam('Osasuna', 'OSA', '#b91c1c', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/97.png'),
                makeTeam('Celta Vigo', 'CEL', '#38bdf8', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/85.png'),
                makeTeam('Mallorca', 'MLL', '#dc2626', 'La Liga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Flag_of_Mallorca.svg/330px-Flag_of_Mallorca.svg.png'),
                makeTeam('Rayo Vallecano', 'RAY', '#e2e8f0', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/101.png'),
                makeTeam('Sevilla', 'SEV', '#ef4444', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/243.png'),
                makeTeam('Getafe', 'GET', '#1d4ed8', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/2922.png'),
                makeTeam('Espanyol', 'ESP', '#2563eb', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/88.png'),
                makeTeam('Alaves', 'ALA', '#1d4ed8', 'La Liga', 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f8/Deportivo_Alaves_logo_%282020%29.svg/330px-Deportivo_Alaves_logo_%282020%29.svg.png'),
                makeTeam('Valencia', 'VAL', '#f97316', 'La Liga', 'https://a.espncdn.com/i/teamlogos/soccer/500/94.png'),
                makeTeam('Leganes', 'LEG', '#0284c7', 'La Liga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Legan%C3%A9s_-_Barrio_El_Carrascal%2C_Avenida_Juan_Carlos_I.JPG/330px-Legan%C3%A9s_-_Barrio_El_Carrascal%2C_Avenida_Juan_Carlos_I.JPG'),
                makeTeam('Las Palmas', 'LPA', '#facc15', 'La Liga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Canteras_EM1B2907_%2840642755393%29.jpg/330px-Canteras_EM1B2907_%2840642755393%29.jpg'),
                makeTeam('Valladolid', 'VLD', '#6d28d9', 'La Liga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Ciudad_de_Valladolid%2C_desde_el_aire_edited.jpg/330px-Ciudad_de_Valladolid%2C_desde_el_aire_edited.jpg'),
            ],
        },
        {
            id: 'serie_a',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/ab/Serie_A_ENILIVE_logo.svg/330px-Serie_A_ENILIVE_logo.svg.png',
            name: 'Serie A',
            short: 'Italia',
            country: 'Italia',
            region: 'EUROPE',
            theme: 'ucl',
            homeAway: true,
            teams: [
                makeTeam('Inter Milan', 'INT', '#1d4ed8', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/103.png'),
                makeTeam('Napoli', 'NAP', '#0284c7', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/114.png'),
                makeTeam('Atalanta', 'ATA', '#1e40af', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/105.png'),
                makeTeam('Juventus', 'JUV', '#cbd5e1', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/111.png'),
                makeTeam('AC Milan', 'ACM', '#991b1b', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/103.png'),
                makeTeam('Lazio', 'LAZ', '#38bdf8', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/112.png'),
                makeTeam('Fiorentina', 'FIO', '#6d28d9', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/109.png'),
                makeTeam('Bologna', 'BOL', '#991b1b', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/107.png'),
                makeTeam('AS Roma', 'ROM', '#b91c1c', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/104.png'),
                makeTeam('Udinese', 'UDI', '#94a3b8', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/118.png'),
                makeTeam('Torino', 'TOR', '#7f1d1d', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/239.png'),
                makeTeam('Genoa', 'GEN', '#b91c1c', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/3263.png'),
                makeTeam('Como', 'COM', '#1d4ed8', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/2572.png'),
                makeTeam('Cagliari', 'CAG', '#991b1b', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/2925.png'),
                makeTeam('Hellas Verona', 'VER', '#eab308', 'Serie A', 'https://upload.wikimedia.org/wikipedia/en/thumb/9/92/Hellas_Verona_FC_logo_%282020%29.svg/330px-Hellas_Verona_FC_logo_%282020%29.svg.png'),
                makeTeam('Parma', 'PAR', '#facc15', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/115.png'),
                makeTeam('Lecce', 'LEC', '#eab308', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/113.png'),
                makeTeam('Empoli', 'EMP', '#2563eb', 'Serie A', 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Empoli_central_square.jpg/330px-Empoli_central_square.jpg'),
                makeTeam('Venezia', 'VEN', '#ea580c', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/17530.png'),
                makeTeam('Monza', 'MON', '#dc2626', 'Serie A', 'https://a.espncdn.com/i/teamlogos/soccer/500/4007.png'),
            ],
        },
        {
            id: 'bundesliga',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/df/Bundesliga_logo_%282017%29.svg/330px-Bundesliga_logo_%282017%29.svg.png',
            name: 'Bundesliga',
            short: 'Jerman',
            country: 'Jerman',
            region: 'EUROPE',
            theme: 'ucl',
            homeAway: true,
            teams: [
                makeTeam('Bayern Munich', 'BAY', '#b91c1c', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/132.png'),
                makeTeam('Leverkusen', 'B04', '#dc2626', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/131.png'),
                makeTeam('Eintracht Frankfurt', 'SGE', '#ef4444', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/125.png'),
                makeTeam('RB Leipzig', 'RBL', '#e11d48', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/11420.png'),
                makeTeam('Dortmund', 'BVB', '#eab308', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/124.png'),
                makeTeam('Stuttgart', 'VFB', '#dc2626', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/134.png'),
                makeTeam('Freiburg', 'SCF', '#991b1b', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/126.png'),
                makeTeam('Mainz 05', 'M05', '#dc2626', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/2950.png'),
                makeTeam('Werder Bremen', 'SVW', '#15803d', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/137.png'),
                makeTeam('Gladbach', 'BMG', '#16a34a', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/268.png'),
                makeTeam('Wolfsburg', 'WOB', '#22c55e', 'Bundesliga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Wolfsburgskyline2-2.jpg/330px-Wolfsburgskyline2-2.jpg'),
                makeTeam('Augsburg', 'FCA', '#dc2626', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/3841.png'),
                makeTeam('Union Berlin', 'FCU', '#b91c1c', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/598.png'),
                makeTeam('Hoffenheim', 'TSG', '#2563eb', 'Bundesliga', 'https://a.espncdn.com/i/teamlogos/soccer/500/7911.png'),
                makeTeam('St. Pauli', 'STP', '#78350f', 'Bundesliga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Hamburg%2C_Landungsbr%C3%BCcken_--_2016_--_3131-7.jpg/330px-Hamburg%2C_Landungsbr%C3%BCcken_--_2016_--_3131-7.jpg'),
                makeTeam('Heidenheim', 'HDH', '#dc2626', 'Bundesliga'),
                makeTeam('Holstein Kiel', 'KSV', '#1d4ed8', 'Bundesliga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Holstein_Kiel_Logo.svg/330px-Holstein_Kiel_Logo.svg.png'),
                makeTeam('Bochum', 'BOC', '#0284c7', 'Bundesliga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Bergbaumuseum.jpg/330px-Bergbaumuseum.jpg'),
            ],
        },
        {
            id: 'ligue_1',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Logo_Ligue_1_McDonald%27s_2024.svg/330px-Logo_Ligue_1_McDonald%27s_2024.svg.png',
            name: 'Ligue 1',
            short: 'Prancis',
            country: 'Prancis',
            region: 'EUROPE',
            theme: 'ucl',
            homeAway: true,
            teams: [
                makeTeam('Paris SG', 'PSG', '#1e40af', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/6851.png'),
                makeTeam('Marseille', 'OM', '#38bdf8', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/176.png'),
                makeTeam('Monaco', 'ASM', '#dc2626', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/174.png'),
                makeTeam('Lille', 'LOS', '#e11d48', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/166.png'),
                makeTeam('Nice', 'OGC', '#dc2626', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/2502.png'),
                makeTeam('Lyon', 'OL', '#1d4ed8', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/167.png'),
                makeTeam('Lens', 'RCL', '#eab308', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/175.png'),
                makeTeam('Strasbourg', 'RCS', '#0284c7', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/180.png'),
                makeTeam('Brest', 'SB2', '#dc2626', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/6997.png'),
                makeTeam('Toulouse', 'TFC', '#6d28d9', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/179.png'),
                makeTeam('Auxerre', 'AJA', '#2563eb', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/172.png'),
                makeTeam('Rennes', 'REN', '#dc2626', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/169.png'),
                makeTeam('Reims', 'SDR', '#ef4444', 'Ligue 1', 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Sub%C3%A9_Fountain%2C_Reims%2C_France.jpg/330px-Sub%C3%A9_Fountain%2C_Reims%2C_France.jpg'),
                makeTeam('Angers', 'SCO', '#94a3b8', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/7868.png'),
                makeTeam('Nantes', 'FCN', '#facc15', 'Ligue 1', 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Panorama_depuis_Butte_Sainte-Anne.jpg/330px-Panorama_depuis_Butte_Sainte-Anne.jpg'),
                makeTeam('Saint-Etienne', 'ASS', '#15803d', 'Ligue 1', 'https://upload.wikimedia.org/wikipedia/en/thumb/2/25/AS_Saint-%C3%89tienne_logo.svg/330px-AS_Saint-%C3%89tienne_logo.svg.png'),
                makeTeam('Le Havre', 'HAC', '#38bdf8', 'Ligue 1', 'https://a.espncdn.com/i/teamlogos/soccer/500/3236.png'),
                makeTeam('Montpellier', 'MHS', '#ea580c', 'Ligue 1', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Montpellier_Place_de_la_Com%C3%A9die.jpg/330px-Montpellier_Place_de_la_Com%C3%A9die.jpg'),
            ],
        },
        {
            id: 'eredivisie',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/VriendenLoterij_Eredivisie_Logo.png/330px-VriendenLoterij_Eredivisie_Logo.png',
            name: 'Eredivisie',
            short: 'Belanda',
            country: 'Belanda',
            region: 'EUROPE',
            theme: 'ucl',
            homeAway: true,
            teams: [
                makeTeam('PSV Eindhoven', 'PSV', '#dc2626', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/148.png'),
                makeTeam('Ajax', 'AJX', '#ef4444', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/139.png'),
                makeTeam('Feyenoord', 'FEY', '#b91c1c', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/142.png'),
                makeTeam('FC Utrecht', 'UTR', '#dc2626', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/153.png'),
                makeTeam('AZ Alkmaar', 'AZ', '#e11d48', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/140.png'),
                makeTeam('FC Twente', 'TWE', '#dc2626', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/152.png'),
                makeTeam('Go Ahead Eagles', 'GAE', '#eab308', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/3706.png'),
                makeTeam('Fortuna Sittard', 'FOR', '#facc15', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/143.png'),
                makeTeam('NEC Nijmegen', 'NEC', '#dc2626', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/147.png'),
                makeTeam('Heerenveen', 'HEE', '#1d4ed8', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/146.png'),
                makeTeam('FC Groningen', 'GRO', '#15803d', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/145.png'),
                makeTeam('NAC Breda', 'NAC', '#eab308', 'Eredivisie', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Logo_NAC_Breda.svg/330px-Logo_NAC_Breda.svg.png'),
                makeTeam('PEC Zwolle', 'PEC', '#2563eb', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/2565.png'),
                makeTeam('Heracles', 'HER', '#94a3b8', 'Eredivisie', 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9e/Heracles_Almelo_logo.svg/330px-Heracles_Almelo_logo.svg.png'),
                makeTeam('Sparta Rotterdam', 'SPA', '#dc2626', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/151.png'),
                makeTeam('Willem II', 'WIL', '#1d4ed8', 'Eredivisie', 'https://a.espncdn.com/i/teamlogos/soccer/500/156.png'),
                makeTeam('RKC Waalwijk', 'RKC', '#facc15', 'Eredivisie', 'https://upload.wikimedia.org/wikipedia/en/thumb/6/67/RKC_Waalwijk_logo.svg/330px-RKC_Waalwijk_logo.svg.png'),
                makeTeam('Almere City', 'ALM', '#dc2626', 'Eredivisie', 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8f/Almere_City_FC_logo.svg/330px-Almere_City_FC_logo.svg.png'),
            ],
        },
    ];

    /**
     * Additional AFC & UEFA Member Association Club Pools (beyond the 14 League Templates)
     * Used by official continental tournament templates (ACLE, ACL2, ACGL, UCL, UEL, UECL),
     * the Country/League Quota Builder, and the Team Picker!
     */
    const CONTINENTAL_POOLS = [
        // --- AFC WEST REGION ---
        {
            id: 'uae_pro_league',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/07/UAE_Pro_League_logo.svg/330px-UAE_Pro_League_logo.svg.png',
            name: 'UAE Pro League',
            short: 'UEA',
            country: 'UEA',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Al Ain FC', 'AIN', '#7e22ce', 'UAE Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/e/ee/Al_Ain_FC_logo.svg/330px-Al_Ain_FC_logo.svg.png'),
                makeTeam('Shabab Al Ahli', 'SAH', '#dc2626', 'UAE Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/0/02/Shabab_Al_Ahli_logo.svg/330px-Shabab_Al_Ahli_logo.svg.png'),
                makeTeam('Al Wasl FC', 'WSL', '#eab308', 'UAE Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/3/3d/Al_Wasl_FC_Logo.svg/330px-Al_Wasl_FC_Logo.svg.png'),
                makeTeam('Sharjah FC', 'SHJ', '#e2e8f0', 'UAE Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8a/Sharjah_FC_New_Logo.svg/330px-Sharjah_FC_New_Logo.svg.png'),
                makeTeam('Al Jazira', 'JAZ', '#94a3b8', 'UAE Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/f/ff/Al_Jazira_Club_logo_en_%282021%29.svg/330px-Al_Jazira_Club_logo_en_%282021%29.svg.png'),
            ],
        },
        {
            id: 'qatar_stars',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Doha_bank_stars_league.png/330px-Doha_bank_stars_league.png',
            name: 'Qatar Stars League',
            short: 'Qatar',
            country: 'Qatar',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Al Sadd SC', 'SAD', '#e2e8f0', 'Qatar Stars League', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c1/Al_Sadd_SC_logo.svg/330px-Al_Sadd_SC_logo.svg.png'),
                makeTeam('Al Rayyan SC', 'RYN', '#dc2626', 'Qatar Stars League', 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Al-Rayyan_SC_logo.svg/330px-Al-Rayyan_SC_logo.svg.png'),
                makeTeam('Al Gharafa SC', 'GHR', '#eab308', 'Qatar Stars League', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/79/Al-Gharafa_SC_logo.svg/330px-Al-Gharafa_SC_logo.svg.png'),
                makeTeam('Al Wakrah SC', 'WKR', '#0284c7', 'Qatar Stars League', 'https://upload.wikimedia.org/wikipedia/en/thumb/2/29/Al-Wakrah_SC_logoo.svg/330px-Al-Wakrah_SC_logoo.svg.png'),
                makeTeam('Al Duhail SC', 'DUH', '#b91c1c', 'Qatar Stars League', 'https://upload.wikimedia.org/wikipedia/en/thumb/8/81/Al-Duhail_SC_%28logo%29.svg/330px-Al-Duhail_SC_%28logo%29.svg.png'),
            ],
        },
        {
            id: 'iran_pro_league',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Persian_Gulf_Pro_League_Logo.svg/330px-Persian_Gulf_Pro_League_Logo.svg.png',
            name: 'Persian Gulf Pro League',
            short: 'Iran',
            country: 'Iran',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Persepolis FC', 'PRS', '#dc2626', 'Iran Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/0/05/FC_Persepolis_Official_Logo.svg/330px-FC_Persepolis_Official_Logo.svg.png'),
                makeTeam('Esteghlal FC', 'EST', '#1d4ed8', 'Iran Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/5/54/Esteghlal_F.C._Logo.svg/330px-Esteghlal_F.C._Logo.svg.png'),
                makeTeam('Sepahan SC', 'SEP', '#eab308', 'Iran Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Sepahan_New_Logo.svg/330px-Sepahan_New_Logo.svg.png'),
                makeTeam('Tractor SC', 'TRC', '#b91c1c', 'Iran Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/4/41/Tractor_S.C._Logo.svg/330px-Tractor_S.C._Logo.svg.png'),
            ],
        },
        {
            id: 'uzbekistan_super',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Uzbekistan_super_league_logo_2024.png/330px-Uzbekistan_super_league_logo_2024.png',
            name: 'Uzbekistan Super League',
            short: 'Uzbekistan',
            country: 'Uzbekistan',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Pakhtakor', 'PAK', '#eab308', 'Uzbekistan Super League', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/78/Pakhtakor_FC_logo.svg/330px-Pakhtakor_FC_logo.svg.png'),
                makeTeam('Nasaf Qarshi', 'NSF', '#dc2626', 'Uzbekistan Super League', 'https://upload.wikimedia.org/wikipedia/en/thumb/b/bd/FC_Nasaf_logo.svg/330px-FC_Nasaf_logo.svg.png'),
                makeTeam('Navbahor', 'NVB', '#b91c1c', 'Uzbekistan Super League', 'https://upload.wikimedia.org/wikipedia/en/a/ae/PFC_Navbahor_Namangan_logo.png'),
            ],
        },
        {
            id: 'iraq_stars',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9d/Iraq_Stars_League_logo.svg/330px-Iraq_Stars_League_logo.svg.png',
            name: 'Iraq Stars League',
            short: 'Irak',
            country: 'Irak',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Al-Shorta SC', 'SHT', '#15803d', 'Iraq Stars League', 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a4/Al-Shorta_SC_logo.svg/330px-Al-Shorta_SC_logo.svg.png'),
                makeTeam('Al-Quwa Al-Jawiya', 'QWJ', '#1d4ed8', 'Iraq Stars League', 'https://upload.wikimedia.org/wikipedia/en/thumb/0/05/Al-Quwa_Al-Jawiya_logo.svg/330px-Al-Quwa_Al-Jawiya_logo.svg.png'),
                makeTeam('Al-Zawraa SC', 'ZWR', '#e2e8f0', 'Iraq Stars League', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c0/Al-Zawraa_SC_logo.svg/330px-Al-Zawraa_SC_logo.svg.png'),
            ],
        },
        {
            id: 'jordan_pro',
            logo: 'https://upload.wikimedia.org/wikipedia/en/9/96/Logo_of_the_Jordanian_Pro_League.png',
            name: 'Jordan Pro League',
            short: 'Yordania',
            country: 'Yordania',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Al-Hussein Irbid', 'HUS', '#eab308', 'Jordan Pro League', 'https://upload.wikimedia.org/wikipedia/en/6/6e/Al-Hussein_SC_%28Irbid%29_-_2025_logo.png'),
                makeTeam('Al-Wehdat SC', 'WEH', '#15803d', 'Jordan Pro League', 'https://upload.wikimedia.org/wikipedia/en/4/43/Al-Wehdat_SC_%28logo%29.png'),
                makeTeam('Al-Faisaly', 'FAI', '#38bdf8', 'Jordan Pro League', 'https://upload.wikimedia.org/wikipedia/en/5/5d/Al-Faisaly_SC_%28logo%29.png'),
            ],
        },
        {
            id: 'afc_west_other',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/28/Asian_Football_Confederation_logo_2025.svg/330px-Asian_Football_Confederation_logo_2025.svg.png',
            name: 'AFC West (India/Kuwait/Bahrain/Oman/TJK)',
            short: 'AFC West Lainnya',
            country: 'AFC West',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Mohun Bagan SG', 'MBS', '#15803d', 'Indian Super League', 'https://upload.wikimedia.org/wikipedia/en/thumb/3/32/Mohun_Bagan_Super_Giant.svg/330px-Mohun_Bagan_Super_Giant.svg.png'),
                makeTeam('Kuwait SC', 'KWT', '#e2e8f0', 'Kuwait Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/4/4a/Kuwait_Sporting_Club_logo.png/330px-Kuwait_Sporting_Club_logo.png'),
                makeTeam('Al-Khaldiya SC', 'KHD', '#eab308', 'Bahrain Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/f/fc/Al-Khaldiya_SC_logo.png/330px-Al-Khaldiya_SC_logo.png'),
                makeTeam('Al-Seeb Club', 'SEB', '#eab308', 'Oman Pro League', 'https://upload.wikimedia.org/wikipedia/en/d/d1/Seebclub.jpg'),
                makeTeam('FC Istiklol', 'IST', '#dc2626', 'Tajikistan Higher League', 'https://upload.wikimedia.org/wikipedia/en/thumb/2/28/FC_Istiklol_logo.svg/330px-FC_Istiklol_logo.svg.png'),
                makeTeam('Altyn Asyr FK', 'ALT', '#0284c7', 'Yokary Liga Turkmenistan', 'https://upload.wikimedia.org/wikipedia/en/2/23/FC_Altyn_Asyr_logo.png'),
                makeTeam('Al-Ahed FC', 'AHD', '#facc15', 'Lebanese Premier League', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Al_Ahed_FC_logo_%282023%29.svg/330px-Al_Ahed_FC_logo_%282023%29.svg.png'),
                makeTeam('East Bengal FC', 'EBG', '#dc2626', 'Indian Super League', 'https://upload.wikimedia.org/wikipedia/en/thumb/1/15/East_Bengal_FC_logo.svg/330px-East_Bengal_FC_logo.svg.png'),
            ],
        },
        // --- AFC EAST REGION ---
        {
            id: 'china_super_league',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8e/Chinese_Super_League.svg/330px-Chinese_Super_League.svg.png',
            name: 'Chinese Super League',
            short: 'China PR',
            country: 'China PR',
            region: 'AFC_EAST',
            isContinentalPool: true,
            teams: [
                makeTeam('Shanghai Port', 'SHP', '#dc2626', 'Chinese Super League', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/7a/Shanghai_Port_F.C.svg/330px-Shanghai_Port_F.C.svg.png'),
                makeTeam('Shanghai Shenhua', 'SHS', '#1d4ed8', 'Chinese Super League', 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d3/Shanghai_Shenhua_F.C.svg/330px-Shanghai_Shenhua_F.C.svg.png'),
                makeTeam('Shandong Taishan', 'SDT', '#ea580c', 'Chinese Super League', 'https://upload.wikimedia.org/wikipedia/en/thumb/8/88/Shandong_Taishan_Football_Club.svg/330px-Shandong_Taishan_Football_Club.svg.png'),
                makeTeam('Zhejiang FC', 'ZHE', '#15803d', 'Chinese Super League', 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e8/Zhejiang_Professional_F.C.svg/330px-Zhejiang_Professional_F.C.svg.png'),
                makeTeam('Beijing Guoan', 'BJG', '#16a34a', 'Chinese Super League', 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a8/Beijing_Guoan_F.C.svg/330px-Beijing_Guoan_F.C.svg.png'),
            ],
        },
        {
            id: 'australia_aleague',
            name: 'A-League Men',
            short: 'Australia',
            country: 'Australia',
            region: 'AFC_EAST',
            isContinentalPool: true,
            teams: [
                makeTeam('Central Coast', 'CCM', '#eab308', 'A-League Men', 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e9/Central_Coast_Mariners_Football_Club_logo.svg/330px-Central_Coast_Mariners_Football_Club_logo.svg.png'),
                makeTeam('Sydney FC', 'SYD', '#38bdf8', 'A-League Men', 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/Sydney_FC_Logo.svg/330px-Sydney_FC_Logo.svg.png'),
                makeTeam('Melbourne Victory', 'MVC', '#1e3a8a', 'A-League Men', 'https://upload.wikimedia.org/wikipedia/en/thumb/9/95/Melbourne_Victory.svg/330px-Melbourne_Victory.svg.png'),
                makeTeam('Macarthur FC', 'MAC', '#94a3b8', 'A-League Men', 'https://upload.wikimedia.org/wikipedia/en/thumb/1/18/Macarthur_Football_Club_logo.svg/330px-Macarthur_Football_Club_logo.svg.png'),
            ],
        },
        {
            id: 'singapore_premier',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/07/Singapore-Premier-League-logo.svg/330px-Singapore-Premier-League-logo.svg.png',
            name: 'Singapore Premier League',
            short: 'Singapura',
            country: 'Singapura',
            region: 'AFC_EAST',
            isContinentalPool: true,
            teams: [
                makeTeam('Lion City Sailors', 'LCS', '#1d4ed8', 'Singapore Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e3/Lion_City_Sailors_FC_logo.svg/330px-Lion_City_Sailors_FC_logo.svg.png'),
                makeTeam('Tampines Rovers', 'TMP', '#eab308', 'Singapore Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8b/Tampines_Rovers_FC_logo.svg/330px-Tampines_Rovers_FC_logo.svg.png'),
                makeTeam('Geylang Intl', 'GEY', '#15803d', 'Singapore Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/3/31/Geylang_International_FC_logo.svg/330px-Geylang_International_FC_logo.svg.png'),
            ],
        },
        {
            id: 'hongkong_premier',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/5c/Hong_Kong_Premier_League.svg/330px-Hong_Kong_Premier_League.svg.png',
            name: 'Hong Kong Premier League',
            short: 'Hong Kong',
            country: 'Hong Kong',
            region: 'AFC_EAST',
            isContinentalPool: true,
            teams: [
                makeTeam('Lee Man FC', 'LMN', '#eab308', 'Hong Kong Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/1/16/Lee_Man_FC.svg/330px-Lee_Man_FC.svg.png'),
                makeTeam('Eastern SC', 'EAS', '#1d4ed8', 'Hong Kong Premier League', 'https://upload.wikimedia.org/wikipedia/en/9/93/Eastern_classic_logo.png'),
                makeTeam('Kitchee SC', 'KIT', '#0284c7', 'Hong Kong Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/9/94/Kitchee_SC_crest.svg/330px-Kitchee_SC_crest.svg.png'),
            ],
        },
        {
            id: 'philippines_pfl',
            logo: 'https://upload.wikimedia.org/wikipedia/en/b/b3/Philippines_Football_League_logo.png',
            name: 'Philippines Football League',
            short: 'Filipina',
            country: 'Filipina',
            region: 'AFC_EAST',
            isContinentalPool: true,
            teams: [
                makeTeam('Kaya-Iloilo', 'KAY', '#eab308', 'Philippines Football League', 'https://upload.wikimedia.org/wikipedia/en/1/1f/Kaya_Iloilo_crest.png'),
                makeTeam('Dynamic Herb Cebu', 'CEB', '#15803d', 'Philippines Football League', 'https://upload.wikimedia.org/wikipedia/en/c/c3/Dynamic_Herb_Cebu_F.C.png'),
                makeTeam('Stallion Laguna', 'STL', '#1d4ed8', 'Philippines Football League', 'https://upload.wikimedia.org/wikipedia/en/5/5c/Stallion_Laguna_FC_Logo.png'),
            ],
        },
        {
            id: 'afc_east_other',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/28/Asian_Football_Confederation_logo_2025.svg/330px-Asian_Football_Confederation_logo_2025.svg.png',
            name: 'AFC East (Kamboja/Myanmar/Laos/TPE)',
            short: 'AFC East Lainnya',
            country: 'AFC East',
            region: 'AFC_EAST',
            isContinentalPool: true,
            teams: [
                makeTeam('Svay Rieng FC', 'SVR', '#1d4ed8', 'Cambodian Premier League', 'https://upload.wikimedia.org/wikipedia/en/a/ab/Svay_Rieng_FC_logo.png'),
                makeTeam('Shan United', 'SHU', '#dc2626', 'Myanmar National League', 'https://upload.wikimedia.org/wikipedia/en/4/4a/Shan_United_Crest_2015.png'),
                makeTeam('Young Elephants', 'YEL', '#eab308', 'Lao League 1'),
                makeTeam('Tainan City FC', 'TNC', '#0284c7', 'Taiwan Premier League', 'https://upload.wikimedia.org/wikipedia/en/5/56/Taiwan_Steel_crest.png'),
            ],
        },
        // --- UEFA NON-TOP-6 ASSOCIATIONS ---
        {
            id: 'portugal_primeira',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Liga_Portugal_Betclic_logo.svg/330px-Liga_Portugal_Betclic_logo.svg.png',
            name: 'Primeira Liga',
            short: 'Portugal',
            country: 'Portugal',
            region: 'EUROPE',
            isContinentalPool: true,
            teams: [
                makeTeam('Sporting CP', 'SCP', '#15803d', 'Primeira Liga', 'https://upload.wikimedia.org/wikipedia/en/thumb/9/97/Sporting_Clube_de_Portugal_logo_%282026%29.svg/330px-Sporting_Clube_de_Portugal_logo_%282026%29.svg.png'),
                makeTeam('Benfica', 'BEN', '#dc2626', 'Primeira Liga', 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a2/SL_Benfica_logo.svg/330px-SL_Benfica_logo.svg.png'),
                makeTeam('FC Porto', 'POR', '#1d4ed8', 'Primeira Liga', 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f1/FC_Porto.svg/330px-FC_Porto.svg.png'),
                makeTeam('SC Braga', 'BRG', '#b91c1c', 'Primeira Liga', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/79/S.C._Braga_logo.svg/330px-S.C._Braga_logo.svg.png'),
            ],
        },
        {
            id: 'belgium_pro',
            name: 'Belgian Pro League',
            short: 'Belgia',
            country: 'Belgia',
            region: 'EUROPE',
            isContinentalPool: true,
            teams: [
                makeTeam('Club Brugge', 'BRU', '#1d4ed8', 'Belgian Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d0/Club_Brugge_KV_logo.svg/330px-Club_Brugge_KV_logo.svg.png'),
                makeTeam('Anderlecht', 'AND', '#6d28d9', 'Belgian Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/77/R.S.C._Anderlecht.svg/330px-R.S.C._Anderlecht.svg.png'),
                makeTeam('Union SG', 'USG', '#eab308', 'Belgian Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/1/11/Royale_Union_Saint-Gilloise_logo.svg/330px-Royale_Union_Saint-Gilloise_logo.svg.png'),
                makeTeam('KAA Gent', 'GNT', '#2563eb', 'Belgian Pro League', 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f4/KAA_Gent_logo.svg/330px-KAA_Gent_logo.svg.png'),
            ],
        },
        {
            id: 'scotland_prem',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/ea/Scottish_Premiership_logo.svg/330px-Scottish_Premiership_logo.svg.png',
            name: 'Scottish Premiership',
            short: 'Skotlandia',
            country: 'Skotlandia',
            region: 'EUROPE',
            isContinentalPool: true,
            teams: [
                makeTeam('Celtic', 'CEL', '#15803d', 'Scottish Premiership', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/71/Celtic_FC_crest.svg/330px-Celtic_FC_crest.svg.png'),
                makeTeam('Rangers', 'RAN', '#1d4ed8', 'Scottish Premiership', 'https://upload.wikimedia.org/wikipedia/en/thumb/4/43/Rangers_FC.svg/330px-Rangers_FC.svg.png'),
                makeTeam('Hearts', 'HEA', '#7f1d1d', 'Scottish Premiership', 'https://upload.wikimedia.org/wikipedia/en/thumb/6/61/Heart_of_Midlothian_FC_logo.svg/330px-Heart_of_Midlothian_FC_logo.svg.png'),
            ],
        },
        {
            id: 'austria_bundesliga',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/29/Admiral_Bundesliga.svg/330px-Admiral_Bundesliga.svg.png',
            name: 'Austrian Bundesliga',
            short: 'Austria',
            country: 'Austria',
            region: 'EUROPE',
            isContinentalPool: true,
            teams: [
                makeTeam('RB Salzburg', 'SAL', '#dc2626', 'Austrian Bundesliga', 'https://upload.wikimedia.org/wikipedia/en/thumb/7/77/FC_Red_Bull_Salzburg_logo.svg/330px-FC_Red_Bull_Salzburg_logo.svg.png'),
                makeTeam('Sturm Graz', 'STU', '#94a3b8', 'Austrian Bundesliga', 'https://upload.wikimedia.org/wikipedia/en/thumb/9/91/SK_Sturm_Graz_logo.svg/330px-SK_Sturm_Graz_logo.svg.png'),
                makeTeam('Rapid Wien', 'RAP', '#15803d', 'Austrian Bundesliga', 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/SK_Rapid_Wien_Logo.svg/330px-SK_Rapid_Wien_Logo.svg.png'),
            ],
        },
        {
            id: 'turkey_super_lig',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/0f/Turkish_S%C3%BCper_Lig_logo_%282024%29.svg/330px-Turkish_S%C3%BCper_Lig_logo_%282024%29.svg.png',
            name: 'Super Lig Turki',
            short: 'Turki',
            country: 'Turki',
            region: 'EUROPE',
            isContinentalPool: true,
            teams: [
                makeTeam('Galatasaray', 'GAL', '#dc2626', 'Super Lig Turki', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Galatasaray_S.K._Logo_2026_5-stars.svg/330px-Galatasaray_S.K._Logo_2026_5-stars.svg.png'),
                makeTeam('Fenerbahce', 'FEN', '#eab308', 'Super Lig Turki', 'https://upload.wikimedia.org/wikipedia/en/thumb/3/39/Fenerbah%C3%A7e.svg/330px-Fenerbah%C3%A7e.svg.png'),
                makeTeam('Besiktas', 'BJK', '#94a3b8', 'Super Lig Turki', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/BesiktasJK-Logo.svg/330px-BesiktasJK-Logo.svg.png'),
                makeTeam('Basaksehir', 'IBB', '#ea580c', 'Super Lig Turki', 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e1/%C4%B0stanbul_Ba%C5%9Fak%C5%9Fehir_logo.svg/330px-%C4%B0stanbul_Ba%C5%9Fak%C5%9Fehir_logo.svg.png'),
            ],
        },
        {
            id: 'uefa_other',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9d/UEFA_full_logo.svg/330px-UEFA_full_logo.svg.png',
            name: 'UEFA Lainnya (UKR/CRO/CZE/GRE/DEN/SUI/SRB/NOR)',
            short: 'UEFA Lainnya',
            country: 'UEFA',
            region: 'EUROPE',
            isContinentalPool: true,
            teams: [
                makeTeam('Shakhtar Donetsk', 'SHK', '#ea580c', 'Ukrainian Premier League', 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a1/FC_Shakhtar_Donetsk.svg/330px-FC_Shakhtar_Donetsk.svg.png'),
                makeTeam('Dinamo Zagreb', 'DZG', '#1d4ed8', 'Croatian Football League', 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Logo_GNK_Dinamo_Zagreb_%282019%29.svg/330px-Logo_GNK_Dinamo_Zagreb_%282019%29.svg.png'),
                makeTeam('Sparta Prague', 'SPA', '#991b1b', 'Czech First League', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/AC-Sparta-LOGO2021.svg/330px-AC-Sparta-LOGO2021.svg.png'),
                makeTeam('Slavia Prague', 'SLA', '#dc2626', 'Czech First League', 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/SK_Slavia_Praha_full_logo.svg/330px-SK_Slavia_Praha_full_logo.svg.png'),
                makeTeam('Olympiacos', 'OLY', '#dc2626', 'Super League Greece', 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a2/Olympiacos_FC_crest.svg/330px-Olympiacos_FC_crest.svg.png'),
                makeTeam('PAOK', 'PAO', '#94a3b8', 'Super League Greece', 'https://upload.wikimedia.org/wikipedia/en/thumb/9/92/PAOK_FC_logo.svg/330px-PAOK_FC_logo.svg.png'),
                makeTeam('FC Copenhagen', 'FCK', '#1d4ed8', 'Danish Superliga', 'https://upload.wikimedia.org/wikipedia/en/thumb/2/26/FC_Copenhagen_logo.svg/330px-FC_Copenhagen_logo.svg.png'),
                makeTeam('Young Boys', 'YBO', '#eab308', 'Swiss Super League', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/BSC_Young_Boys.svg/330px-BSC_Young_Boys.svg.png'),
                makeTeam('Red Star Belgrade', 'RSB', '#dc2626', 'Serbian SuperLiga', 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c2/Red_Star_Belgrade_crest.svg/330px-Red_Star_Belgrade_crest.svg.png'),
                makeTeam('Bodo/Glimt', 'BOD', '#facc15', 'Eliteserien Norway', 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8d/FK_Bodo_Glimt_logo.svg/330px-FK_Bodo_Glimt_logo.svg.png'),
                makeTeam('Legia Warsaw', 'LEG', '#15803d', 'Ekstraklasa Poland', 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6d/Legia_Warsaw_logo.svg/330px-Legia_Warsaw_logo.svg.png'),
                makeTeam('Ferencvaros', 'FER', '#16a34a', 'NB I Hungary', 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Ferencvarosi_TC.svg/330px-Ferencvarosi_TC.svg.png'),
            ],
        },

        // =====================================================================
        // NATIONAL TEAM POOLS (FIFA / AFC SUB-FEDERATIONS / UEFA / CONMEBOL / CONCACAF / CAF / OFC)
        // =====================================================================
        {
            id: 'nt_afc_elite',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/07/AFC_Asian_Cup_logo.svg/330px-AFC_Asian_Cup_logo.svg.png',
            name: 'Timnas AFC Elite (24 Negara)',
            short: 'AFC Elite',
            country: 'AFC',
            region: 'ASIA',
            isContinentalPool: true,
            teams: [
                makeTeam('Japan', 'JPN', '#1e3a8a', 'AFC', flagBadge('jp')),
                makeTeam('Iran', 'IRN', '#dc2626', 'AFC', flagBadge('ir')),
                makeTeam('South Korea', 'KOR', '#e11d48', 'AFC', flagBadge('kr')),
                makeTeam('Australia', 'AUS', '#eab308', 'AFC', flagBadge('au')),
                makeTeam('Qatar', 'QAT', '#7f1d1d', 'AFC', flagBadge('qa')),
                makeTeam('Iraq', 'IRQ', '#15803d', 'AFC', flagBadge('iq')),
                makeTeam('Saudi Arabia', 'KSA', '#16a34a', 'AFC', flagBadge('sa')),
                makeTeam('Uzbekistan', 'UZB', '#0284c7', 'AFC', flagBadge('uz')),
                makeTeam('Jordan', 'JOR', '#dc2626', 'AFC', flagBadge('jo')),
                makeTeam('UAE', 'UAE', '#e2e8f0', 'AFC', flagBadge('ae')),
                makeTeam('Bahrain', 'BHR', '#ef4444', 'AFC', flagBadge('bh')),
                makeTeam('Oman', 'OMA', '#dc2626', 'AFC', flagBadge('om')),
                makeTeam('China PR', 'CHN', '#b91c1c', 'AFC', flagBadge('cn')),
                makeTeam('Syria', 'SYR', '#dc2626', 'AFC', flagBadge('sy')),
                makeTeam('Palestine', 'PLE', '#15803d', 'AFC', flagBadge('ps')),
                makeTeam('Thailand', 'THA', '#1d4ed8', 'AFC', flagBadge('th')),
                makeTeam('Indonesia', 'IDN', '#dc2626', 'AFC', flagBadge('id')),
                makeTeam('Vietnam', 'VIE', '#b91c1c', 'AFC', flagBadge('vn')),
                makeTeam('Tajikistan', 'TJK', '#15803d', 'AFC', flagBadge('tj')),
                makeTeam('Kyrgyzstan', 'KGZ', '#dc2626', 'AFC', flagBadge('kg')),
                makeTeam('Lebanon', 'LBN', '#ef4444', 'AFC', flagBadge('lb')),
                makeTeam('India', 'IND', '#2563eb', 'AFC', flagBadge('in')),
                makeTeam('Malaysia', 'MAS', '#eab308', 'AFC', flagBadge('my')),
                makeTeam('North Korea', 'PRK', '#b91c1c', 'AFC', flagBadge('kp')),
            ],
        },
        {
            id: 'nt_asean',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/59/ASEAN_Championship_logo.svg/330px-ASEAN_Championship_logo.svg.png',
            name: 'Timnas ASEAN (AFF)',
            short: 'AFF / ASEAN',
            country: 'ASEAN',
            region: 'ASEAN',
            isContinentalPool: true,
            teams: [
                makeTeam('Indonesia', 'IDN', '#dc2626', 'AFF', flagBadge('id')),
                makeTeam('Thailand', 'THA', '#1d4ed8', 'AFF', flagBadge('th')),
                makeTeam('Vietnam', 'VIE', '#b91c1c', 'AFF', flagBadge('vn')),
                makeTeam('Malaysia', 'MAS', '#eab308', 'AFF', flagBadge('my')),
                makeTeam('Singapore', 'SGP', '#ef4444', 'AFF', flagBadge('sg')),
                makeTeam('Philippines', 'PHI', '#2563eb', 'AFF', flagBadge('ph')),
                makeTeam('Myanmar', 'MYA', '#dc2626', 'AFF', flagBadge('mm')),
                makeTeam('Cambodia', 'CAM', '#1e40af', 'AFF', flagBadge('kh')),
                makeTeam('Laos', 'LAO', '#b91c1c', 'AFF', flagBadge('la')),
                makeTeam('Timor-Leste', 'TLS', '#dc2626', 'AFF', flagBadge('tl')),
                makeTeam('Brunei', 'BRU', '#facc15', 'AFF', flagBadge('bn')),
            ],
        },
        {
            id: 'nt_gulf',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/87/Arab_Gulf_Cup_Football_Federation_logo.svg/330px-Arab_Gulf_Cup_Football_Federation_logo.svg.png',
            name: 'Timnas Teluk Arab (AGCFF)',
            short: 'Piala Teluk',
            country: 'AGCFF',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Saudi Arabia', 'KSA', '#16a34a', 'AGCFF', flagBadge('sa')),
                makeTeam('Qatar', 'QAT', '#7f1d1d', 'AGCFF', flagBadge('qa')),
                makeTeam('Iraq', 'IRQ', '#15803d', 'AGCFF', flagBadge('iq')),
                makeTeam('UAE', 'UAE', '#e2e8f0', 'AGCFF', flagBadge('ae')),
                makeTeam('Oman', 'OMA', '#dc2626', 'AGCFF', flagBadge('om')),
                makeTeam('Bahrain', 'BHR', '#ef4444', 'AGCFF', flagBadge('bh')),
                makeTeam('Kuwait', 'KUW', '#2563eb', 'AGCFF', flagBadge('kw')),
                makeTeam('Yemen', 'YEM', '#b91c1c', 'AGCFF', flagBadge('ye')),
            ],
        },
        {
            id: 'nt_waff',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/4/45/West_Asian_Football_Federation_logo.svg/330px-West_Asian_Football_Federation_logo.svg.png',
            name: 'Timnas Asia Barat (WAFF)',
            short: 'WAFF',
            country: 'WAFF',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Jordan', 'JOR', '#dc2626', 'WAFF', flagBadge('jo')),
                makeTeam('Syria', 'SYR', '#b91c1c', 'WAFF', flagBadge('sy')),
                makeTeam('Palestine', 'PLE', '#15803d', 'WAFF', flagBadge('ps')),
                makeTeam('Lebanon', 'LBN', '#ef4444', 'WAFF', flagBadge('lb')),
                makeTeam('Iraq', 'IRQ', '#15803d', 'WAFF', flagBadge('iq')),
                makeTeam('Saudi Arabia', 'KSA', '#16a34a', 'WAFF', flagBadge('sa')),
                makeTeam('Qatar', 'QAT', '#7f1d1d', 'WAFF', flagBadge('qa')),
                makeTeam('UAE', 'UAE', '#e2e8f0', 'WAFF', flagBadge('ae')),
                makeTeam('Oman', 'OMA', '#dc2626', 'WAFF', flagBadge('om')),
                makeTeam('Bahrain', 'BHR', '#ef4444', 'WAFF', flagBadge('bh')),
                makeTeam('Kuwait', 'KUW', '#2563eb', 'WAFF', flagBadge('kw')),
                makeTeam('Yemen', 'YEM', '#b91c1c', 'WAFF', flagBadge('ye')),
            ],
        },
        {
            id: 'nt_eaff',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/26/East_Asian_Football_Federation_logo.svg/330px-East_Asian_Football_Federation_logo.svg.png',
            name: 'Timnas Asia Timur (EAFF)',
            short: 'EAFF',
            country: 'EAFF',
            region: 'AFC_EAST',
            isContinentalPool: true,
            teams: [
                makeTeam('Japan', 'JPN', '#1e3a8a', 'EAFF', flagBadge('jp')),
                makeTeam('South Korea', 'KOR', '#e11d48', 'EAFF', flagBadge('kr')),
                makeTeam('China PR', 'CHN', '#b91c1c', 'EAFF', flagBadge('cn')),
                makeTeam('Hong Kong', 'HKG', '#dc2626', 'EAFF', flagBadge('hk')),
                makeTeam('North Korea', 'PRK', '#b91c1c', 'EAFF', flagBadge('kp')),
                makeTeam('Chinese Taipei', 'TPE', '#1d4ed8', 'EAFF', flagBadge('tw')),
                makeTeam('Mongolia', 'MNG', '#0284c7', 'EAFF', flagBadge('mn')),
                makeTeam('Guam', 'GUM', '#1e40af', 'EAFF', flagBadge('gu')),
            ],
        },
        {
            id: 'nt_cafa',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/ea/Central_Asian_Football_Association_logo.svg/330px-Central_Asian_Football_Association_logo.svg.png',
            name: 'Timnas Asia Tengah (CAFA)',
            short: 'CAFA',
            country: 'CAFA',
            region: 'AFC_WEST',
            isContinentalPool: true,
            teams: [
                makeTeam('Iran', 'IRN', '#dc2626', 'CAFA', flagBadge('ir')),
                makeTeam('Uzbekistan', 'UZB', '#0284c7', 'CAFA', flagBadge('uz')),
                makeTeam('Tajikistan', 'TJK', '#15803d', 'CAFA', flagBadge('tj')),
                makeTeam('Kyrgyzstan', 'KGZ', '#dc2626', 'CAFA', flagBadge('kg')),
                makeTeam('Turkmenistan', 'TKM', '#16a34a', 'CAFA', flagBadge('tm')),
                makeTeam('Afghanistan', 'AFG', '#b91c1c', 'CAFA', flagBadge('af')),
            ],
        },
        {
            id: 'nt_saff',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f8/South_Asian_Football_Federation_logo.svg/330px-South_Asian_Football_Federation_logo.svg.png',
            name: 'Timnas Asia Selatan (SAFF)',
            short: 'SAFF',
            country: 'SAFF',
            region: 'ASIA',
            isContinentalPool: true,
            teams: [
                makeTeam('India', 'IND', '#2563eb', 'SAFF', flagBadge('in')),
                makeTeam('Maldives', 'MDV', '#dc2626', 'SAFF', flagBadge('mv')),
                makeTeam('Nepal', 'NEP', '#b91c1c', 'SAFF', flagBadge('np')),
                makeTeam('Bangladesh', 'BAN', '#15803d', 'SAFF', flagBadge('bd')),
                makeTeam('Pakistan', 'PAK', '#16a34a', 'SAFF', flagBadge('pk')),
                makeTeam('Bhutan', 'BHU', '#ea580c', 'SAFF', flagBadge('bt')),
                makeTeam('Sri Lanka', 'SRI', '#eab308', 'SAFF', flagBadge('lk')),
            ],
        },
        {
            id: 'nt_uefa',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9d/UEFA_full_logo.svg/330px-UEFA_full_logo.svg.png',
            name: 'Timnas Eropa (UEFA)',
            short: 'UEFA Timnas',
            country: 'UEFA',
            region: 'EUROPE',
            isContinentalPool: true,
            teams: [
                makeTeam('Spain', 'ESP', '#dc2626', 'UEFA', flagBadge('es')),
                makeTeam('France', 'FRA', '#1d4ed8', 'UEFA', flagBadge('fr')),
                makeTeam('England', 'ENG', '#e2e8f0', 'UEFA', flagBadge('gb-eng')),
                makeTeam('Germany', 'GER', '#94a3b8', 'UEFA', flagBadge('de')),
                makeTeam('Portugal', 'POR', '#b91c1c', 'UEFA', flagBadge('pt')),
                makeTeam('Netherlands', 'NED', '#f97316', 'UEFA', flagBadge('nl')),
                makeTeam('Italy', 'ITA', '#2563eb', 'UEFA', flagBadge('it')),
                makeTeam('Belgium', 'BEL', '#dc2626', 'UEFA', flagBadge('be')),
                makeTeam('Croatia', 'CRO', '#ef4444', 'UEFA', flagBadge('hr')),
                makeTeam('Switzerland', 'SUI', '#dc2626', 'UEFA', flagBadge('ch')),
                makeTeam('Denmark', 'DEN', '#e11d48', 'UEFA', flagBadge('dk')),
                makeTeam('Austria', 'AUT', '#dc2626', 'UEFA', flagBadge('at')),
                makeTeam('Turkey', 'TUR', '#b91c1c', 'UEFA', flagBadge('tr')),
                makeTeam('Ukraine', 'UKR', '#eab308', 'UEFA', flagBadge('ua')),
                makeTeam('Poland', 'POL', '#ef4444', 'UEFA', flagBadge('pl')),
                makeTeam('Serbia', 'SRB', '#b91c1c', 'UEFA', flagBadge('rs')),
                makeTeam('Czechia', 'CZE', '#dc2626', 'UEFA', flagBadge('cz')),
                makeTeam('Hungary', 'HUN', '#15803d', 'UEFA', flagBadge('hu')),
                makeTeam('Scotland', 'SCO', '#1e3a8a', 'UEFA', flagBadge('gb-sct')),
                makeTeam('Sweden', 'SWE', '#facc15', 'UEFA', flagBadge('se')),
                makeTeam('Norway', 'NOR', '#dc2626', 'UEFA', flagBadge('no')),
                makeTeam('Greece', 'GRE', '#0284c7', 'UEFA', flagBadge('gr')),
                makeTeam('Romania', 'ROU', '#eab308', 'UEFA', flagBadge('ro')),
                makeTeam('Slovakia', 'SVK', '#1d4ed8', 'UEFA', flagBadge('sk')),
            ],
        },
        {
            id: 'nt_conmebol',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/5d/CONMEBOL_logo.svg/330px-CONMEBOL_logo.svg.png',
            name: 'Timnas Amerika Selatan (CONMEBOL)',
            short: 'CONMEBOL',
            country: 'CONMEBOL',
            region: 'SOUTH_AMERICA',
            isContinentalPool: true,
            teams: [
                makeTeam('Argentina', 'ARG', '#38bdf8', 'CONMEBOL', flagBadge('ar')),
                makeTeam('Brazil', 'BRA', '#eab308', 'CONMEBOL', flagBadge('br')),
                makeTeam('Uruguay', 'URU', '#60a5fa', 'CONMEBOL', flagBadge('uy')),
                makeTeam('Colombia', 'COL', '#facc15', 'CONMEBOL', flagBadge('co')),
                makeTeam('Ecuador', 'ECU', '#eab308', 'CONMEBOL', flagBadge('ec')),
                makeTeam('Chile', 'CHI', '#dc2626', 'CONMEBOL', flagBadge('cl')),
                makeTeam('Paraguay', 'PAR', '#ef4444', 'CONMEBOL', flagBadge('py')),
                makeTeam('Peru', 'PER', '#dc2626', 'CONMEBOL', flagBadge('pe')),
                makeTeam('Venezuela', 'VEN', '#7f1d1d', 'CONMEBOL', flagBadge('ve')),
                makeTeam('Bolivia', 'BOL', '#15803d', 'CONMEBOL', flagBadge('bo')),
            ],
        },
        {
            id: 'nt_concacaf',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e5/Concacaf_logo.svg/330px-Concacaf_logo.svg.png',
            name: 'Timnas Amerika Utara & Karibia (CONCACAF)',
            short: 'CONCACAF',
            country: 'CONCACAF',
            region: 'NORTH_AMERICA',
            isContinentalPool: true,
            teams: [
                makeTeam('USA', 'USA', '#1d4ed8', 'CONCACAF', flagBadge('us')),
                makeTeam('Mexico', 'MEX', '#15803d', 'CONCACAF', flagBadge('mx')),
                makeTeam('Canada', 'CAN', '#dc2626', 'CONCACAF', flagBadge('ca')),
                makeTeam('Panama', 'PAN', '#ef4444', 'CONCACAF', flagBadge('pa')),
                makeTeam('Costa Rica', 'CRC', '#dc2626', 'CONCACAF', flagBadge('cr')),
                makeTeam('Jamaica', 'JAM', '#eab308', 'CONCACAF', flagBadge('jm')),
                makeTeam('Honduras', 'HON', '#0284c7', 'CONCACAF', flagBadge('hn')),
                makeTeam('El Salvador', 'SLV', '#1d4ed8', 'CONCACAF', flagBadge('sv')),
                makeTeam('Guatemala', 'GUA', '#38bdf8', 'CONCACAF', flagBadge('gt')),
                makeTeam('Trinidad & Tobago', 'TRI', '#dc2626', 'CONCACAF', flagBadge('tt')),
                makeTeam('Haiti', 'HAI', '#1e40af', 'CONCACAF', flagBadge('ht')),
                makeTeam('Curacao', 'CUW', '#2563eb', 'CONCACAF', flagBadge('cw')),
                makeTeam('Suriname', 'SUR', '#15803d', 'CONCACAF', flagBadge('sr')),
                makeTeam('Nicaragua', 'NCA', '#0284c7', 'CONCACAF', flagBadge('ni')),
                makeTeam('Dominican Rep.', 'DOM', '#b91c1c', 'CONCACAF', flagBadge('do')),
                makeTeam('Cuba', 'CUB', '#1d4ed8', 'CONCACAF', flagBadge('cu')),
            ],
        },
        {
            id: 'nt_caf',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/0a/Confederation_of_African_Football_logo.svg/330px-Confederation_of_African_Football_logo.svg.png',
            name: 'Timnas Afrika (CAF)',
            short: 'CAF',
            country: 'CAF',
            region: 'AFRICA',
            isContinentalPool: true,
            teams: [
                makeTeam('Morocco', 'MAR', '#991b1b', 'CAF', flagBadge('ma')),
                makeTeam('Egypt', 'EGY', '#dc2626', 'CAF', flagBadge('eg')),
                makeTeam('Algeria', 'ALG', '#16a34a', 'CAF', flagBadge('dz')),
                makeTeam('Tunisia', 'TUN', '#dc2626', 'CAF', flagBadge('tn')),
                makeTeam('Senegal', 'SEN', '#16a34a', 'CAF', flagBadge('sn')),
                makeTeam('Ivory Coast', 'CIV', '#ea580c', 'CAF', flagBadge('ci')),
                makeTeam('Nigeria', 'NGA', '#15803d', 'CAF', flagBadge('ng')),
                makeTeam('Cameroon', 'CMR', '#15803d', 'CAF', flagBadge('cm')),
                makeTeam('Mali', 'MLI', '#eab308', 'CAF', flagBadge('ml')),
                makeTeam('South Africa', 'RSA', '#facc15', 'CAF', flagBadge('za')),
                makeTeam('DR Congo', 'COD', '#0284c7', 'CAF', flagBadge('cd')),
                makeTeam('Burkina Faso', 'BFA', '#16a34a', 'CAF', flagBadge('bf')),
                makeTeam('Ghana', 'GHA', '#eab308', 'CAF', flagBadge('gh')),
                makeTeam('Cape Verde', 'CPV', '#1d4ed8', 'CAF', flagBadge('cv')),
                makeTeam('Guinea', 'GUI', '#dc2626', 'CAF', flagBadge('gn')),
                makeTeam('Gabon', 'GAB', '#facc15', 'CAF', flagBadge('ga')),
                makeTeam('Equatorial Guinea', 'EQG', '#dc2626', 'CAF', flagBadge('gq')),
                makeTeam('Zambia', 'ZAM', '#15803d', 'CAF', flagBadge('zm')),
                makeTeam('Angola', 'ANG', '#b91c1c', 'CAF', flagBadge('ao')),
                makeTeam('Uganda', 'UGA', '#eab308', 'CAF', flagBadge('ug')),
                makeTeam('Benin', 'BEN', '#16a34a', 'CAF', flagBadge('bj')),
                makeTeam('Mozambique', 'MOZ', '#dc2626', 'CAF', flagBadge('mz')),
                makeTeam('Tanzania', 'TAN', '#0284c7', 'CAF', flagBadge('tz')),
                makeTeam('Zimbabwe', 'ZIM', '#eab308', 'CAF', flagBadge('zw')),
            ],
        },
        {
            id: 'nt_ofc',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/5e/Oceania_Football_Confederation_logo.svg/330px-Oceania_Football_Confederation_logo.svg.png',
            name: 'Timnas Oseania (OFC)',
            short: 'OFC',
            country: 'OFC',
            region: 'OCEANIA',
            isContinentalPool: true,
            teams: [
                makeTeam('New Zealand', 'NZL', '#e2e8f0', 'OFC', flagBadge('nz')),
                makeTeam('Fiji', 'FIJ', '#38bdf8', 'OFC', flagBadge('fj')),
                makeTeam('Tahiti', 'TAH', '#dc2626', 'OFC', flagBadge('pf')),
                makeTeam('Papua New Guinea', 'PNG', '#b91c1c', 'OFC', flagBadge('pg')),
                makeTeam('Solomon Islands', 'SOL', '#eab308', 'OFC', flagBadge('sb')),
                makeTeam('New Caledonia', 'NCL', '#1d4ed8', 'OFC', flagBadge('nc')),
                makeTeam('Vanuatu', 'VAN', '#16a34a', 'OFC', flagBadge('vu')),
                makeTeam('Samoa', 'SAM', '#1e40af', 'OFC', flagBadge('ws')),
            ],
        },
    ];

    const ALL_POOLS = [...LEAGUE_CATALOG, ...CONTINENTAL_POOLS];
    const LEAGUE_MAP = new Map(ALL_POOLS.map((l) => [l.id, l]));

    function getPoolAfcRegion(pool) {
        if (!pool) return 'OTHER';
        if (pool.region === 'AFC_WEST' || pool.id === 'liga_saudi') return 'WEST';
        if (pool.region === 'AFC_EAST' || pool.region === 'ASEAN' || pool.id === 'liga_jepang' || pool.id === 'liga_korea') return 'EAST';
        return 'OTHER';
    }

    /**
     * 7 Official Tournament Templates following real AFC & UEFA regulations:
     * - ACL2: 32 teams, 8 groups (A-D West, E-H East), double round-robin, H2H tie-breaker,
     *         R16/QF/SF 2-leg (no away goals), Final single-leg (West vs East).
     * - ACLE: 24 teams, 4 groups (A-B West, C-D East), H2H tie-breaker, 2-leg KO + Final 1-leg.
     * - ACGL: 20 teams, 5 groups (A-C West, D-E East), single round-robin, 8-team KO.
     * - UCL / UEL: 32 teams, 8 groups (A-H), double round-robin, H2H, 2-leg KO + Final 1-leg.
     * - UECL: 24 teams, 6 groups (A-F), Top 2 + 4 best 3rd -> R16 2-leg + Final 1-leg.
     * - Piala Presiden: 8 teams, 2 groups, single round-robin, Top 2 -> SF -> Final + 3rd Place.
     */
    const TOURNAMENT_TEMPLATES = [
        {
            id: 'acl2',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/81/AFC_Champions_League_Two.svg/330px-AFC_Champions_League_Two.svg.png',
            name: 'AFC CHAMPIONS LEAGUE TWO',
            short: 'ACL2',
            desc: 'Regulasi Resmi AFC: 32 Tim • 8 Grup (Barat A-D & Timur E-H) • Home/Away • 16B-SF 2-Leg • Final 1-Leg',
            regulationsSummary: '32 TIM • 8 GRUP (WEST A-D / EAST E-H) • DOUBLE RR • H2H TIE-BREAKER • KO 2-LEG (NO AWAY GOALS) • FINAL 1-LEG',
            theme: 'ucl',
            mode: 'group_knockout',
            groupCount: 8,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: true,
            tieBreaker: 'h2h',
            twoLegKnockout: true,
            homeAwayLeague: true,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                // WEST REGION (16 teams -> Groups A-D)
                { leagueId: 'liga_saudi', count: 1, offset: 3 },
                { leagueId: 'uae_pro_league', count: 1, offset: 2 },
                { leagueId: 'qatar_stars', count: 1, offset: 2 },
                { leagueId: 'iran_pro_league', count: 2, offset: 2 },
                { leagueId: 'uzbekistan_super', count: 1, offset: 1 },
                { leagueId: 'iraq_stars', count: 2, offset: 0 },
                { leagueId: 'jordan_pro', count: 2, offset: 0 },
                { leagueId: 'afc_west_other', count: 6, offset: 0 },
                // EAST REGION (16 teams -> Groups E-H)
                { leagueId: 'liga_jepang', count: 1, offset: 3 },
                { leagueId: 'liga_korea', count: 1, offset: 3 },
                { leagueId: 'liga_thailand', count: 2, offset: 1 },
                { leagueId: 'china_super_league', count: 1, offset: 3 },
                { leagueId: 'australia_aleague', count: 1, offset: 1 },
                { leagueId: 'liga_malaysia', count: 2, offset: 1 },
                { leagueId: 'liga_vietnam', count: 2, offset: 0 },
                { leagueId: 'bri_super_league', count: 2, offset: 0 },
                { leagueId: 'singapore_premier', count: 2, offset: 0 },
                { leagueId: 'hongkong_premier', count: 1, offset: 0 },
                { leagueId: 'philippines_pfl', count: 1, offset: 0 },
            ],
        },
        {
            id: 'acle',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d7/AFC_Champions_League_Elite_logo.svg/330px-AFC_Champions_League_Elite_logo.svg.png',
            name: 'AFC CHAMPIONS LEAGUE ELITE',
            short: 'ACLE',
            desc: 'Format Resmi AFC: 24 Tim • 2 Liga Wilayah (Barat 12 & Timur 12) • 8 Laga/Tim • Top 8 tiap Wilayah ke 16 Besar',
            regulationsSummary: '24 TIM • LEAGUE STAGE WEST (12) & EAST (12) • 8 LAGA/TIM • TOP 8 TIAP WILAYAH → 16 BESAR 2-LEG • FINAL 1-LEG',
            theme: 'ucl',
            mode: 'group_knockout',
            groupCount: 2,
            qualifyPerGroup: 8,
            bestExtraCount: 0,
            matchesPerTeam: 8,
            regionalSplit: true,
            tieBreaker: 'gd',
            twoLegKnockout: true,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                // WEST REGION (12 teams -> 8 matches/team)
                { leagueId: 'liga_saudi', count: 3, offset: 0 },
                { leagueId: 'uae_pro_league', count: 3, offset: 0 },
                { leagueId: 'qatar_stars', count: 3, offset: 0 },
                { leagueId: 'iran_pro_league', count: 2, offset: 0 },
                { leagueId: 'uzbekistan_super', count: 1, offset: 0 },
                // EAST REGION (12 teams -> 8 matches/team)
                { leagueId: 'liga_jepang', count: 3, offset: 0 },
                { leagueId: 'liga_korea', count: 3, offset: 0 },
                { leagueId: 'china_super_league', count: 3, offset: 0 },
                { leagueId: 'liga_thailand', count: 1, offset: 0 },
                { leagueId: 'australia_aleague', count: 1, offset: 0 },
                { leagueId: 'liga_malaysia', count: 1, offset: 0 },
            ],
        },
        {
            id: 'acgl',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/1e/AFC_Challenge_League_logo.svg/330px-AFC_Challenge_League_logo.svg.png',
            name: 'AFC CHALLENGE LEAGUE',
            short: 'ACGL',
            desc: 'Regulasi Resmi AFC: 20 Tim Kasta 3 Asia • 5 Grup (Barat A-C & Timur D-E) • Pos 1 + 3 RU Terbaik ke QF',
            regulationsSummary: '20 TIM • 5 GRUP (WEST A-C / EAST D-E) • SINGLE RR • POS 1 + 3 RU TERBAIK • QF/SF 2-LEG • FINAL 1-LEG',
            theme: 'liga1',
            mode: 'group_knockout',
            groupCount: 5,
            qualifyPerGroup: 1,
            bestExtraCount: 3,
            regionalSplit: true,
            tieBreaker: 'h2h',
            twoLegKnockout: true,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                // WEST (12 teams -> Groups A-C)
                { leagueId: 'afc_west_other', count: 8, offset: 0 },
                { leagueId: 'uzbekistan_super', count: 1, offset: 2 },
                { leagueId: 'iraq_stars', count: 1, offset: 2 },
                { leagueId: 'jordan_pro', count: 2, offset: 1 },
                // EAST (8 teams -> Groups D-E)
                { leagueId: 'bri_super_league', count: 1, offset: 2 },
                { leagueId: 'liga_vietnam', count: 1, offset: 2 },
                { leagueId: 'singapore_premier', count: 1, offset: 2 },
                { leagueId: 'hongkong_premier', count: 1, offset: 1 },
                { leagueId: 'afc_east_other', count: 4, offset: 0 },
            ],
        },
        {
            id: 'ucl',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f5/UEFA_Champions_League.svg/330px-UEFA_Champions_League.svg.png',
            name: 'UEFA CHAMPIONS LEAGUE',
            short: 'UCL',
            desc: 'Format Resmi UEFA: 36 Tim • League Phase (8 Laga/Tim) • 1 Klasemen Tunggal • Top 16 → R16-SF 2-Leg • Final 1-Leg',
            regulationsSummary: '36 TIM • LEAGUE PHASE (8 LAGA/TIM, 4H/4A) • 1 KLASEMEN TUNGGAL • TOP 16 → R16-SF 2-LEG • FINAL 1-LEG',
            theme: 'ucl',
            mode: 'group_knockout',
            groupCount: 1,
            qualifyPerGroup: 16,
            bestExtraCount: 0,
            matchesPerTeam: 8,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: true,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'premier_league', count: 4, offset: 0 },
                { leagueId: 'la_liga', count: 4, offset: 0 },
                { leagueId: 'serie_a', count: 4, offset: 0 },
                { leagueId: 'bundesliga', count: 4, offset: 0 },
                { leagueId: 'ligue_1', count: 3, offset: 0 },
                { leagueId: 'eredivisie', count: 2, offset: 0 },
                { leagueId: 'portugal_primeira', count: 2, offset: 0 },
                { leagueId: 'belgium_pro', count: 2, offset: 0 },
                { leagueId: 'scotland_prem', count: 2, offset: 0 },
                { leagueId: 'austria_bundesliga', count: 2, offset: 0 },
                { leagueId: 'turkey_super_lig', count: 1, offset: 0 },
                { leagueId: 'uefa_other', count: 6, offset: 0 },
            ],
        },
        {
            id: 'uel',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/UEFA_Europa_League_logo_%282024_version%29.svg/330px-UEFA_Europa_League_logo_%282024_version%29.svg.png',
            name: 'UEFA EUROPA LEAGUE',
            short: 'UEL',
            desc: 'Format Resmi UEFA: 36 Tim • League Phase (8 Laga/Tim) • 1 Klasemen Tunggal • Top 16 → R16-SF 2-Leg • Final 1-Leg',
            regulationsSummary: '36 TIM • LEAGUE PHASE (8 LAGA/TIM, 4H/4A) • 1 KLASEMEN TUNGGAL • TOP 16 → R16-SF 2-LEG • FINAL 1-LEG',
            theme: 'ucl',
            mode: 'group_knockout',
            groupCount: 1,
            qualifyPerGroup: 16,
            bestExtraCount: 0,
            matchesPerTeam: 8,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: true,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'premier_league', count: 3, offset: 4 },
                { leagueId: 'la_liga', count: 3, offset: 4 },
                { leagueId: 'serie_a', count: 3, offset: 4 },
                { leagueId: 'bundesliga', count: 3, offset: 4 },
                { leagueId: 'ligue_1', count: 3, offset: 3 },
                { leagueId: 'eredivisie', count: 3, offset: 2 },
                { leagueId: 'portugal_primeira', count: 2, offset: 2 },
                { leagueId: 'belgium_pro', count: 2, offset: 2 },
                { leagueId: 'scotland_prem', count: 1, offset: 2 },
                { leagueId: 'austria_bundesliga', count: 1, offset: 2 },
                { leagueId: 'turkey_super_lig', count: 3, offset: 1 },
                { leagueId: 'uefa_other', count: 9, offset: 2 },
            ],
        },
        {
            id: 'uecl',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/UEFA_Conference_League_full_logo_%282024_version%29.svg/330px-UEFA_Conference_League_full_logo_%282024_version%29.svg.png',
            name: 'UEFA CONFERENCE LEAGUE',
            short: 'UECL',
            desc: 'Format Resmi UEFA: 36 Tim • League Phase (6 Laga/Tim) • 1 Klasemen Tunggal • Top 16 → R16-SF 2-Leg • Final 1-Leg',
            regulationsSummary: '36 TIM • LEAGUE PHASE (6 LAGA/TIM, 3H/3A) • 1 KLASEMEN TUNGGAL • TOP 16 → R16-SF 2-LEG • FINAL 1-LEG',
            theme: 'ucl',
            mode: 'group_knockout',
            groupCount: 1,
            qualifyPerGroup: 16,
            bestExtraCount: 0,
            matchesPerTeam: 6,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: true,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'premier_league', count: 3, offset: 7 },
                { leagueId: 'la_liga', count: 3, offset: 7 },
                { leagueId: 'serie_a', count: 3, offset: 7 },
                { leagueId: 'bundesliga', count: 3, offset: 7 },
                { leagueId: 'ligue_1', count: 3, offset: 6 },
                { leagueId: 'eredivisie', count: 3, offset: 5 },
                { leagueId: 'portugal_primeira', count: 2, offset: 2 },
                { leagueId: 'belgium_pro', count: 2, offset: 2 },
                { leagueId: 'scotland_prem', count: 1, offset: 2 },
                { leagueId: 'austria_bundesliga', count: 1, offset: 2 },
                { leagueId: 'turkey_super_lig', count: 2, offset: 2 },
                { leagueId: 'uefa_other', count: 10, offset: 0 },
            ],
        },
        {
            id: 'piala_presiden',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Logo_Piala_Presiden.svg/330px-Logo_Piala_Presiden.svg.png',
            name: 'PIALA PRESIDEN',
            short: 'PIALA PRESIDEN',
            desc: 'Regulasi Pramusim Indonesia: 8 Tim • 2 Grup • Single Round-Robin • SF & Final 1-Leg + Juara 3',
            regulationsSummary: '8 TIM • 2 GRUP (A-B) • SINGLE RR • TOP 2 LOLOS • SF & FINAL 1-LEG + JUARA 3',
            theme: 'liga1',
            mode: 'group_knockout',
            groupCount: 2,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: true,
            quotas: [
                { leagueId: 'bri_super_league', count: 6, offset: 0 },
                { leagueId: 'pegadaian_championship', count: 2, offset: 0 },
            ],
        },

        // =====================================================================
        // OFFICIAL INTERNATIONAL / NATIONAL TEAM TOURNAMENTS (FIFA + ALL 6 CONFEDERATIONS)
        // =====================================================================
        {
            id: 'fifa_world_cup',
            category: 'national',
            confederation: 'FIFA • DUNIA',
            logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/2026_FIFA_World_Cup_emblem.svg/330px-2026_FIFA_World_Cup_emblem.svg.png',
            name: 'FIFA WORLD CUP',
            short: 'WORLD CUP',
            desc: 'Format Resmi FIFA 2026+: 48 Negara • 12 Grup (A-L) • Top 2 + 8 Peringkat 3 Terbaik → 32 Besar s/d Final 1-Leg + Juara 3',
            regulationsSummary: '48 NEGARA • 12 GRUP (A-L) • SINGLE RR • TOP 2 + 8 PERINGKAT 3 TERBAIK → 32 BESAR–FINAL 1-LEG + JUARA 3',
            theme: 'ucl',
            broadcastSkin: 'wc26',
            mode: 'group_knockout',
            groupCount: 12,
            qualifyPerGroup: 2,
            bestExtraCount: 8,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: true,
            quotas: [
                { leagueId: 'nt_uefa', count: 16, offset: 0 },
                { leagueId: 'nt_caf', count: 9, offset: 0 },
                { leagueId: 'nt_afc_elite', count: 7, offset: 0 },
                { leagueId: 'nt_asean', count: 1, offset: 0 }, // Indonesia
                { leagueId: 'nt_conmebol', count: 7, offset: 0 },
                { leagueId: 'nt_concacaf', count: 7, offset: 0 },
                { leagueId: 'nt_ofc', count: 1, offset: 0 },
            ],
        },
        {
            id: 'afc_asian_cup',
            category: 'national',
            confederation: 'AFC • ASIA',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/07/AFC_Asian_Cup_logo.svg/330px-AFC_Asian_Cup_logo.svg.png',
            name: 'AFC ASIAN CUP',
            short: 'ASIAN CUP',
            desc: 'Piala Asia Resmi AFC: 24 Negara • 6 Grup (A-F) • Top 2 + 4 Peringkat 3 Terbaik → 16 Besar s/d Final 1-Leg',
            regulationsSummary: '24 NEGARA • 6 GRUP (A-F) • SINGLE RR • TOP 2 + 4 PERINGKAT 3 TERBAIK → 16B–FINAL 1-LEG',
            theme: 'ucl',
            broadcastSkin: 'asian_cup',
            mode: 'group_knockout',
            groupCount: 6,
            qualifyPerGroup: 2,
            bestExtraCount: 4,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'nt_afc_elite', count: 24, offset: 0 },
            ],
        },
        {
            id: 'aff_cup',
            category: 'national',
            confederation: 'AFF • ASIA TENGGARA',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/59/ASEAN_Championship_logo.svg/330px-ASEAN_Championship_logo.svg.png',
            name: 'ASEAN CHAMPIONSHIP (PIALA AFF)',
            short: 'PIALA AFF',
            desc: 'Piala AFF Resmi: 10 Negara ASEAN • 2 Grup (A-B) • Single RR • Top 2 Lolos → Semifinal & Final 2-Leg',
            regulationsSummary: '10 NEGARA ASEAN • 2 GRUP (A-B) • SINGLE RR • TOP 2 LOLOS → SEMIFINAL & FINAL 2-LEG',
            theme: 'ucl',
            broadcastSkin: 'aff',
            mode: 'group_knockout',
            groupCount: 2,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: true,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'nt_asean', count: 10, offset: 0 },
            ],
        },
        {
            id: 'gulf_cup',
            category: 'national',
            confederation: 'AGCFF • TELUK ARAB',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/87/Arab_Gulf_Cup_Football_Federation_logo.svg/330px-Arab_Gulf_Cup_Football_Federation_logo.svg.png',
            name: 'ARABIAN GULF CUP (PIALA TELUK)',
            short: 'PIALA TELUK',
            desc: 'Piala Teluk Resmi AGCFF: 8 Negara Teluk Arab • 2 Grup (A-B) • Single RR • Top 2 Lolos → SF & Final 1-Leg',
            regulationsSummary: '8 NEGARA TELUK • 2 GRUP (A-B) • SINGLE RR • TOP 2 LOLOS → SF & FINAL 1-LEG',
            theme: 'ucl',
            broadcastSkin: 'afc',
            mode: 'group_knockout',
            groupCount: 2,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'nt_gulf', count: 8, offset: 0 },
            ],
        },
        {
            id: 'eaff_e1',
            category: 'national',
            confederation: 'EAFF • ASIA TIMUR',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/26/East_Asian_Football_Federation_logo.svg/330px-East_Asian_Football_Federation_logo.svg.png',
            name: 'EAFF E-1 CHAMPIONSHIP',
            short: 'EAFF E-1',
            desc: 'Kejuaraan Asia Timur Resmi EAFF: 4 Negara Finalis • Liga Tunggal (Single Round-Robin) • Poin Tertinggi Juara',
            regulationsSummary: '4 NEGARA ASIA TIMUR • LIGA TUNGGAL (SINGLE RR) • POIN TERTINGGI JUARA',
            theme: 'ucl',
            broadcastSkin: 'afc',
            mode: 'league',
            groupCount: 1,
            qualifyPerGroup: 1,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: false,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'nt_eaff', count: 4, offset: 0 },
            ],
        },
        {
            id: 'waff_championship',
            category: 'national',
            confederation: 'WAFF • ASIA BARAT',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/4/45/West_Asian_Football_Federation_logo.svg/330px-West_Asian_Football_Federation_logo.svg.png',
            name: 'WAFF CHAMPIONSHIP',
            short: 'WAFF CUP',
            desc: 'Kejuaraan Asia Barat Resmi WAFF: 12 Negara • 3 Grup (A-C) • Pos 1 + 1 Runner-Up Terbaik → SF & Final 1-Leg',
            regulationsSummary: '12 NEGARA ASIA BARAT • 3 GRUP (A-C) • POS 1 + 1 RU TERBAIK → SF & FINAL 1-LEG',
            theme: 'ucl',
            broadcastSkin: 'afc',
            mode: 'group_knockout',
            groupCount: 3,
            qualifyPerGroup: 1,
            bestExtraCount: 1,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'nt_waff', count: 12, offset: 0 },
            ],
        },
        {
            id: 'cafa_nations_cup',
            category: 'national',
            confederation: 'CAFA • ASIA TENGAH',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/ea/Central_Asian_Football_Association_logo.svg/330px-Central_Asian_Football_Association_logo.svg.png',
            name: 'CAFA NATIONS CUP',
            short: 'CAFA CUP',
            desc: 'Piala Asia Tengah Resmi CAFA: 6 Negara • 2 Grup (A-B) • Single RR • Juara Grup Langsung ke Final 1-Leg',
            regulationsSummary: '6 NEGARA ASIA TENGAH • 2 GRUP (A-B) • SINGLE RR • JUARA GRUP → FINAL 1-LEG',
            theme: 'ucl',
            broadcastSkin: 'afc',
            mode: 'group_knockout',
            groupCount: 2,
            qualifyPerGroup: 1,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'nt_cafa', count: 6, offset: 0 },
            ],
        },
        {
            id: 'saff_championship',
            category: 'national',
            confederation: 'SAFF • ASIA SELATAN',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f8/South_Asian_Football_Federation_logo.svg/330px-South_Asian_Football_Federation_logo.svg.png',
            name: 'SAFF CHAMPIONSHIP',
            short: 'SAFF CUP',
            desc: 'Kejuaraan Asia Selatan Resmi SAFF: 8 Negara (7 SAFF + 1 Tamu) • 2 Grup (A-B) • Top 2 → SF & Final 1-Leg',
            regulationsSummary: '8 NEGARA ASIA SELATAN • 2 GRUP (A-B) • SINGLE RR • TOP 2 → SF & FINAL 1-LEG',
            theme: 'liga1',
            broadcastSkin: 'afc',
            mode: 'group_knockout',
            groupCount: 2,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'nt_saff', count: 7, offset: 0 },
                { leagueId: 'nt_gulf', count: 1, offset: 6 }, // Kuwait (guest)
            ],
        },
        {
            id: 'fifa_arab_cup',
            category: 'national',
            confederation: 'FIFA • ARAB',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/50/FIFA_Arab_Cup_2021_logo.svg/330px-FIFA_Arab_Cup_2021_logo.svg.png',
            name: 'FIFA ARAB CUP',
            short: 'ARAB CUP',
            desc: 'Piala Arab Resmi FIFA: 16 Negara Arab (Asia & Afrika Utara) • 4 Grup (A-D) • Top 2 → QF–Final 1-Leg + Juara 3',
            regulationsSummary: '16 NEGARA ARAB • 4 GRUP (A-D) • SINGLE RR • TOP 2 → QF–FINAL 1-LEG + JUARA 3',
            theme: 'ucl',
            broadcastSkin: 'afc',
            mode: 'group_knockout',
            groupCount: 4,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: true,
            quotas: [
                { leagueId: 'nt_waff', count: 12, offset: 0 },
                { leagueId: 'nt_caf', count: 4, offset: 0 }, // Morocco, Egypt, Tunisia, Algeria
            ],
        },
        {
            id: 'uefa_euro',
            category: 'national',
            confederation: 'UEFA • EROPA',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/7/74/UEFA_Euro_2024_Logo.svg/330px-UEFA_Euro_2024_Logo.svg.png',
            name: 'UEFA EURO',
            short: 'UEFA EURO',
            desc: 'Piala Eropa Resmi UEFA: 24 Negara • 6 Grup (A-F) • Top 2 + 4 Peringkat 3 Terbaik → 16 Besar s/d Final 1-Leg',
            regulationsSummary: '24 NEGARA EROPA • 6 GRUP (A-F) • SINGLE RR • TOP 2 + 4 PERINGKAT 3 TERBAIK → 16B–FINAL 1-LEG',
            theme: 'ucl',
            broadcastSkin: 'ucl',
            mode: 'group_knockout',
            groupCount: 6,
            qualifyPerGroup: 2,
            bestExtraCount: 4,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'nt_uefa', count: 24, offset: 0 },
            ],
        },
        {
            id: 'uefa_nations_league',
            category: 'national',
            confederation: 'UEFA • EROPA',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/13/UEFA_Nations_League_logo.svg/330px-UEFA_Nations_League_logo.svg.png',
            name: 'UEFA NATIONS LEAGUE',
            short: 'NATIONS LEAGUE',
            desc: 'Liga Negara UEFA (League A): 16 Negara • 4 Grup (A-D) • Home & Away • Top 2 → QF 2-Leg, SF & Final + Juara 3',
            regulationsSummary: '16 NEGARA (LEAGUE A) • 4 GRUP • DOUBLE RR (HOME/AWAY) • TOP 2 → KO 2-LEG & FINAL + JUARA 3',
            theme: 'ucl',
            broadcastSkin: 'ucl',
            mode: 'group_knockout',
            groupCount: 4,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: true,
            homeAwayLeague: true,
            allowExtraTime: true,
            includeThirdPlace: true,
            quotas: [
                { leagueId: 'nt_uefa', count: 16, offset: 0 },
            ],
        },
        {
            id: 'copa_america',
            category: 'national',
            confederation: 'CONMEBOL • AMERIKA SELATAN',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Copa_Am%C3%A9rica_2024_logo.svg/330px-Copa_Am%C3%A9rica_2024_logo.svg.png',
            name: 'CONMEBOL COPA AMÉRICA',
            short: 'COPA AMÉRICA',
            desc: 'Copa América Resmi CONMEBOL: 16 Negara (10 CONMEBOL + 6 CONCACAF) • 4 Grup • Top 2 → QF–Final 1-Leg + Juara 3',
            regulationsSummary: '16 NEGARA (10 CONMEBOL + 6 TAMU) • 4 GRUP (A-D) • TOP 2 → QF–FINAL 1-LEG + JUARA 3',
            theme: 'ucl',
            broadcastSkin: 'ucl',
            mode: 'group_knockout',
            groupCount: 4,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: true,
            quotas: [
                { leagueId: 'nt_conmebol', count: 10, offset: 0 },
                { leagueId: 'nt_concacaf', count: 6, offset: 0 },
            ],
        },
        {
            id: 'concacaf_gold_cup',
            category: 'national',
            confederation: 'CONCACAF • AMERIKA UTARA',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c8/2025_CONCACAF_Gold_Cup_logo.svg/330px-2025_CONCACAF_Gold_Cup_logo.svg.png',
            name: 'CONCACAF GOLD CUP',
            short: 'GOLD CUP',
            desc: 'Piala Emas Resmi CONCACAF: 16 Negara Amerika Utara, Tengah & Karibia • 4 Grup • Top 2 → QF–Final 1-Leg',
            regulationsSummary: '16 NEGARA CONCACAF • 4 GRUP (A-D) • SINGLE RR • TOP 2 → QF–FINAL 1-LEG',
            theme: 'ucl',
            broadcastSkin: 'ucl',
            mode: 'group_knockout',
            groupCount: 4,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: false,
            quotas: [
                { leagueId: 'nt_concacaf', count: 16, offset: 0 },
            ],
        },
        {
            id: 'concacaf_nations_league',
            category: 'national',
            confederation: 'CONCACAF • AMERIKA UTARA',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/2b/CONCACAF_Nations_League_logo.svg/330px-CONCACAF_Nations_League_logo.svg.png',
            name: 'CONCACAF NATIONS LEAGUE',
            short: 'CONCACAF NL',
            desc: 'Liga Negara CONCACAF (League A): 12 Negara • 2 Grup (A-B) • Top 2 → SF & Final 1-Leg + Juara 3',
            regulationsSummary: '12 NEGARA (LEAGUE A) • 2 GRUP (A-B) • SINGLE RR • TOP 2 → SF & FINAL 1-LEG + JUARA 3',
            theme: 'ucl',
            broadcastSkin: 'ucl',
            mode: 'group_knockout',
            groupCount: 2,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: true,
            quotas: [
                { leagueId: 'nt_concacaf', count: 12, offset: 0 },
            ],
        },
        {
            id: 'caf_afcon',
            category: 'national',
            confederation: 'CAF • AFRIKA',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a2/Africa_Cup_of_Nations_logo.svg/330px-Africa_Cup_of_Nations_logo.svg.png',
            name: 'AFRICA CUP OF NATIONS (AFCON)',
            short: 'AFCON',
            desc: 'Piala Afrika Resmi CAF: 24 Negara • 6 Grup (A-F) • Top 2 + 4 Peringkat 3 Terbaik → 16B–Final 1-Leg + Juara 3',
            regulationsSummary: '24 NEGARA AFRIKA • 6 GRUP (A-F) • TOP 2 + 4 PERINGKAT 3 TERBAIK → 16B–FINAL 1-LEG + JUARA 3',
            theme: 'ucl',
            broadcastSkin: 'ucl',
            mode: 'group_knockout',
            groupCount: 6,
            qualifyPerGroup: 2,
            bestExtraCount: 4,
            regionalSplit: false,
            tieBreaker: 'h2h',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: true,
            quotas: [
                { leagueId: 'nt_caf', count: 24, offset: 0 },
            ],
        },
        {
            id: 'ofc_nations_cup',
            category: 'national',
            confederation: 'OFC • OSEANIA',
            logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/5e/Oceania_Football_Confederation_logo.svg/330px-Oceania_Football_Confederation_logo.svg.png',
            name: "OFC MEN'S NATIONS CUP",
            short: 'OFC CUP',
            desc: 'Piala Oseania Resmi OFC: 8 Negara Oseania • 2 Grup (A-B) • Single RR • Top 2 → SF & Final 1-Leg + Juara 3',
            regulationsSummary: '8 NEGARA OSEANIA • 2 GRUP (A-B) • SINGLE RR • TOP 2 → SF & FINAL 1-LEG + JUARA 3',
            theme: 'ucl',
            broadcastSkin: 'ucl',
            mode: 'group_knockout',
            groupCount: 2,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            regionalSplit: false,
            tieBreaker: 'gd',
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: true,
            quotas: [
                { leagueId: 'nt_ofc', count: 8, offset: 0 },
            ],
        },
    ];

    function getLeagueById(id) {
        return LEAGUE_MAP.get(id) || null;
    }

    function getAllLeagues() {
        return LEAGUE_CATALOG.slice();
    }

    function getAllPools() {
        return ALL_POOLS.slice();
    }

    function getAllTournamentTemplates() {
        return TOURNAMENT_TEMPLATES.slice();
    }

    function getTournamentTemplateById(id) {
        return TOURNAMENT_TEMPLATES.find((t) => t.id === id) || null;
    }

    /**
     * Distributes teams across `numGroups` buckets trying to avoid placing
     * two clubs from the same country in the same group (official AFC/UEFA draw rule).
     */
    function distributeAvoidingSameCountry(teams, numGroups) {
        const gCount = Math.max(1, numGroups);
        const buckets = Array.from({ length: gCount }, () => []);
        const countryCounts = Array.from({ length: gCount }, () => new Map());

        // Group teams by country descending by count so countries with multiple reps get placed first
        const byCountry = new Map();
        teams.forEach((t) => {
            const c = (t.country || t.league || 'OTHER').toLowerCase();
            if (!byCountry.has(c)) byCountry.set(c, []);
            byCountry.get(c).push(t);
        });
        const ordered = Array.from(byCountry.values())
            .sort((a, b) => b.length - a.length)
            .flat();

        ordered.forEach((t) => {
            const c = (t.country || t.league || 'OTHER').toLowerCase();
            let bestIdx = 0;
            let bestScore = Infinity;
            for (let g = 0; g < gCount; g++) {
                const sameC = countryCounts[g].get(c) || 0;
                const sizePenalty = buckets[g].length;
                const score = sameC * 1000 + sizePenalty;
                if (score < bestScore) {
                    bestScore = score;
                    bestIdx = g;
                }
            }
            buckets[bestIdx].push(t);
            countryCounts[bestIdx].set(c, (countryCounts[bestIdx].get(c) || 0) + 1);
        });

        return buckets.flat();
    }

    /**
     * Builds a team list from `{ leagueId, count, offset }` quota rules.
     * Supports up to 36 teams, official West/East regional split (Groups A-D West, E-H East),
     * and country-separation across groups!
     */
    function buildTeamsFromQuotas(quotas, maxTeams = 48, opts = {}) {
        const { groupCount = 0, regionalSplit = false } = opts || {};
        const result = [];
        const used = new Set();

        (quotas || []).forEach((q) => {
            const lg = LEAGUE_MAP.get(q.leagueId);
            if (!lg || !q.count || q.count <= 0) return;
            const start = Math.max(0, Number(q.offset) || 0);
            const afcReg = getPoolAfcRegion(lg);
            let taken = 0;

            for (let i = start; i < lg.teams.length && taken < q.count && result.length < maxTeams; i++) {
                const t = lg.teams[i];
                const key = t.name.toLowerCase();
                if (!used.has(key)) {
                    used.add(key);
                    result.push({ ...t, sourceLeagueId: lg.id, country: lg.country || t.league, region: afcReg });
                    taken++;
                }
            }
            for (let i = 0; i < start && taken < q.count && result.length < maxTeams; i++) {
                const t = lg.teams[i];
                const key = t.name.toLowerCase();
                if (!used.has(key)) {
                    used.add(key);
                    result.push({ ...t, sourceLeagueId: lg.id, country: lg.country || t.league, region: afcReg });
                    taken++;
                }
            }
        });

        if (groupCount >= 2 && regionalSplit) {
            const westGroups = Math.ceil(groupCount / 2);
            const eastGroups = Math.max(1, groupCount - westGroups);
            const westTeams = result.filter((t) => t.region === 'WEST');
            const eastTeams = result.filter((t) => t.region !== 'WEST');
            return [
                ...distributeAvoidingSameCountry(westTeams, westGroups),
                ...distributeAvoidingSameCountry(eastTeams, eastGroups),
            ];
        }

        if (groupCount >= 2) {
            return distributeAvoidingSameCountry(result, groupCount);
        }

        return result;
    }

    function searchAllCompetitionTeams(query, leagueIdFilter = null) {
        const q = (query || '').trim().toLowerCase();
        const pools = leagueIdFilter ? [LEAGUE_MAP.get(leagueIdFilter)].filter(Boolean) : ALL_POOLS;
        const all = [];
        const seen = new Set();
        pools.forEach((lg) => {
            lg.teams.forEach((t) => {
                const key = `${t.name.toLowerCase()}::${lg.id}`;
                if (seen.has(key)) return;
                seen.add(key);
                if (!q || t.name.toLowerCase().includes(q) || t.abbr.toLowerCase().includes(q) || lg.name.toLowerCase().includes(q) || (lg.country || '').toLowerCase().includes(q)) {
                    all.push({ ...t, sourceLeagueId: lg.id, country: lg.country || t.league });
                }
            });
        });
        return all;
    }

    function getBroadcastSkinForPool(pool) {
        if (!pool) return 'ucl';
        if (pool.broadcastSkin) return pool.broadcastSkin;
        if (pool.id === 'premier_league' || pool.region === 'EUROPE') return 'epl';
        if (pool.id === 'bri_super_league' || pool.id === 'pegadaian_championship' || pool.region === 'ASEAN') return 'bri';
        if (pool.region === 'ASIA' || pool.region === 'AFC_WEST' || pool.region === 'AFC_EAST') return 'afc';
        return 'ucl';
    }

    function getBroadcastSkinForTemplate(tpl) {
        if (!tpl) return 'ucl';
        if (tpl.broadcastSkin) return tpl.broadcastSkin;
        if (tpl.id === 'ucl') return 'ucl';
        if (tpl.id === 'uel') return 'uel';
        if (tpl.id === 'uecl') return 'uecl';
        if (tpl.id === 'acle' || tpl.id === 'acl2' || tpl.id === 'acgl') return 'afc';
        if (tpl.id === 'piala_presiden') return 'bri';
        return tpl.theme === 'liga1' ? 'bri' : 'ucl';
    }

    /* ==========================================================================
       REALISTIC CLUB GOAL SCORER ENGINE (STAR SQUADS + REGIONAL SEEDED SQUADS)
       Gives every club a consistent 6-player attacking squad so Top Scorer
       leaderboards accumulate realistic Golden Boot totals!
       ========================================================================== */
    const CLUB_STARS = {
        // BRI Super League
        'persib bandung': ['David da Silva', 'Ciro Alves', 'Tyronne del Pino', 'Dimas Drajad', 'Beckham Putra', 'Marc Klok'],
        'persija jakarta': ['Gustavo Almeida', 'Ryo Matsumura', 'Witan Sulaeman', 'Maciej Gajos', 'Riko Simanjuntak', 'Marko Simic'],
        'dewa united': ['Alex Martins', 'Egy Maulana', 'Taisei Marukawa', 'Ricky Kambuaya', 'Alexis Messidoro', 'Septian Bagaskara'],
        'persebaya': ['Flavio Silva', 'Bruno Moreira', 'Francisco Rivera', 'Malik Risaldi', 'Mohammed Rashid', 'Kasim Botan'],
        'borneo fc': ['Leo Gaucho', 'Stefano Lilipaly', 'Mariano Peralta', 'Terens Puhiri', 'Kei Hirose', 'Berguinho'],
        'psm makassar': ['Nermin Haljeta', 'Victor Dethan', 'Latyr Fall', 'Tito Okello', 'Ricky Pratama', 'Yuran Fernandes'],
        'bali united': ['Everton Nascimento', 'Privat Mbarga', 'Irfan Jaya', 'Mitsuru Maruoka', 'Rahmat Arjuna', 'M. Rahmat'],
        'arema fc': ['Dalberto', 'Charles Lokolingoy', 'Wiliam Marcilio', 'Dedik Setiawan', 'Arkhan Fikri', 'Salim Tuharea'],
        'madura united': ['Lulinha', 'Maxuel Cassio', 'Iran Junior', 'Riski Afrisal', 'Jordy Wehrmann', 'Andi Irfan'],
        'persik kediri': ['Ramiro Fergonzi', 'Zé Valente', 'Ezra Walian', 'Majed Osman', 'Hugo Samir', 'Mohammad Khanafi'],
        'persita': ['Marios Ogkmpoe', 'Esal Sahrul', 'Ikhwan Tanamal', 'Bae Sin-yeong', 'Ahmad Nur Hardianto', 'Yardan Yafi'],
        'psim yogyakarta': ['Rafael Rodrigues', 'Roken Tampubolon', 'Savio Sheva', 'Yudha Alkanza', 'Arlyansyah', 'Omid Popalzay'],
        'bhayangkara fc': ['Ilija Spasojevic', 'Dendy Sulistyawan', 'Matias Mier', 'Frengky Missa', 'Sani Rizki', 'Wahyu Subo'],
        'pss sleman': ['Gustavo Tocantins', 'Hokky Caraka', 'Nicolao Cardoso', 'Betinho', 'Danilo Alves', 'Moon Chang-jin'],
        // Top Asia (Saudi / Japan / Korea / ASEAN)
        'al-hilal': ['A. Mitrovic', 'S. Al-Dawsari', 'Malcom', 'Marcos Leonardo', 'S. Milinkovic-Savic', 'Ruben Neves'],
        'al-nassr': ['C. Ronaldo', 'S. Mane', 'Talisca', 'Otavio', 'A. Ghareeb', 'Angelo'],
        'al-ittihad': ['K. Benzema', 'M. Diaby', 'S. Bergwijn', 'H. Aouar', 'N. Kante', 'S. Al-Shehri'],
        'al-ahli saudi': ['I. Toney', 'R. Mahrez', 'R. Firmino', 'F. Al-Buraikan', 'G. Veiga', 'F. Kessie'],
        'vissel kobe': ['Y. Osako', 'Y. Muto', 'T. Miyashiro', 'D. Sasaki', 'J. Patric', 'R. Hatsuse'],
        'sanfrecce hiroshima': ['T. Kato', 'M. Mitsuta', 'G. Paciencia', 'S. Higashi', 'M. Ohashi', 'T. Arslan'],
        'yokohama f marinos': ['Anderson Lopes', 'Yan Matheus', 'Elber', 'A. Uenaka', 'K. Inoue', 'T. Nishimura'],
        'urawa red diamonds': ['Thiago Santana', 'R. Watanabe', 'T. Sekine', 'S. Nakajima', 'Y. Matsuo', 'N. Maeda'],
        'ulsan hd': ['Joo Min-kyu', 'Um Won-sang', 'Lee Dong-gyeong', 'Yago Cariello', 'G. Ludwigson', 'Kim Min-woo'],
        'jeonbuk hyundai': ['Tiago Orobo', 'Song Min-kyu', 'Lee Seung-woo', 'Moon Seon-min', 'Hernandes', 'Kwon Chang-hoon'],
        'johor darul tazim': ['Bergson', 'Arif Aiman', 'Heberty', 'F. Forestieri', 'Juan Muniz', 'Romel Morales'],
        'buriram united': ['G. Bissoli', 'Supachai Chaided', 'Suphanat Mueanta', 'Lucas Crispim', 'Theerathon', 'Dion Cools'],
        'lion city sailors': ['Lennart Thy', 'M. Lestienne', 'Shawal Anuar', 'B. Ramselaar', 'Song Ui-young', 'Hami Syahin'],
        'al ain fc': ['S. Rahimi', 'K. Laba', 'Kaku', 'M. Palacios', 'E. Erik', 'B. Al-Baloushi'],
        'al sadd sc': ['Akram Afif', 'Rafa Mujica', 'Cristo Gonzalez', 'Claudinho', 'Yusuf Abdurisag', 'Hassan Al-Haydos'],
        // Top Europe
        'liverpool': ['M. Salah', 'C. Gakpo', 'Luis Diaz', 'D. Nunez', 'Diogo Jota', 'D. Szoboszlai'],
        'arsenal': ['B. Saka', 'K. Havertz', 'M. Odegaard', 'G. Martinelli', 'L. Trossard', 'D. Rice'],
        'man city': ['E. Haaland', 'P. Foden', 'K. De Bruyne', 'J. Doku', 'B. Silva', 'Savinho'],
        'chelsea': ['C. Palmer', 'N. Jackson', 'N. Madueke', 'P. Neto', 'C. Nkunku', 'E. Fernandez'],
        'man united': ['B. Fernandes', 'R. Hojlund', 'A. Garnacho', 'M. Rashford', 'A. Diallo', 'J. Zirkzee'],
        'tottenham': ['Son Heung-min', 'D. Solanke', 'B. Johnson', 'J. Maddison', 'D. Kulusevski', 'Richarlison'],
        'real madrid': ['K. Mbappe', 'Vinicius Jr', 'J. Bellingham', 'Rodrygo', 'F. Valverde', 'Brahim Diaz'],
        'barcelona': ['R. Lewandowski', 'Lamine Yamal', 'Raphinha', 'Dani Olmo', 'Pedri', 'Ferran Torres'],
        'atletico madrid': ['J. Alvarez', 'A. Griezmann', 'A. Sorloth', 'A. Correa', 'R. De Paul', 'S. Lino'],
        'inter milan': ['Lautaro Martinez', 'M. Thuram', 'N. Barella', 'H. Calhanoglu', 'F. Dimarco', 'M. Taremi'],
        'ac milan': ['Rafael Leao', 'C. Pulisic', 'A. Morata', 'T. Reijnders', 'T. Abraham', 'S. Chukwueze'],
        'juventus': ['D. Vlahovic', 'K. Yildiz', 'F. Conceicao', 'T. Koopmeiners', 'N. Gonzalez', 'T. Weah'],
        'napoli': ['R. Lukaku', 'K. Kvaratskhelia', 'M. Politano', 'S. McTominay', 'David Neres', 'G. Raspadori'],
        'bayern munich': ['H. Kane', 'J. Musiala', 'M. Olise', 'L. Sane', 'S. Gnabry', 'K. Coman'],
        'leverkusen': ['V. Boniface', 'F. Wirtz', 'P. Schick', 'J. Frimpong', 'A. Grimaldo', 'G. Xhaka'],
        'dortmund': ['S. Guirassy', 'K. Adeyemi', 'J. Brandt', 'M. Beier', 'D. Malen', 'J. Gittens'],
        'paris sg': ['O. Dembele', 'B. Barcola', 'G. Ramos', 'Lee Kang-in', 'Vitinha', 'D. Doue'],
        'psv eindhoven': ['L. de Jong', 'M. Tillman', 'J. Bakayoko', 'N. Lang', 'R. Pepi', 'I. Saibari'],
        'ajax': ['B. Brobbey', 'W. Weghorst', 'K. Taylor', 'M. Godts', 'B. Traore', 'S. Berghuis'],
        'feyenoord': ['S. Gimenez', 'I. Paixao', 'Q. Timber', 'A. Ueda', 'A. Milambo', 'C. Stengs'],
        // National Teams (Curated Star Squads)
        'indonesia': ['Ole Romeny', 'Marselino Ferdinan', 'Ragnar Oratmangoen', 'Rafael Struick', 'Thom Haye', 'Jay Idzes'],
        'thailand': ['Supachai Chaided', 'Suphanat Mueanta', 'Chanathip Songkrasin', 'Supachok Sarachat', 'Patrik Gustavsson', 'Theerathon'],
        'vietnam': ['Nguyen Xuan Son', 'Nguyen Tien Linh', 'Nguyen Quang Hai', 'Nguyen Hoang Duc', 'Pham Tuan Hai', 'Bui Vi Hao'],
        'malaysia': ['Arif Aiman', 'Faisal Halim', 'Romel Morales', 'Paulo Josue', 'Endrick', 'Dion Cools'],
        'japan': ['A. Ueda', 'T. Kubo', 'K. Mitoma', 'T. Minamino', 'R. Doan', 'W. Endo'],
        'south korea': ['Son Heung-min', 'Lee Kang-in', 'Hwang Hee-chan', 'Oh Hyeon-gyu', 'Lee Jae-sung', 'Kim Min-jae'],
        'iran': ['M. Taremi', 'S. Azmoun', 'A. Jahanbakhsh', 'M. Mohebi', 'S. Ghoddos', 'M. Ghaedi'],
        'australia': ['M. Duke', 'C. Goodwin', 'M. Boyle', 'J. Irvine', 'N. Velupillay', 'H. Souttar'],
        'saudi arabia': ['S. Al-Dawsari', 'F. Al-Buraikan', 'S. Al-Shehri', 'M. Kanno', 'A. Radif', 'S. Abdulhamid'],
        'qatar': ['Akram Afif', 'Almoez Ali', 'Yusuf Abdurisag', 'Ahmed Al-Ganehi', 'Jassem Gaber', 'Lucas Mendes'],
        'iraq': ['Aymen Hussein', 'Mohanad Ali', 'Ali Jasim', 'Youssef Amyn', 'Ibrahim Bayesh', 'Amir Al-Ammari'],
        'uzbekistan': ['E. Shomurodov', 'A. Fayzullaev', 'J. Masharipov', 'O. Urunov', 'A. Khusanov', 'O. Shukurov'],
        'argentina': ['L. Messi', 'Lautaro Martinez', 'J. Alvarez', 'A. Mac Allister', 'R. De Paul', 'T. Almada'],
        'brazil': ['Vinicius Jr', 'Raphinha', 'Rodrygo', 'Endrick', 'Bruno Guimaraes', 'Savinho'],
        'france': ['K. Mbappe', 'O. Dembele', 'B. Barcola', 'M. Olise', 'R. Kolo Muani', 'E. Camavinga'],
        'spain': ['Lamine Yamal', 'Nico Williams', 'A. Morata', 'Dani Olmo', 'Pedri', 'M. Oyarzabal'],
        'england': ['H. Kane', 'J. Bellingham', 'B. Saka', 'P. Foden', 'C. Palmer', 'D. Rice'],
        'germany': ['J. Musiala', 'F. Wirtz', 'K. Havertz', 'N. Fullkrug', 'J. Kimmich', 'L. Sane'],
        'portugal': ['C. Ronaldo', 'B. Fernandes', 'Rafael Leao', 'B. Silva', 'P. Neto', 'Vitinha'],
        'netherlands': ['C. Gakpo', 'M. Depay', 'X. Simons', 'T. Reijnders', 'D. Malen', 'V. van Dijk'],
        'italy': ['M. Retegui', 'M. Kean', 'N. Barella', 'S. Tonali', 'F. Dimarco', 'G. Raspadori'],
        'morocco': ['B. Diaz', 'Y. En-Nesyri', 'A. Hakimi', 'S. Rahimi', 'A. Ezzalzouli', 'E. Ben Seghir'],
        'senegal': ['S. Mane', 'N. Jackson', 'I. Sarr', 'I. Ndiaye', 'P. Sarr', 'K. Koulibaly'],
        'egypt': ['M. Salah', 'O. Marmoush', 'M. Mohamed', 'Trezeguet', 'Zizo', 'E. Ashour'],
        'usa': ['C. Pulisic', 'F. Balogun', 'T. Weah', 'G. Reyna', 'W. McKennie', 'R. Pepi'],
        'mexico': ['R. Jimenez', 'S. Gimenez', 'A. Vega', 'E. Alvarez', 'O. Pineda', 'J. Quinones'],
        'new zealand': ['C. Wood', 'S. Singh', 'M. Garbett', 'L. Cacace', 'B. Waine', 'K. Barbarouses'],
    };

    const REGIONAL_NAME_POOLS = {
        IDN: {
            first: ['Rizky', 'Bagas', 'Dimas', 'Fajar', 'Ramadhan', 'Egy', 'Pratama', 'Ilham', 'Bayu', 'Aditya', 'Yusuf', 'Hendra', 'Daffa', 'Raka', 'Farhan', 'Saddil', 'Septian', 'Arif'],
            last: ['Pratama', 'Nugroho', 'Saputra', 'Ramadhan', 'Wibowo', 'Maulana', 'Santoso', 'Kurniawan', 'Hidayat', 'Putra', 'Fauzi', 'Setiawan', 'Hakim', 'Kusuma', 'Permana', 'Wijaya'],
        },
        JPN: {
            first: ['K.', 'Y.', 'T.', 'R.', 'S.', 'H.', 'M.', 'D.', 'A.', 'N.'],
            last: ['Tanaka', 'Sato', 'Suzuki', 'Takahashi', 'Watanabe', 'Ito', 'Nakamura', 'Kobayashi', 'Yamamoto', 'Kato', 'Yoshida', 'Sasaki', 'Yamaguchi', 'Matsumoto', 'Inoue', 'Kimura'],
        },
        KOR: {
            first: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon', 'Jang', 'Lim'],
            last: ['Min-jae', 'Ji-sung', 'Hyun-woo', 'Seung-ho', 'Dong-jun', 'Jae-sung', 'Tae-hwan', 'Young-wook', 'Jin-su', 'Sung-yueng', 'Woo-yeong', 'Kyu-sung'],
        },
        ARA: {
            first: ['A.', 'M.', 'S.', 'K.', 'F.', 'Y.', 'O.', 'H.', 'T.', 'N.'],
            last: ['Al-Dawsari', 'Al-Qahtani', 'Al-Harbi', 'Al-Ghamdi', 'Al-Shahrani', 'Al-Otaibi', 'Al-Zahrani', 'Al-Malki', 'Al-Shehri', 'Al-Faraj', 'Al-Khaibari', 'Al-Muwallad', 'Al-Buraikan', 'Al-Amri'],
        },
        ASEAN: {
            first: ['N.', 'S.', 'P.', 'A.', 'T.', 'H.', 'M.', 'K.', 'D.', 'R.'],
            last: ['Nguyen', 'Tran', 'Le', 'Pham', 'Supachai', 'Chanathip', 'Sarach', 'Safawi', 'Faisal', 'Syafiq', 'Akhyar', 'Phuong', 'Quang Hai', 'Tien Linh', 'Hoang Duc', 'Teerasil'],
        },
        EUR: {
            first: ['L.', 'M.', 'A.', 'D.', 'J.', 'S.', 'R.', 'F.', 'C.', 'N.', 'P.', 'T.'],
            last: ['Silva', 'Martinez', 'Fernandez', 'Muller', 'Rossi', 'Moreau', 'Vargas', 'Kovacs', 'Novak', 'Jansen', 'Lindholm', 'Costa', 'Bianchi', 'Weber', 'Dupont', 'Alvarez', 'Sorensen', 'Petrov'],
        },
    };

    const generatedSquadCache = new Map();
    const nationalSquadCache = new Map();
    let _clubPrestigeMap = null;
    let _wikiByIso2 = null;
    let _nationalIso2Map = null;

    function getClubPrestigeMap() {
        if (_clubPrestigeMap) return _clubPrestigeMap;
        _clubPrestigeMap = new Map();
        const TIER_BASE = {
            premier_league: 108, la_liga: 106, serie_a: 102, bundesliga: 102, ligue_1: 96,
            eredivisie: 82, portugal_primeira: 82, belgium_pro: 76, turkey_super_lig: 76,
            scotland_prem: 72, austria_bundesliga: 72, uefa_other: 70, liga_saudi: 80,
            liga_jepang: 64, liga_korea: 62, uae_pro_league: 58, qatar_stars: 58,
            iran_pro_league: 56, australia_aleague: 56, china_super_league: 54, uzbekistan_super: 52,
            bri_super_league: 48, liga_thailand: 48, liga_malaysia: 46, liga_vietnam: 44,
            iraq_stars: 44, jordan_pro: 44, singapore_premier: 38, hongkong_premier: 36,
            philippines_pfl: 36, pegadaian_championship: 28, afc_west_other: 32, afc_east_other: 30,
        };
        ALL_POOLS.forEach((pool) => {
            if (!pool || (pool.id && pool.id.startsWith('nt_'))) return;
            const base = TIER_BASE[pool.id] || 40;
            (pool.teams || []).forEach((t, idx) => {
                const ck = (t.name || '').toLowerCase().trim();
                if (!ck) return;
                const rankBonus = Math.max(0, 18 - idx) * 1.1;
                const score = base + rankBonus;
                if (!_clubPrestigeMap.has(ck) || _clubPrestigeMap.get(ck) < score) {
                    _clubPrestigeMap.set(ck, score);
                }
            });
        });
        return _clubPrestigeMap;
    }

    function getNationalIso2Map() {
        if (_nationalIso2Map) return _nationalIso2Map;
        _nationalIso2Map = new Map();
        ALL_POOLS.forEach((pool) => {
            if (!pool || !pool.id || !pool.id.startsWith('nt_')) return;
            (pool.teams || []).forEach((t) => {
                const m = (t.badge || '').match(/\/w\d+\/([^.]+)\.png$/i);
                if (m) _nationalIso2Map.set(t.name.toLowerCase().trim(), m[1].toLowerCase());
            });
        });
        return _nationalIso2Map;
    }

    function getWikiPlayersByIso2() {
        if (_wikiByIso2) return _wikiByIso2;
        _wikiByIso2 = new Map();
        const wiki = global.WIKI_SQUADS;
        if (!wiki) return _wikiByIso2;
        const prestige = getClubPrestigeMap();

        Object.entries(wiki).forEach(([clubKey, players]) => {
            const ck = clubKey.toLowerCase().trim();
            const clubScore = prestige.get(ck) || 38;
            (players || []).forEach((p) => {
                if (!p || !p.name || !p.nat) return;
                // Skip dirty Wikipedia template artifacts like "{{ill|..."
                if (p.name.includes('{{') || p.name.includes('}}')) return;
                const flagUrl = getFlagUrl(p.nat, ck);
                const m = flagUrl.match(/\/w\d+\/([^.]+)\.png$/i);
                if (!m) return;
                const iso = m[1].toLowerCase();
                const starter = computeStarterTier(p, ck);
                const quality = clubScore * starter * (p.loan ? 0.85 : 1.0);
                if (!_wikiByIso2.has(iso)) _wikiByIso2.set(iso, []);
                _wikiByIso2.get(iso).push({
                    name: p.name,
                    no: p.no ?? null,
                    nat: p.nat,
                    pos: p.pos || 'MF',
                    cap: Boolean(p.cap),
                    club: clubKey,
                    _quality: quality,
                });
            });
        });
        return _wikiByIso2;
    }

    function resolveNationalTeamIso2(team) {
        if (!team) return '';
        const key = (team.name || '').toLowerCase().trim();
        const map = getNationalIso2Map();
        if (map.has(key)) return map.get(key);
        const badgeMatch = (team.badge || '').match(/flagcdn\.com\/w\d+\/([^.]+)\.png$/i);
        if (badgeMatch) return badgeMatch[1].toLowerCase();
        if ((team.league || '').toLowerCase() === 'timnas' && team.abbr) {
            const abbr = team.abbr.toUpperCase().trim();
            if (NAT_TO_ISO2[abbr]) return NAT_TO_ISO2[abbr];
        }
        return '';
    }

    /**
     * Builds a balanced 23-player national team squad (3 GK, 8 DF, 6 MF, 6 FW)
     * by picking the highest-ranked real players of that nationality from WIKI_SQUADS,
     * boosted by club prestige & curated stars.
     */
    function buildNationalSquadFromWiki(team) {
        const iso = resolveNationalTeamIso2(team);
        if (!iso) return null;
        const key = (team.name || '').toLowerCase().trim();
        const cacheKey = `${iso}::${key}`;
        if (nationalSquadCache.has(cacheKey)) return nationalSquadCache.get(cacheKey);

        const rawList = getWikiPlayersByIso2().get(iso);
        if (!rawList || !rawList.length) return null;

        const stars = CLUB_STARS[key] || [];
        // Deduplicate by lowercase player name, keeping the highest quality entry
        const bestByName = new Map();
        rawList.forEach((p) => {
            const pk = p.name.toLowerCase().trim();
            let q = p._quality;
            if (stars.length) {
                const sIdx = stars.findIndex((st) => {
                    const stl = st.toLowerCase();
                    const last = stl.split(/\s+/).pop();
                    return pk === stl || pk.includes(stl) || (last && last.length >= 4 && pk.includes(last));
                });
                if (sIdx >= 0) q *= (4.5 - Math.min(2.0, sIdx * 0.25));
            }
            const existing = bestByName.get(pk);
            if (!existing || q > existing._quality) {
                bestByName.set(pk, { ...p, _quality: q });
            }
        });

        const ranked = Array.from(bestByName.values()).sort((a, b) => b._quality - a._quality);
        const picked = [];
        const pickedNames = new Set();

        const takePos = (pos, count) => {
            let taken = 0;
            for (const p of ranked) {
                if (taken >= count) break;
                const pk = p.name.toLowerCase();
                if (!pickedNames.has(pk) && p.pos === pos) {
                    pickedNames.add(pk);
                    picked.push(p);
                    taken++;
                }
            }
        };

        // Pick balanced international 23-man squad: 3 GK, 8 DF, 6 MF, 6 FW
        takePos('GK', 3);
        takePos('DF', 8);
        takePos('MF', 6);
        takePos('FW', 6);

        // Fill up to 23 with next best available players of this country
        for (const p of ranked) {
            if (picked.length >= 23) break;
            const pk = p.name.toLowerCase();
            if (!pickedNames.has(pk)) {
                pickedNames.add(pk);
                picked.push(p);
            }
        }

        // Ensure any iconic curated star not in WIKI_SQUADS (e.g. Messi in MLS) is still included
        const defaultNat = rawList[0].nat || (team.abbr || iso.toUpperCase());
        stars.forEach((stName, idx) => {
            const stl = stName.toLowerCase();
            const last = stl.split(/\s+/).pop();
            const alreadyIn = picked.some((p) => {
                const pk = p.name.toLowerCase();
                return pk === stl || pk.includes(stl) || (last && last.length >= 4 && pk.includes(last));
            });
            if (!alreadyIn) {
                picked.unshift({
                    name: stName,
                    no: idx === 0 ? 10 : null,
                    nat: defaultNat,
                    pos: idx < 3 ? 'FW' : 'MF',
                    cap: idx === 0,
                    _quality: 9999 - idx,
                });
            }
        });

        // Clean final squad objects with unique international shirt numbers (1..23+)
        const usedNos = new Set();
        const preferredPosNos = {
            GK: [1, 12, 23, 13],
            DF: [2, 3, 4, 5, 6, 15, 16, 17, 22],
            MF: [8, 6, 14, 18, 19, 20, 21, 16],
            FW: [9, 10, 7, 11, 19, 20, 21, 17],
        };
        const finalSquad = picked.slice(0, 26).map((p) => {
            let num = Number(p.no);
            if (!Number.isFinite(num) || num < 1 || num > 99 || usedNos.has(num)) {
                const prefs = preferredPosNos[p.pos] || [];
                num = prefs.find((n) => !usedNos.has(n));
                if (!num) {
                    num = 1;
                    while (usedNos.has(num)) num++;
                }
            }
            usedNos.add(num);
            return {
                name: p.name,
                no: num,
                nat: p.nat || defaultNat,
                pos: p.pos || 'MF',
                cap: Boolean(p.cap),
            };
        });

        nationalSquadCache.set(cacheKey, finalSquad);
        return finalSquad;
    }

    function hashString(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function detectRegionKey(team) {
        const meta = `${team.country || ''} ${team.league || ''} ${team.name || ''}`.toLowerCase();
        if (meta.includes('indonesia') || meta.includes('bri') || meta.includes('pegadaian') || meta.includes('liga 1') || meta.includes('persi') || meta.includes('psis') || meta.includes('psim')) return 'IDN';
        if (meta.includes('jepang') || meta.includes('j1')) return 'JPN';
        if (meta.includes('korea') || meta.includes('k league')) return 'KOR';
        if (meta.includes('saudi') || meta.includes('uea') || meta.includes('uae') || meta.includes('qatar') || meta.includes('irak') || meta.includes('iraq') || meta.includes('yordania') || meta.includes('jordan') || meta.includes('iran') || meta.includes('al-')) return 'ARA';
        if (meta.includes('malaysia') || meta.includes('thailand') || meta.includes('thai') || meta.includes('vietnam') || meta.includes('singapura') || meta.includes('filipina') || meta.includes('asean')) return 'ASEAN';
        return 'EUR';
    }

    function getSquadForTeam(team) {
        if (!team || !team.name) return [{ name: 'Striker #9', no: 9, nat: '', pos: 'FW' }];
        const key = team.name.toLowerCase().trim();
        // Priority 1: Real synced Wikipedia Current Squads (js/squads-data.js)
        const wikiSquad = global.WIKI_SQUADS && global.WIKI_SQUADS[key];
        if (Array.isArray(wikiSquad) && wikiSquad.length) return wikiSquad;
        // Priority 2: Auto-selected Best National Team Squad from WIKI_SQUADS by nationality
        const nationalSquad = buildNationalSquadFromWiki(team);
        if (Array.isArray(nationalSquad) && nationalSquad.length) return nationalSquad;
        // Priority 3: Curated star squads
        if (CLUB_STARS[key]) return CLUB_STARS[key].map((name, i) => ({ name, no: null, nat: '', pos: i < 2 ? 'FW' : 'MF' }));
        if (generatedSquadCache.has(key)) return generatedSquadCache.get(key);

        const reg = detectRegionKey(team);
        const pool = REGIONAL_NAME_POOLS[reg] || REGIONAL_NAME_POOLS.EUR;
        let seed = hashString(key);
        const squad = [];
        const used = new Set();
        let attempts = 0;
        while (squad.length < 6 && attempts++ < 30) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            const fn = pool.first[seed % pool.first.length];
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            const ln = pool.last[seed % pool.last.length];
            if (fn.toLowerCase() === ln.toLowerCase()) continue;
            const full = `${fn} ${ln}`;
            if (!used.has(full)) {
                used.add(full);
                squad.push({ name: full, no: null, nat: '', pos: squad.length < 2 ? 'FW' : 'MF' });
            }
        }
        generatedSquadCache.set(key, squad);
        return squad;
    }

    function pickWeightedPlayer(players, weightFn) {
        if (!players.length) return null;
        let total = 0;
        const weights = players.map((p, idx) => {
            const w = Math.max(0, weightFn(p, idx));
            total += w;
            return w;
        });
        if (total <= 0) return players[Math.floor(Math.random() * players.length)];
        let r = Math.random() * total;
        for (let i = 0; i < players.length; i++) {
            r -= weights[i];
            if (r <= 0) return players[i];
        }
        return players[0];
    }

    /**
     * Computes a realistic "Starting XI / Key Player" prominence score for a player
     * using shirt number (#7/#9/#10/#11 & #1-#23 core vs #40+ youth reserves),
     * captaincy, and curated star match.
     */
    function computeStarterTier(player, clubKey) {
        let score = 1.0;
        const no = Number(player.no);
        const lowName = (player.name || '').toLowerCase();

        // 1. Classic Starting XI shirt number signal
        if (Number.isFinite(no) && no > 0) {
            if ([9, 10, 7, 11].includes(no)) score *= 2.8;
            else if (no <= 23) score *= 1.6;
            else if (no <= 39) score *= 0.5;
            else score *= 0.14; // #40-#99 youth/academy/deep reserves
        } else {
            score *= 0.45;
        }

        // 2. Captain plays almost every match
        if (player.cap) score *= 1.35;

        // 3. Curated club star match (by full name or last name)
        const stars = CLUB_STARS[clubKey];
        if (stars && stars.length) {
            const starIdx = stars.findIndex((st) => {
                const stl = st.toLowerCase();
                const lastWord = stl.split(/\s+/).pop();
                return lowName === stl || lowName.includes(stl) || (lastWord && lastWord.length >= 4 && lowName.includes(lastWord));
            });
            if (starIdx === 0) score *= 3.2;
            else if (starIdx === 1) score *= 2.6;
            else if (starIdx >= 2) score *= 1.9;
        }

        return score;
    }

    /**
     * Selects the club's Starting XI (10 outfield starters) + 5 impact subs
     * so starters account for ~85% of goals/assists and deep reserves rarely score.
     */
    function getWeightedMatchdayPool(team) {
        const squad = getSquadForTeam(team);
        const clubKey = (team && team.name ? team.name : '').toLowerCase().trim();
        const outfield = squad.filter((p) => p.pos !== 'GK');
        const base = outfield.length ? outfield : squad;

        // Rank within each position to pick realistic Starting XI (3 FW, 3-4 MF, 4 DF)
        const scored = base.map((p) => ({
            player: p,
            starterScore: computeStarterTier(p, clubKey),
        }));

        const byPos = { FW: [], MF: [], DF: [], OTHER: [] };
        scored.forEach((item) => {
            const k = byPos[item.player.pos] ? item.player.pos : 'OTHER';
            byPos[k].push(item);
        });
        Object.values(byPos).forEach((arr) => arr.sort((a, b) => b.starterScore - a.starterScore));

        // Assign role tier: 'XI' (Starting XI), 'SUB' (Bench impact sub), 'RES' (Reserve/Academy)
        const tagged = [];
        const quotas = { FW: [3, 2], MF: [3, 2], DF: [4, 1], OTHER: [2, 1] }; // [starters, subs]
        Object.entries(byPos).forEach(([pos, arr]) => {
            const [xiCount, subCount] = quotas[pos] || [2, 1];
            arr.forEach((item, i) => {
                const roleMult = i < xiCount ? 1.0 : (i < xiCount + subCount ? 0.24 : 0.04);
                tagged.push({
                    ...item.player,
                    starterScore: item.starterScore,
                    roleMult,
                    isStarter: i < xiCount,
                });
            });
        });

        return tagged;
    }

    /* ==========================================================================
       TACTICAL FORMATIONS & MATCH LINEUP BUILDER (11 STARTERS + BENCH)
       ========================================================================== */
    const FORMATIONS = {
        '4-3-3':   { counts: { GK: 1, DF: 4, MF: 3, FW: 3 }, rows: [['FW', 3], ['MF', 3], ['DF', 4], ['GK', 1]] },
        '4-2-3-1': { counts: { GK: 1, DF: 4, MF: 5, FW: 1 }, rows: [['FW', 1], ['MF', 3], ['MF', 2], ['DF', 4], ['GK', 1]] },
        '4-4-2':   { counts: { GK: 1, DF: 4, MF: 4, FW: 2 }, rows: [['FW', 2], ['MF', 4], ['DF', 4], ['GK', 1]] },
        '3-5-2':   { counts: { GK: 1, DF: 3, MF: 5, FW: 2 }, rows: [['FW', 2], ['MF', 5], ['DF', 3], ['GK', 1]] },
        '3-4-3':   { counts: { GK: 1, DF: 3, MF: 4, FW: 3 }, rows: [['FW', 3], ['MF', 4], ['DF', 3], ['GK', 1]] },
        '4-1-4-1': { counts: { GK: 1, DF: 4, MF: 5, FW: 1 }, rows: [['FW', 1], ['MF', 4], ['MF', 1], ['DF', 4], ['GK', 1]] },
        '5-3-2':   { counts: { GK: 1, DF: 5, MF: 3, FW: 2 }, rows: [['FW', 2], ['MF', 3], ['DF', 5], ['GK', 1]] },
    };

    /**
     * Builds a default 11-player Starting XI + Bench array for a team & formation,
     * picking the highest-ranked players for each position (GK, DF, MF, FW).
     */
    function buildDefaultLineup(team, formationName = '4-3-3') {
        const fmt = FORMATIONS[formationName] || FORMATIONS['4-3-3'];
        const squad = getSquadForTeam(team).map((p) => ({ ...p }));
        const clubKey = (team && team.name ? team.name : '').toLowerCase().trim();

        // Rank players by starter prominence
        const ranked = squad.map((p) => ({
            ...p,
            _score: computeStarterTier(p, clubKey),
        })).sort((a, b) => b._score - a._score);

        const used = new Set();
        const pickForPos = (pos, count) => {
            const picked = [];
            for (const p of ranked) {
                if (picked.length >= count) break;
                if (!used.has(p.name) && p.pos === pos) {
                    used.add(p.name);
                    picked.push(p);
                }
            }
            // Fallback: fill from remaining unused players if squad lacks enough of this exact pos
            for (const p of ranked) {
                if (picked.length >= count) break;
                if (!used.has(p.name) && (pos === 'GK' || p.pos !== 'GK')) {
                    used.add(p.name);
                    picked.push(p);
                }
            }
            // If squad has fewer than 11 total players, create clean placeholder slots
            while (picked.length < count) {
                const num = used.size + 1;
                const ph = { name: `${pos} #${num}`, no: num, nat: '', pos };
                used.add(ph.name);
                picked.push(ph);
            }
            return picked;
        };

        // Order starters top-to-bottom matching fmt.rows (FW -> MF -> DF -> GK)
        const starters = [];
        fmt.rows.forEach(([pos, cnt]) => {
            const list = pickForPos(pos, cnt);
            list.forEach((p) => starters.push({
                name: p.name,
                no: p.no ?? null,
                nat: p.nat || '',
                pos: p.pos || pos,
                slotPos: pos,
                cap: Boolean(p.cap),
                loan: Boolean(p.loan),
            }));
        });

        const bench = ranked
            .filter((p) => !used.has(p.name))
            .map((p) => ({
                name: p.name,
                no: p.no ?? null,
                nat: p.nat || '',
                pos: p.pos || '',
                cap: Boolean(p.cap),
                loan: Boolean(p.loan),
            }));

        return { formation: FORMATIONS[formationName] ? formationName : '4-3-3', starters, bench };
    }

    /**
     * Picks a realistic goal scorer weighted by custom/auto Starting XI + Position + Star/Shirt tier.
     */
    function pickRandomScorer(team, customLineup = null) {
        const clubKey = (team && team.name ? team.name : '').toLowerCase().trim();
        let pool;
        if (customLineup && Array.isArray(customLineup.starters) && customLineup.starters.length) {
            const starters = customLineup.starters
                .filter((p) => (p.slotPos || p.pos) !== 'GK')
                .map((p) => ({ ...p, pos: p.slotPos || p.pos, starterScore: computeStarterTier(p, clubKey), roleMult: 1.0 }));
            const subs = (customLineup.bench || [])
                .filter((p) => p.pos !== 'GK')
                .slice(0, 5)
                .map((p) => ({ ...p, starterScore: computeStarterTier(p, clubKey), roleMult: 0.22 }));
            pool = [...starters, ...subs];
        } else {
            pool = getWeightedMatchdayPool(team);
        }
        const chosen = pickWeightedPlayer(pool, (p) => {
            const posWeight = p.pos === 'FW' ? 5.2 : (p.pos === 'MF' ? 2.1 : (p.pos === 'DF' ? 0.35 : 1.4));
            return posWeight * p.starterScore * p.roleMult;
        });
        return chosen ? chosen.name : 'Striker #9';
    }

    /**
     * Picks a realistic assist provider from the Starting XI / subs (different from scorer).
     */
    function pickRandomAssist(team, scorerName, customLineup = null) {
        if (Math.random() > 0.78) return '';
        const clubKey = (team && team.name ? team.name : '').toLowerCase().trim();
        let pool;
        if (customLineup && Array.isArray(customLineup.starters) && customLineup.starters.length) {
            const starters = customLineup.starters
                .filter((p) => (p.slotPos || p.pos) !== 'GK' && p.name !== scorerName)
                .map((p) => ({ ...p, pos: p.slotPos || p.pos, starterScore: computeStarterTier(p, clubKey), roleMult: 1.0 }));
            const subs = (customLineup.bench || [])
                .filter((p) => p.pos !== 'GK' && p.name !== scorerName)
                .slice(0, 5)
                .map((p) => ({ ...p, starterScore: computeStarterTier(p, clubKey), roleMult: 0.22 }));
            pool = [...starters, ...subs];
        } else {
            pool = getWeightedMatchdayPool(team).filter((p) => p.name !== scorerName);
        }
        if (!pool.length) return '';
        const chosen = pickWeightedPlayer(pool, (p) => {
            const posWeight = p.pos === 'MF' ? 4.0 : (p.pos === 'FW' ? 2.8 : (p.pos === 'DF' ? 1.1 : 1.4));
            return posWeight * p.starterScore * p.roleMult;
        });
        return chosen ? chosen.name : '';
    }

    const NAT_TO_ISO2 = {
        AFG: 'af', ALB: 'al', ALG: 'dz', ANG: 'ao', ARG: 'ar', ARM: 'am', AUS: 'au', AUT: 'at', AZE: 'az',
        BAH: 'bh', BDI: 'bi', BEL: 'be', BEN: 'bj', BFA: 'bf', BHR: 'bh', BIH: 'ba', BLR: 'by', BOL: 'bo', BON: 'bq', BOT: 'bw', BRA: 'br', BUL: 'bg',
        CAM: 'kh', CAN: 'ca', CGO: 'cg', CHA: 'td', CHE: 'ch', CHI: 'cl', CHN: 'cn', CIV: 'ci', CMR: 'cm', COD: 'cd', COL: 'co', COM: 'km', CPV: 'cv', CRC: 'cr', CRO: 'hr', CTA: 'cf', CUR: 'cw', CUW: 'cw', CYP: 'cy', CZE: 'cz',
        DEN: 'dk', DOM: 'do', DRC: 'cd',
        ECU: 'ec', EGY: 'eg', ENG: 'gb-eng', EQG: 'gq', ERI: 'er', ESP: 'es', EST: 'ee',
        FIN: 'fi', FRA: 'fr', FRO: 'fo',
        GAB: 'ga', GAM: 'gm', GBS: 'gw', GDL: 'gp', GEO: 'ge', GER: 'de', GHA: 'gh', GIN: 'gn', GLP: 'gp', GNB: 'gw', GRE: 'gr', GUI: 'gn',
        HAI: 'ht', HKG: 'hk', HON: 'hn', HUN: 'hu',
        IDN: 'id', INA: 'id', IND: 'in', IRA: 'ir', IRI: 'ir', IRL: 'ie', IRN: 'ir', IRQ: 'iq', ISL: 'is', ISR: 'il', ITA: 'it',
        JAM: 'jm', JAP: 'jp', JOR: 'jo', JPN: 'jp',
        KEN: 'ke', KGZ: 'kg', KOR: 'kr', KOS: 'xk', KSA: 'sa', KUW: 'kw', KVX: 'xk',
        LAO: 'la', LBN: 'lb', LBR: 'lr', LIT: 'lt', LTU: 'lt', LUX: 'lu', LVA: 'lv',
        MAD: 'mg', MAL: 'ml', MAR: 'ma', MAS: 'my', MDA: 'md', MEX: 'mx', MKD: 'mk', MLI: 'ml', MLT: 'mt', MNE: 'me', MNG: 'mn', MOR: 'ma', MOZ: 'mz', MTN: 'mr', MTQ: 'mq', MYA: 'mm',
        NAM: 'na', NCL: 'nc', NED: 'nl', NET: 'nl', NEW: 'nz', NGA: 'ng', NGR: 'ng', NIG: 'ne', NIR: 'gb-nir', NOR: 'no', NZL: 'nz',
        OMA: 'om',
        PAL: 'ps', PAN: 'pa', PAR: 'py', PER: 'pe', PHI: 'ph', PLE: 'ps', POL: 'pl', POR: 'pt', PRK: 'kp',
        QAT: 'qa',
        RO: 'ro', ROK: 'kr', ROM: 'ro', ROU: 'ro', RSA: 'za', RUS: 'ru',
        SAU: 'sa', SCO: 'gb-sct', SEN: 'sn', SER: 'rs', SGP: 'sg', SIN: 'sg', SLE: 'sl', SLO: 'si', SOM: 'so', SOU: 'kr', SPA: 'es', SRB: 'rs', SUD: 'sd', SUI: 'ch', SUR: 'sr', SVK: 'sk', SVN: 'si', SWE: 'se', SWI: 'ch', SYR: 'sy',
        TAN: 'tz', TGO: 'tg', THA: 'th', THE: 'gm', TJK: 'tj', TKM: 'tm', TLS: 'tl', TOG: 'tg', TPE: 'tw', TUN: 'tn', TUR: 'tr',
        UAE: 'ae', UGA: 'ug', UKR: 'ua', URU: 'uy', USA: 'us', UZB: 'uz',
        VEN: 've', VIE: 'vn',
        WAL: 'gb-wls',
        YEM: 'ye',
        ZAM: 'zm', ZIM: 'zw',
    };

    const IDN_CLUB_SET = new Set(
        ['bri_super_league', 'pegadaian_championship'].flatMap((id) => {
            const p = LEAGUE_CATALOG.find((x) => x.id === id);
            return p ? p.teams.map((t) => t.name.toLowerCase()) : [];
        })
    );

    const COUNTRY_NAME_TO_ISO2 = {
        'Indonesia': 'id', 'Malaysia': 'my', 'Thailand': 'th', 'Vietnam': 'vn', 'Jepang': 'jp',
        'Korea Selatan': 'kr', 'Arab Saudi': 'sa', 'Inggris': 'gb-eng', 'Spanyol': 'es',
        'Italia': 'it', 'Jerman': 'de', 'Prancis': 'fr', 'Belanda': 'nl', 'UEA': 'ae',
        'Qatar': 'qa', 'Iran': 'ir', 'Uzbekistan': 'uz', 'Irak': 'iq', 'Yordania': 'jo',
        'China PR': 'cn', 'Australia': 'au', 'Singapura': 'sg', 'Hong Kong': 'hk',
        'Filipina': 'ph', 'Portugal': 'pt', 'Belgia': 'be', 'Turki': 'tr', 'Skotlandia': 'gb-sct',
        'Austria': 'at', 'Swiss': 'ch', 'Yunani': 'gr', 'Ceko': 'cz', 'Denmark': 'dk',
        'Norwegia': 'no', 'Ukraina': 'ua', 'Kroasia': 'hr', 'Serbia': 'rs', 'Polandia': 'pl',
        'Swedia': 'se', 'Hungaria': 'hu',
    };

    let _playerNatIndex = null;
    function buildPlayerNatIndex() {
        if (_playerNatIndex) return _playerNatIndex;
        _playerNatIndex = { byClubPlayer: new Map(), byPlayer: new Map() };
        const wiki = (typeof window !== 'undefined' && window.WIKI_SQUADS) ? window.WIKI_SQUADS : null;
        if (!wiki) return _playerNatIndex;
        Object.entries(wiki).forEach(([clubKey, list]) => {
            const ck = clubKey.toLowerCase().trim();
            (list || []).forEach((p) => {
                if (!p || !p.name || !p.nat) return;
                const pk = p.name.toLowerCase().trim();
                _playerNatIndex.byClubPlayer.set(`${ck}::${pk}`, p.nat);
                if (!_playerNatIndex.byPlayer.has(pk)) _playerNatIndex.byPlayer.set(pk, { nat: p.nat, clubKey: ck });
            });
        });
        return _playerNatIndex;
    }

    function getFlagUrl(natCode, teamName = '') {
        if (!natCode) return '';
        const code = String(natCode).toUpperCase().trim();
        const ck = (teamName || '').toLowerCase().trim();
        let iso2 = NAT_TO_ISO2[code] || (code.length === 2 ? code.toLowerCase() : '');
        // Fix id.wikipedia.org 'IND' (Indonesia) on Indonesian clubs
        if (code === 'IND' && ck && IDN_CLUB_SET.has(ck)) iso2 = 'id';
        if (code === 'IRA' && ck && (ck.includes('shorta') || ck.includes('quwa') || ck.includes('zawraa'))) iso2 = 'iq';
        if (!iso2) return '';
        return `https://flagcdn.com/w40/${iso2}.png`;
    }

    function getPlayerFlagInfo(playerName, teamName = '') {
        const pk = (playerName || '').toLowerCase().trim();
        const ck = (teamName || '').toLowerCase().trim();
        if (!pk) return { nat: '', flagUrl: '' };

        const idx = buildPlayerNatIndex();
        let nat = ck ? idx.byClubPlayer.get(`${ck}::${pk}`) : '';
        let resolvedClub = ck;
        if (!nat) {
            const found = idx.byPlayer.get(pk);
            if (found) {
                nat = found.nat;
                resolvedClub = found.clubKey;
            }
        }
        if (nat) {
            return { nat, flagUrl: getFlagUrl(nat, resolvedClub) };
        }
        // Fallback to club's league country if player is from generated fallback squad
        if (ck) {
            for (const pool of ALL_POOLS) {
                if (pool.teams.some((t) => t.name.toLowerCase() === ck)) {
                    const iso2 = COUNTRY_NAME_TO_ISO2[pool.country];
                    if (iso2) return { nat: iso2.toUpperCase(), flagUrl: `https://flagcdn.com/w40/${iso2}.png` };
                    break;
                }
            }
        }
        return { nat: '', flagUrl: '' };
    }

    global.CompetitionsDB = {
        LEAGUE_CATALOG,
        CONTINENTAL_POOLS,
        ALL_POOLS,
        TOURNAMENT_TEMPLATES,
        FORMATIONS,
        getAllLeagues,
        getAllPools,
        getLeagueById,
        getAllTournamentTemplates,
        getTournamentTemplateById,
        getBroadcastSkinForPool,
        getBroadcastSkinForTemplate,
        buildTeamsFromQuotas,
        searchAllCompetitionTeams,
        buildDefaultLineup,
        pickRandomScorer,
        pickRandomAssist,
        getFlagUrl,
        getPlayerFlagInfo,
    };
})(window);
