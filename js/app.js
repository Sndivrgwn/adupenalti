/* ==========================================================================
   APP COORDINATOR — UNIFIED TOURNAMENT, LEAGUE, GROUP, BRACKET & STADIUM LIVE
   ========================================================================== */
(function () {
    'use strict';

    const audio = new window.StadiumAudioEngine();
    const ME = window.MatchEngine;
    const SE = window.ShootoutEngine;
    const LE = window.LeagueEngine;
    const BE = window.BracketEngine;
    const TD = window.TeamDatabase;
    const CDB = window.CompetitionsDB;

    let tournament = BE.loadTournament() || BE.createTournament({
        name: 'UEFA CHAMPIONS LEAGUE',
        theme: 'ucl',
        mode: 'knockout',
        playMode: 'match',
        halfMinutes: 5,
        allowExtraTime: true,
        twoLegKnockout: false,
        homeAwayLeague: false,
        size: 8,
        includeThirdPlace: true,
        regularKicks: 5,
    });

    const ui = {
        view: 'lobby', // 'lobby' | 'league' | 'bracket' | 'stadium' | 'stats'
        swapMode: false,
        swapFirstSlot: null,
        victoryDismissed: false,
        calloutTimer: null,
        confirmCallback: null,

        // Live match timer
        clockRunning: false,
        clockInterval: null,
        lastTickMs: 0,
        selectedLeagueMd: 1,
        selectedGroupMds: {},

        // 3-Step Wizard draft state
        wizardStep: 1,
        templateTab: 'tournaments', // 'tournaments' | 'leagues' | 'custom'
        selectedTemplateId: null,
        quotaBuilderOpen: false,
        draft: {
            mode: 'knockout',
            theme: 'ucl',
            broadcastSkin: 'ucl',
            logo: '',
            playMode: 'match',
            halfMinutes: 5,
            size: 8,
            groupCount: 2,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            twoLegKnockout: false,
            homeAwayLeague: false,
            allowExtraTime: true,
            includeThirdPlace: true,
            regularKicks: 5,
            startEmpty: false,
            regionalSplit: false,
            tieBreaker: 'h2h',
            matchesPerTeam: 0,
            regulationsSummary: '',
            quotas: [],
            teams: [],
        },

        // Team Picker state
        pickerTarget: null,
        pickerTab: 'all_leagues',
        pickerLeagueId: '',
        pickerOnlineResults: [],

        // Quick Score target & Clean Broadcast state
        quickScoreMatch: null,
        cleanBroadcast: false,
        scoreboardPos: 'bottom', // 'bottom' (Lower-Third default) | 'topleft' (Compact TV Bug)
        statsTab: 'scorers',
        formationSide: 'A',
        formationSelected: null, // { area: 'starter'|'bench', index: number }

        // Live Standings (Stadium Live) state
        ledgerTab: 'timeline', // 'timeline' | 'standings'
        liveOverlayPinned: false,
        liveOverlayAutoVisible: false,
        liveOverlayAutoTimer: null,
    };

    /* ==========================================================================
       DOM REFERENCES
       ========================================================================== */
    const el = {
        topTournamentTitle: document.getElementById('topTournamentTitle'),
        topFeedLabel: document.getElementById('topFeedLabel'),
        btnViewLeague: document.getElementById('btnViewLeague'),
        btnViewBracket: document.getElementById('btnViewBracket'),
        btnViewStadium: document.getElementById('btnViewStadium'),
        btnViewStats: document.getElementById('btnViewStats'),
        btnOpenLibrary: document.getElementById('btnOpenLibrary'),
        btnNewTournamentTop: document.getElementById('btnNewTournamentTop'),
        btnCleanBroadcast: document.getElementById('btnCleanBroadcast'),
        btnExitBroadcast: document.getElementById('btnExitBroadcast'),
        btnThemeUCL: document.getElementById('btnThemeUCL'),
        btnThemeLiga1: document.getElementById('btnThemeLiga1'),
        selectBroadcastSkin: document.getElementById('selectBroadcastSkin'),
        btnToggleScorePos: document.getElementById('btnToggleScorePos'),
        scorePosLabel: document.getElementById('scorePosLabel'),
        btnAudioToggle: document.getElementById('btnAudioToggle'),
        audioLabel: document.getElementById('audioLabel'),
        btnOpenTeamSettings: document.getElementById('btnOpenTeamSettings'),

        // League / Group View
        leagueView: document.getElementById('leagueView'),
        leagueModePill: document.getElementById('leagueModePill'),
        leagueFormatPill: document.getElementById('leagueFormatPill'),
        leagueDurationPill: document.getElementById('leagueDurationPill'),
        leagueTournamentName: document.getElementById('leagueTournamentName'),
        btnAdvanceGroups: document.getElementById('btnAdvanceGroups'),
        btnEditRulesFromLeague: document.getElementById('btnEditRulesFromLeague'),
        btnResetLeagueScores: document.getElementById('btnResetLeagueScores'),
        leagueChampionStrip: document.getElementById('leagueChampionStrip'),
        leagueChampColor: document.getElementById('leagueChampColor'),
        leagueChampName: document.getElementById('leagueChampName'),
        leagueChampSub: document.getElementById('leagueChampSub'),
        leagueBody: document.getElementById('leagueBody'),

        // Bracket View
        bracketView: document.getElementById('bracketView'),
        bracketThemePill: document.getElementById('bracketThemePill'),
        bracketSizePill: document.getElementById('bracketSizePill'),
        bracketKicksPill: document.getElementById('bracketKicksPill'),
        bracketThirdPill: document.getElementById('bracketThirdPill'),
        bracketTournamentName: document.getElementById('bracketTournamentName'),
        btnQuickSizeMinus: document.getElementById('btnQuickSizeMinus'),
        quickSizeDisplay: document.getElementById('quickSizeDisplay'),
        btnQuickSizePlus: document.getElementById('btnQuickSizePlus'),
        btnEmptyBracket: document.getElementById('btnEmptyBracket'),
        btnAutoFill: document.getElementById('btnAutoFill'),
        btnEditRulesFromBracket: document.getElementById('btnEditRulesFromBracket'),
        btnToggleSwap: document.getElementById('btnToggleSwap'),
        swapBtnLabel: document.getElementById('swapBtnLabel'),
        btnShuffleBracket: document.getElementById('btnShuffleBracket'),
        btnSkipBracketRound: document.getElementById('btnSkipBracketRound'),
        btnResetTournament: document.getElementById('btnResetTournament'),
        swapNotice: document.getElementById('swapNotice'),
        swapNoticeText: document.getElementById('swapNoticeText'),
        btnCancelSwap: document.getElementById('btnCancelSwap'),
        championStrip: document.getElementById('championStrip'),
        championColorBar: document.getElementById('championColorBar'),
        championName: document.getElementById('championName'),
        championPodiumSub: document.getElementById('championPodiumSub'),
        bracketCanvasWrap: document.getElementById('bracketCanvasWrap'),
        bracketTree: document.getElementById('bracketTree'),

        // Stadium View
        stadiumView: document.getElementById('stadiumView'),
        stadiumStage: document.getElementById('stadiumStage'),
        stadiumFlash: document.getElementById('stadiumFlash'),
        ledFascia: document.getElementById('ledFascia'),
        ledTrack: document.getElementById('ledTrack'),
        pitchCallout: document.getElementById('pitchCallout'),
        calloutMain: document.getElementById('calloutMain'),
        calloutSub: document.getElementById('calloutSub'),
        stakesBanner: document.getElementById('stakesBanner'),
        stakesKicker: document.getElementById('stakesKicker'),
        stakesLabel: document.getElementById('stakesLabel'),
        liveStandingsOverlay: document.getElementById('liveStandingsOverlay'),
        liveTableOverlayTitle: document.getElementById('liveTableOverlayTitle'),
        liveTableOverlayBody: document.getElementById('liveTableOverlayBody'),
        btnCloseLiveOverlay: document.getElementById('btnCloseLiveOverlay'),

        // UCL Live Match Bug
        uclMatchContainer: document.getElementById('uclMatchContainer'),
        uclMatchCompLogoWrap: document.getElementById('uclMatchCompLogoWrap'),
        uclClockPhase: document.getElementById('uclClockPhase'),
        uclClockTime: document.getElementById('uclClockTime'),
        uclMatchColorA: document.getElementById('uclMatchColorA'),
        uclMatchColorB: document.getElementById('uclMatchColorB'),
        uclMatchBadgeWrapA: document.getElementById('uclMatchBadgeWrapA'),
        uclMatchBadgeWrapB: document.getElementById('uclMatchBadgeWrapB'),
        uclMatchAbbrA: document.getElementById('uclMatchAbbrA'),
        uclMatchAbbrB: document.getElementById('uclMatchAbbrB'),
        uclRedCardsA: document.getElementById('uclRedCardsA'),
        uclRedCardsB: document.getElementById('uclRedCardsB'),
        uclMatchScoreA: document.getElementById('uclMatchScoreA'),
        uclMatchScoreB: document.getElementById('uclMatchScoreB'),
        uclMatchLabel: document.getElementById('uclMatchLabel'),
        uclAddedBadge: document.getElementById('uclAddedBadge'),
        uclMatchAgg: document.getElementById('uclMatchAgg'),

        // UCL Penalty Bug
        uclLayoutContainer: document.getElementById('uclLayoutContainer'),
        uclHeaderTitle: document.getElementById('uclHeaderTitle'),
        uclRowA: document.getElementById('uclRowA'),
        uclRowB: document.getElementById('uclRowB'),
        uclColorA: document.getElementById('uclColorA'),
        uclColorB: document.getElementById('uclColorB'),
        uclBadgeWrapA: document.getElementById('uclBadgeWrapA'),
        uclBadgeWrapB: document.getElementById('uclBadgeWrapB'),
        uclAbbrA: document.getElementById('uclAbbrA'),
        uclAbbrB: document.getElementById('uclAbbrB'),
        uclSlotsA: document.getElementById('uclSlotsA'),
        uclSlotsB: document.getElementById('uclSlotsB'),
        uclScoreA: document.getElementById('uclScoreA'),
        uclScoreB: document.getElementById('uclScoreB'),
        uclTurnPill: document.getElementById('uclTurnPill'),

        // Liga 1 Bar
        liga1LayoutContainer: document.getElementById('liga1LayoutContainer'),
        l1MatchTag: document.getElementById('l1MatchTag'),
        l1CenterLabel: document.getElementById('l1CenterLabel'),
        roundBadge: document.getElementById('roundBadge'),
        ligaTurnBanner: document.getElementById('ligaTurnBanner'),
        colorBarA: document.getElementById('colorBarA'),
        colorBarB: document.getElementById('colorBarB'),
        abbrBadgeA: document.getElementById('abbrBadgeA'),
        abbrBadgeB: document.getElementById('abbrBadgeB'),
        displayNameA: document.getElementById('displayNameA'),
        displayNameB: document.getElementById('displayNameB'),
        activeIndicatorA: document.getElementById('activeIndicatorA'),
        activeIndicatorB: document.getElementById('activeIndicatorB'),
        scoreA: document.getElementById('scoreA'),
        scoreB: document.getElementById('scoreB'),
        scoreAMobile: document.getElementById('scoreAMobile'),
        scoreBMobile: document.getElementById('scoreBMobile'),
        slotsA: document.getElementById('slotsA'),
        slotsB: document.getElementById('slotsB'),

        // Victory Takeover
        victoryBanner: document.getElementById('victoryBanner'),
        victoryKicker: document.getElementById('victoryKicker'),
        winnerTeamTitle: document.getElementById('winnerTeamTitle'),
        winnerReason: document.getElementById('winnerReason'),
        finalAbbrA: document.getElementById('finalAbbrA'),
        finalAbbrB: document.getElementById('finalAbbrB'),
        finalScoreA: document.getElementById('finalScoreA'),
        finalScoreB: document.getElementById('finalScoreB'),
        btnCloseWinner: document.getElementById('btnCloseWinner'),
        btnReplayMatch: document.getElementById('btnReplayMatch'),
        btnBackToBracket: document.getElementById('btnBackToBracket'),

        // Operator Desk
        controlAccentBar: document.getElementById('controlAccentBar'),
        deskMatchLabel: document.getElementById('deskMatchLabel'),
        upNextReadout: document.getElementById('upNextReadout'),
        matchControlsPane: document.getElementById('matchControlsPane'),
        penaltyControlsPane: document.getElementById('penaltyControlsPane'),
        deskFootballClock: document.getElementById('deskFootballClock'),
        deskPhaseLabel: document.getElementById('deskPhaseLabel'),
        deskRealCountdown: document.getElementById('deskRealCountdown'),
        btnToggleClock: document.getElementById('btnToggleClock'),
        btnNextPhase: document.getElementById('btnNextPhase'),
        matchDeciderBar: document.getElementById('matchDeciderBar'),
        matchDeciderText: document.getElementById('matchDeciderText'),
        btnStartET: document.getElementById('btnStartET'),
        btnStartPenalties: document.getElementById('btnStartPenalties'),
        inputGoalScorer: document.getElementById('inputGoalScorer'),
        btnRedCardA: document.getElementById('btnRedCardA'),
        btnRedCardB: document.getElementById('btnRedCardB'),
        btnMatchGoalA: document.getElementById('btnMatchGoalA'),
        btnMatchGoalB: document.getElementById('btnMatchGoalB'),
        btnMatchGoalALabel: document.getElementById('btnMatchGoalALabel'),
        btnMatchGoalBLabel: document.getElementById('btnMatchGoalBLabel'),
        btnGoal: document.getElementById('btnGoal'),
        btnMiss: document.getElementById('btnMiss'),
        firstKickerGroup: document.getElementById('firstKickerGroup'),
        btnFirstA: document.getElementById('btnFirstA'),
        btnFirstB: document.getElementById('btnFirstB'),
        btnDeskBracket: document.getElementById('btnDeskBracket'),
        deskBackBtnLabel: document.getElementById('deskBackBtnLabel'),
        btnToggleLiveTableOverlay: document.getElementById('btnToggleLiveTableOverlay'),
        btnSkipLiveMatch: document.getElementById('btnSkipLiveMatch'),
        btnUndo: document.getElementById('btnUndo'),
        btnResetMatch: document.getElementById('btnResetMatch'),
        sfxChantBar: document.getElementById('sfxChantBar'),
        sfxChantChips: document.getElementById('sfxChantChips'),
        btnStopChant: document.getElementById('btnStopChant'),

        ledgerTitle: document.getElementById('ledgerTitle'),
        ledgerModeTabs: document.getElementById('ledgerModeTabs'),
        btnTabTimeline: document.getElementById('btnTabTimeline'),
        btnTabLiveStandings: document.getElementById('btnTabLiveStandings'),
        btnTabFormation: document.getElementById('btnTabFormation'),
        btnTabChant: document.getElementById('btnTabChant'),
        ledgerTimelinePane: document.getElementById('ledgerTimelinePane'),
        ledgerStandingsPane: document.getElementById('ledgerStandingsPane'),
        ledgerFormationPane: document.getElementById('ledgerFormationPane'),
        ledgerChantPane: document.getElementById('ledgerChantPane'),

        // Game HUD, Lobby, Mobile Nav & Quick Match
        btnGoLobby: document.getElementById('btnGoLobby'),
        btnMenuGoLobby: document.getElementById('btnMenuGoLobby'),
        btnOpenGameMenu: document.getElementById('btnOpenGameMenu'),
        gameMenuPopover: document.getElementById('gameMenuPopover'),
        btnToggleBracketManage: document.getElementById('btnToggleBracketManage'),
        bracketManagePopover: document.getElementById('bracketManagePopover'),
        btnToggleLeagueManage: document.getElementById('btnToggleLeagueManage'),
        leagueManagePopover: document.getElementById('leagueManagePopover'),
        btnPlayNextBracket: document.getElementById('btnPlayNextBracket'),

        lobbyView: document.getElementById('lobbyView'),
        lobbyContinueMode: document.getElementById('lobbyContinueMode'),
        lobbyContinueProgress: document.getElementById('lobbyContinueProgress'),
        lobbyContinueTitle: document.getElementById('lobbyContinueTitle'),
        lobbyContinueSub: document.getElementById('lobbyContinueSub'),
        btnLobbyContinue: document.getElementById('btnLobbyContinue'),
        btnLobbyQuickResume: document.getElementById('btnLobbyQuickResume'),
        btnLobbyQuickMatch: document.getElementById('btnLobbyQuickMatch'),
        btnLobbyNewTournament: document.getElementById('btnLobbyNewTournament'),
        btnLobbyLibrary: document.getElementById('btnLobbyLibrary'),

        mobileBottomNav: document.getElementById('mobileBottomNav'),
        btnMobLeague: document.getElementById('btnMobLeague'),
        mobLeagueLabel: document.getElementById('mobLeagueLabel'),
        btnMobBracket: document.getElementById('btnMobBracket'),
        btnMobStadium: document.getElementById('btnMobStadium'),
        btnMobStats: document.getElementById('btnMobStats'),

        quickMatchModal: document.getElementById('quickMatchModal'),
        btnCloseQuickMatch: document.getElementById('btnCloseQuickMatch'),
        btnCancelQuickMatch: document.getElementById('btnCancelQuickMatch'),
        btnStartQuickMatch: document.getElementById('btnStartQuickMatch'),
        qmModeSelector: document.getElementById('qmModeSelector'),
        qmPenaltiesOpt: document.getElementById('qmPenaltiesOpt'),
        qmMatchOpt: document.getElementById('qmMatchOpt'),
        qmKicksSelector: document.getElementById('qmKicksSelector'),
        qmHalfSelector: document.getElementById('qmHalfSelector'),
        btnQmPickA: document.getElementById('btnQmPickA'),
        btnQmPickB: document.getElementById('btnQmPickB'),
        qmBarA: document.getElementById('qmBarA'),
        qmBarB: document.getElementById('qmBarB'),
        qmBadgeA: document.getElementById('qmBadgeA'),
        qmBadgeB: document.getElementById('qmBadgeB'),
        qmNameA: document.getElementById('qmNameA'),
        qmNameB: document.getElementById('qmNameB'),
        btnQmRandomize: document.getElementById('btnQmRandomize'),
        liveStandingsBody: document.getElementById('liveStandingsBody'),
        historyCount: document.getElementById('historyCount'),
        ledgerHeadA: document.getElementById('ledgerHeadA'),
        ledgerHeadB: document.getElementById('ledgerHeadB'),
        ledgerBody: document.getElementById('ledgerBody'),

        // 3-Step Wizard Modal
        tournamentModal: document.getElementById('tournamentModal'),
        btnCloseTournamentModal: document.getElementById('btnCloseTournamentModal'),
        btnCancelTournamentModal: document.getElementById('btnCancelTournamentModal'),
        tournamentForm: document.getElementById('tournamentForm'),
        wizardSteps: document.getElementById('wizardSteps'),
        wizardStep1: document.getElementById('wizardStep1'),
        wizardStep2: document.getElementById('wizardStep2'),
        wizardStep3: document.getElementById('wizardStep3'),
        modeCardsGrid: document.getElementById('modeCardsGrid'),
        customModeSection: document.getElementById('customModeSection'),
        inputTournamentName: document.getElementById('inputTournamentName'),
        wizardThemeSelector: document.getElementById('wizardThemeSelector'),
        wizardSkinSelect: document.getElementById('wizardSkinSelect'),
        templateBrowserTabs: document.getElementById('templateBrowserTabs'),
        templateCardsGrid: document.getElementById('templateCardsGrid'),
        templateRegBanner: document.getElementById('templateRegBanner'),
        btnToggleQuotaBuilder: document.getElementById('btnToggleQuotaBuilder'),
        quotaBuilderBox: document.getElementById('quotaBuilderBox'),
        quotaBuilderTitle: document.getElementById('quotaBuilderTitle'),
        quotaBuilderTotal: document.getElementById('quotaBuilderTotal'),
        selectAddQuotaLeague: document.getElementById('selectAddQuotaLeague'),
        btnAddQuotaLeague: document.getElementById('btnAddQuotaLeague'),
        btnApplyQuotas: document.getElementById('btnApplyQuotas'),
        quotaRowsList: document.getElementById('quotaRowsList'),
        btnClearAllDraft: document.getElementById('btnClearAllDraft'),
        btnAutoFillDraft: document.getElementById('btnAutoFillDraft'),
        rosterStatusHint: document.getElementById('rosterStatusHint'),
        pickerLeagueFilter: document.getElementById('pickerLeagueFilter'),
        playModeSelector: document.getElementById('playModeSelector'),
        halfDurationBox: document.getElementById('halfDurationBox'),
        inputHalfMinutes: document.getElementById('inputHalfMinutes'),
        halfScaleHint: document.getElementById('halfScaleHint'),
        btnDraftSizeMinus: document.getElementById('btnDraftSizeMinus'),
        inputSizeNumber: document.getElementById('inputSizeNumber'),
        btnDraftSizePlus: document.getElementById('btnDraftSizePlus'),
        sizeQuickChips: document.getElementById('sizeQuickChips'),
        sizeStructureNote: document.getElementById('sizeStructureNote'),
        groupConfigBox: document.getElementById('groupConfigBox'),
        btnGroupMinus: document.getElementById('btnGroupMinus'),
        groupCountVal: document.getElementById('groupCountVal'),
        btnGroupPlus: document.getElementById('btnGroupPlus'),
        qualifyPerGroupSelector: document.getElementById('qualifyPerGroupSelector'),
        bestExtraLabel: document.getElementById('bestExtraLabel'),
        btnExtraMinus: document.getElementById('btnExtraMinus'),
        bestExtraVal: document.getElementById('bestExtraVal'),
        btnExtraPlus: document.getElementById('btnExtraPlus'),
        twoLegRow: document.getElementById('twoLegRow'),
        inputTwoLeg: document.getElementById('inputTwoLeg'),
        homeAwayLeagueRow: document.getElementById('homeAwayLeagueRow'),
        inputHomeAwayLeague: document.getElementById('inputHomeAwayLeague'),
        extraTimeRow: document.getElementById('extraTimeRow'),
        inputExtraTime: document.getElementById('inputExtraTime'),
        thirdPlaceRow: document.getElementById('thirdPlaceRow'),
        inputThirdPlace: document.getElementById('inputThirdPlace'),
        kicksSelector: document.getElementById('kicksSelector'),
        btnPresetUCL: document.getElementById('btnPresetUCL'),
        btnPresetLiga1: document.getElementById('btnPresetLiga1'),
        btnPresetTimnas: document.getElementById('btnPresetTimnas'),
        btnShuffleDraft: document.getElementById('btnShuffleDraft'),
        startEmptyOption: document.getElementById('startEmptyOption'),
        inputStartEmpty: document.getElementById('inputStartEmpty'),
        rosterEditorGrid: document.getElementById('rosterEditorGrid'),
        btnWizardPrev: document.getElementById('btnWizardPrev'),
        btnWizardNext: document.getElementById('btnWizardNext'),
        btnWizardSubmit: document.getElementById('btnWizardSubmit'),

        // Match Team Settings Modal
        teamSettingsModal: document.getElementById('teamSettingsModal'),
        btnCloseTeamModal: document.getElementById('btnCloseTeamModal'),
        btnCancelTeamModal: document.getElementById('btnCancelTeamModal'),
        teamSettingsForm: document.getElementById('teamSettingsForm'),
        inputNameA: document.getElementById('inputNameA'),
        inputAbbrA: document.getElementById('inputAbbrA'),
        inputColorA: document.getElementById('inputColorA'),
        inputNameB: document.getElementById('inputNameB'),
        inputAbbrB: document.getElementById('inputAbbrB'),
        inputColorB: document.getElementById('inputColorB'),

        // Confirm Modal
        confirmModal: document.getElementById('confirmModal'),
        confirmTitle: document.getElementById('confirmTitle'),
        confirmBody: document.getElementById('confirmBody'),
        btnCloseConfirmX: document.getElementById('btnCloseConfirmX'),
        btnCancelConfirm: document.getElementById('btnCancelConfirm'),
        btnAcceptConfirm: document.getElementById('btnAcceptConfirm'),

        // Team Picker Modal
        teamPickerModal: document.getElementById('teamPickerModal'),
        teamPickerSlotLabel: document.getElementById('teamPickerSlotLabel'),
        btnClosePickerModal: document.getElementById('btnClosePickerModal'),
        btnCancelPicker: document.getElementById('btnCancelPicker'),
        btnClearSlot: document.getElementById('btnClearSlot'),
        pickerTabs: document.getElementById('pickerTabs'),
        pickerBrowseSection: document.getElementById('pickerBrowseSection'),
        pickerSearchInput: document.getElementById('pickerSearchInput'),
        btnPickerSearch: document.getElementById('btnPickerSearch'),
        pickerOnlineLeagues: document.getElementById('pickerOnlineLeagues'),
        pickerStatus: document.getElementById('pickerStatus'),
        pickerGrid: document.getElementById('pickerGrid'),
        pickerCustomForm: document.getElementById('pickerCustomForm'),
        customTeamName: document.getElementById('customTeamName'),
        customTeamAbbr: document.getElementById('customTeamAbbr'),
        customTeamColor: document.getElementById('customTeamColor'),
        customTeamBadge: document.getElementById('customTeamBadge'),

        // Edit Active Tournament Rules Modal
        editRulesModal: document.getElementById('editRulesModal'),
        btnCloseEditRules: document.getElementById('btnCloseEditRules'),
        btnCancelEditRules: document.getElementById('btnCancelEditRules'),
        editRulesForm: document.getElementById('editRulesForm'),
        editTournamentName: document.getElementById('editTournamentName'),
        editPlayModeBox: document.getElementById('editPlayModeBox'),
        editPlayModeSelector: document.getElementById('editPlayModeSelector'),
        editHalfMinutesBox: document.getElementById('editHalfMinutesBox'),
        editHalfMinutes: document.getElementById('editHalfMinutes'),
        editHalfHint: document.getElementById('editHalfHint'),
        editExtraTimeRow: document.getElementById('editExtraTimeRow'),
        editExtraTime: document.getElementById('editExtraTime'),
        editKicksSelector: document.getElementById('editKicksSelector'),

        // Quick Score Modal
        quickScoreModal: document.getElementById('quickScoreModal'),
        quickScoreSub: document.getElementById('quickScoreSub'),
        qsTeamA: document.getElementById('qsTeamA'),
        qsTeamB: document.getElementById('qsTeamB'),
        qsInputA: document.getElementById('qsInputA'),
        qsInputB: document.getElementById('qsInputB'),
        quickScoreForm: document.getElementById('quickScoreForm'),
        btnCloseQuickScore: document.getElementById('btnCloseQuickScore'),
        btnCancelQuickScore: document.getElementById('btnCancelQuickScore'),

        // Top Scorers Modal
        topScorersModal: document.getElementById('topScorersModal'),
        topScorersBody: document.getElementById('topScorersBody'),
        btnCloseTopScorers: document.getElementById('btnCloseTopScorers'),
        btnCloseTopScorersFoot: document.getElementById('btnCloseTopScorersFoot'),

        // Stats View
        statsView: document.getElementById('statsView'),
        statsTournamentName: document.getElementById('statsTournamentName'),
        statsModePill: document.getElementById('statsModePill'),
        statsKpiGrid: document.getElementById('statsKpiGrid'),
        statsTabs: document.getElementById('statsTabs'),
        statsTableBody: document.getElementById('statsTableBody'),

        // Inline Formation Pane Controls
        btnFormTeamA: document.getElementById('btnFormTeamA'),
        btnFormTeamB: document.getElementById('btnFormTeamB'),
        selectFormationShape: document.getElementById('selectFormationShape'),
        btnResetFormation: document.getElementById('btnResetFormation'),
        tacticalPitchRows: document.getElementById('tacticalPitchRows'),
        formationBenchList: document.getElementById('formationBenchList'),
        formationSelectionHint: document.getElementById('formationSelectionHint'),
        formationAddPlayerForm: document.getElementById('formationAddPlayerForm'),
        inputCustomPlayerName: document.getElementById('inputCustomPlayerName'),
        selectCustomPlayerPos: document.getElementById('selectCustomPlayerPos'),

        // Library Modal
        libraryModal: document.getElementById('libraryModal'),
        libraryList: document.getElementById('libraryList'),
        btnExportJSON: document.getElementById('btnExportJSON'),
        btnDownloadTemplate: document.getElementById('btnDownloadTemplate'),
        inputImportJSON: document.getElementById('inputImportJSON'),
        btnCloseLibrary: document.getElementById('btnCloseLibrary'),
        btnCloseLibraryFoot: document.getElementById('btnCloseLibraryFoot'),

        // Club Profile Modal
        clubProfileModal: document.getElementById('clubProfileModal'),
        clubProfileColorBar: document.getElementById('clubProfileColorBar'),
        clubProfileBadge: document.getElementById('clubProfileBadge'),
        clubProfileName: document.getElementById('clubProfileName'),
        clubProfileSub: document.getElementById('clubProfileSub'),
        clubProfileKpis: document.getElementById('clubProfileKpis'),
        clubProfileTabs: document.getElementById('clubProfileTabs'),
        clubProfileBody: document.getElementById('clubProfileBody'),
        btnCloseClubProfile: document.getElementById('btnCloseClubProfile'),
        btnCloseClubProfileFoot: document.getElementById('btnCloseClubProfileFoot'),
    };

    /* ==========================================================================
       CORE HELPERS
       ========================================================================== */
    function getActiveMatch() {
        const m = BE.getMatchByRef(tournament, tournament.activeMatchRef);
        if (m && !m.isByeMatch && !m.isSolo && m.teamA && m.teamB) return m;
        // Fallback search
        if (tournament.mode === 'league' && tournament.league && tournament.league.fixtures.length) {
            tournament.activeMatchRef = { scope: 'league', matchId: tournament.league.fixtures[0].id };
            return tournament.league.fixtures[0];
        }
        if (tournament.mode === 'group_knockout' && tournament.groups.length) {
            const g = tournament.groups[0];
            if (g.fixtures.length) {
                tournament.activeMatchRef = { scope: 'group', groupId: g.id, matchId: g.fixtures[0].id };
                return g.fixtures[0];
            }
        }
        const ids = Object.keys(tournament.matches || {});
        for (const id of ids) {
            const c = tournament.matches[id];
            if (!c.isByeMatch && !c.isSolo && c.teamA && c.teamB) {
                tournament.activeMatchRef = { scope: 'knockout', matchId: id };
                return c;
            }
        }
        return null;
    }

    /**
     * Returns whether the active match is currently in Penalty Shootout mode
     * (either tournament playMode === 'penalties' OR match transitioned to phase 'PEN').
     */
    function isPenaltyPhaseActive(match) {
        if (!match) return true;
        if (match.scope === 'knockout' && tournament.playMode === 'penalties') return true;
        return Boolean(match.clock && match.clock.phase === 'PEN');
    }

    function openModal(m) { m.classList.add('open'); }
    function closeModal(m) { m.classList.remove('open'); }

    function askConfirm(title, body, onAccept) {
        el.confirmTitle.textContent = title;
        el.confirmBody.textContent = body;
        ui.confirmCallback = onAccept;
        openModal(el.confirmModal);
    }

    function stopClock() {
        ui.clockRunning = false;
        if (ui.clockInterval) {
            clearInterval(ui.clockInterval);
            ui.clockInterval = null;
        }
    }

    function setCleanBroadcast(enabled) {
        ui.cleanBroadcast = Boolean(enabled && ui.view === 'stadium');
        document.body.classList.toggle('clean-broadcast', ui.cleanBroadcast);
    }

    function closeAllPopovers() {
        [el.gameMenuPopover, el.bracketManagePopover, el.leagueManagePopover].forEach((pop) => {
            if (pop) pop.classList.add('hidden');
        });
        [el.btnOpenGameMenu, el.btnToggleBracketManage, el.btnToggleLeagueManage].forEach((btn) => {
            if (btn) btn.setAttribute('aria-expanded', 'false');
        });
    }

    function setView(viewName) {
        closeAllPopovers();
        if (viewName !== 'stadium') {
            stopClock();
            setCleanBroadcast(false);
        }
        ui.view = viewName;
        if (viewName === 'stadium') {
            ui.swapMode = false;
            ui.swapFirstSlot = null;
        }
        renderAll();
    }

    function getActiveSkin(trn) {
        if (!trn) return 'ucl';
        return trn.broadcastSkin || (trn.theme === 'liga1' ? 'original' : 'ucl');
    }

    function setBroadcastSkin(skin) {
        const valid = ['ucl', 'uel', 'uecl', 'wc26', 'aff', 'asian_cup', 'afc', 'epl', 'bri', 'original'].includes(skin) ? skin : 'ucl';
        tournament.broadcastSkin = valid;
        tournament.theme = (valid === 'original' || valid === 'bri') ? 'liga1' : 'ucl';
        BE.saveTournament(tournament);
        renderAll();
    }

    function setTheme(theme) {
        setBroadcastSkin(theme === 'liga1' ? 'original' : 'ucl');
    }

    function openMatchRefInStadium(ref) {
        const m = BE.getMatchByRef(tournament, ref);
        if (!m || m.isByeMatch || m.isSolo || !m.teamA || !m.teamB) return;
        stopClock();
        tournament.activeMatchRef = ref;
        ui.victoryDismissed = Boolean(m.completed);
        BE.saveTournament(tournament);
        setView('stadium');
    }

    function getBackViewForMatch(match) {
        if (!match) return tournament.mode === 'knockout' ? 'bracket' : 'league';
        return match.scope === 'knockout' ? 'bracket' : 'league';
    }

    /* ==========================================================================
       HEADER & VIEW SWITCHING
       ========================================================================== */
    function renderHeader() {
        const isUCL = tournament.theme === 'ucl';
        const skin = getActiveSkin(tournament);
        el.topTournamentTitle.textContent = tournament.name;
        el.topFeedLabel.textContent = `STADIUM FEED // ${skin.toUpperCase()}`;

        if (el.selectBroadcastSkin) el.selectBroadcastSkin.value = skin;
        if (el.scorePosLabel) {
            el.scorePosLabel.textContent = ui.scoreboardPos === 'topleft' ? 'KIRI ATAS' : 'BAWAH';
        }
        el.btnThemeUCL.className = 'seg-btn' + (isUCL ? ' active-ucl' : '');
        el.btnThemeLiga1.className = 'seg-btn' + (!isUCL ? ' active-liga1' : '');

        const showLeagueTab = tournament.mode === 'league' || tournament.mode === 'group_knockout';
        const showBracketTab = tournament.mode === 'knockout' || tournament.mode === 'group_knockout';

        el.btnViewLeague.classList.toggle('hidden', !showLeagueTab);
        el.btnViewLeague.textContent = tournament.mode === 'league' ? 'KLASEMEN' : 'FASE GRUP';
        el.btnViewBracket.classList.toggle('hidden', !showBracketTab);

        // Guard invalid view (lobby is always valid)
        if (ui.view === 'league' && !showLeagueTab) ui.view = 'bracket';
        if (ui.view === 'bracket' && !showBracketTab) ui.view = 'league';

        const inLobby = ui.view === 'lobby';
        document.body.classList.toggle('in-lobby', inLobby);

        el.btnViewLeague.classList.toggle('active', ui.view === 'league');
        el.btnViewBracket.classList.toggle('active', ui.view === 'bracket');
        el.btnViewStadium.classList.toggle('active', ui.view === 'stadium');
        if (el.btnViewStats) el.btnViewStats.classList.toggle('active', ui.view === 'stats');

        // Mobile Bottom Nav sync
        if (el.mobileBottomNav) {
            el.mobileBottomNav.classList.toggle('hidden', inLobby);
            if (el.btnMobLeague) {
                el.btnMobLeague.classList.toggle('hidden', !showLeagueTab);
                el.btnMobLeague.classList.toggle('active', ui.view === 'league');
            }
            if (el.mobLeagueLabel) {
                el.mobLeagueLabel.textContent = tournament.mode === 'league' ? 'KLASEMEN' : 'GRUP';
            }
            if (el.btnMobBracket) {
                el.btnMobBracket.classList.toggle('hidden', !showBracketTab);
                el.btnMobBracket.classList.toggle('active', ui.view === 'bracket');
            }
            if (el.btnMobStadium) el.btnMobStadium.classList.toggle('active', ui.view === 'stadium');
            if (el.btnMobStats) el.btnMobStats.classList.toggle('active', ui.view === 'stats');
        }

        if (el.lobbyView) el.lobbyView.classList.toggle('hidden', !inLobby);
        el.leagueView.classList.toggle('hidden', ui.view !== 'league');
        el.bracketView.classList.toggle('hidden', ui.view !== 'bracket');
        el.stadiumView.classList.toggle('hidden', ui.view !== 'stadium');
        if (el.statsView) el.statsView.classList.toggle('hidden', ui.view !== 'stats');
        el.btnOpenTeamSettings.classList.toggle('hidden', ui.view !== 'stadium');
        el.btnCleanBroadcast.classList.toggle('hidden', ui.view !== 'stadium');
    }

    function renderLobby() {
        if (!el.lobbyView || !tournament) return;
        const modeMap = {
            knockout: tournament.playMode === 'penalties' ? 'ADU PENALTI' : 'KNOCKOUT',
            league: 'LIGA PENUH',
            group_knockout: 'GRUP + GUGUR',
        };
        if (el.lobbyContinueMode) el.lobbyContinueMode.textContent = modeMap[tournament.mode] || 'TURNAMEN';
        if (el.lobbyContinueTitle) el.lobbyContinueTitle.textContent = tournament.name || 'TURNAMEN AKTIF';

        // Count played / total matches
        let played = 0;
        let total = 0;
        Object.values(tournament.matches || {}).forEach((m) => {
            if (m && !m.isByeMatch && !m.isSolo) {
                total++;
                if (m.completed) played++;
            }
        });
        if (tournament.league && tournament.league.fixtures) {
            tournament.league.fixtures.forEach((f) => { total++; if (f.completed) played++; });
        }
        if (tournament.groups) {
            tournament.groups.forEach((g) => (g.fixtures || []).forEach((f) => { total++; if (f.completed) played++; }));
        }
        if (el.lobbyContinueProgress) el.lobbyContinueProgress.textContent = `${played} / ${total} LAGA`;

        const activeM = getActiveMatch();
        if (el.lobbyContinueSub) {
            if (activeM && activeM.teamA && activeM.teamB && !activeM.completed) {
                el.lobbyContinueSub.textContent = `Laga aktif: ${activeM.teamA.name} vs ${activeM.teamB.name}`;
            } else if (played > 0 && played >= total && total > 0) {
                el.lobbyContinueSub.textContent = 'Turnamen selesai — lihat hasil akhir atau mulai baru';
            } else {
                el.lobbyContinueSub.textContent = `${tournament.size || 8} tim siap bertanding`;
            }
        }
        if (el.btnLobbyQuickResume) {
            el.btnLobbyQuickResume.classList.toggle('hidden', !(activeM && activeM.teamA && activeM.teamB));
        }
    }

    /* ==========================================================================
       VIEW 0: LEAGUE STANDINGS & GROUP STAGE RENDERER
       ========================================================================== */
    function buildStandingsTableHTML(rows, qualSpots = 2, isFullLeague = false, extraQualifiedNames = null) {
        const bodyRows = rows.map((r, idx) => {
            const pos = idx + 1;
            let zoneClass = '';
            if (isFullLeague) {
                zoneClass = pos === 1 ? 'champ-zone' : '';
            } else if (pos <= qualSpots) {
                zoneClass = 'qual-zone';
            } else if (pos === qualSpots + 1 && extraQualifiedNames && extraQualifiedNames.has(r.team.name)) {
                zoneClass = 'extra-qual-zone';
            }
            const badge = r.team.badge
                ? `<img class="standings-badge" src="${r.team.badge}" alt="" onerror="this.style.display='none'">`
                : '';
            const gdStr = r.gd > 0 ? `+${r.gd}` : `${r.gd}`;
            const formPips = (r.form || []).length
                ? `<div class="form-pips">${r.form.map((f) => `<span class="form-pip ${f}">${f}</span>`).join('')}</div>`
                : `<span style="color:var(--ink-muted);">—</span>`;
            return `
                <tr class="${zoneClass}">
                    <td>${pos}</td>
                    <td>
                        <div class="standings-club-cell is-clickable-club" data-club-profile="${r.team.name.replace(/"/g, '&quot;')}" title="Klik untuk lihat statistik &amp; skuad ${r.team.name.replace(/"/g, '&quot;')}">
                            <span class="standings-color" style="background:${r.team.color};"></span>
                            ${badge}
                            <span class="standings-name">${r.team.name}</span>
                        </div>
                    </td>
                    <td>${r.played}</td>
                    <td>${r.won}</td>
                    <td>${r.drawn}</td>
                    <td>${r.lost}</td>
                    <td>${r.gf}</td>
                    <td>${r.ga}</td>
                    <td>${gdStr}</td>
                    <td class="standings-pts">${r.pts}</td>
                    ${isFullLeague ? `<td>${formPips}</td>` : ''}
                </tr>
            `;
        }).join('');

        return `
            <div class="table-scroll-wrap">
                <table class="standings-table">
                    <thead>
                        <tr>
                            <th style="width:30px;">#</th>
                            <th class="col-club">KLUB</th>
                            <th>M</th>
                            <th>W</th>
                            <th>D</th>
                            <th>L</th>
                            <th>GM</th>
                            <th>GK</th>
                            <th>SG</th>
                            <th>PTS</th>
                            ${isFullLeague ? '<th>FORM</th>' : ''}
                        </tr>
                    </thead>
                    <tbody>${bodyRows}</tbody>
                </table>
            </div>
        `;
    }

    function samplePoissonGoals(lambda, maxGoals = 5) {
        const L = Math.exp(-lambda);
        let k = 0;
        let p = 1;
        do {
            k++;
            p *= Math.random();
        } while (p > L && k <= maxGoals);
        return Math.min(maxGoals, k - 1);
    }

    function generateRealisticFootballScore() {
        // Realistic football distribution with slight home-field advantage (cap 5 goals)
        const sA = samplePoissonGoals(1.42, 5);
        const sB = samplePoissonGoals(1.12, 5);
        return { sA, sB };
    }

    function simulateMatchWithRealisticScore(m) {
        if (!m || m.completed) return false;
        const { sA, sB } = generateRealisticFootballScore();
        const goals = [];
        const linA = m.lineups && m.lineups.A ? m.lineups.A : null;
        const linB = m.lineups && m.lineups.B ? m.lineups.B : null;
        for (let i = 0; i < sA; i++) {
            const min = 1 + Math.floor(Math.random() * 90);
            const scorer = CDB ? CDB.pickRandomScorer(m.teamA, linA) : '';
            const assist = CDB ? CDB.pickRandomAssist(m.teamA, scorer, linA) : '';
            goals.push({ team: 'A', minute: min, addedMin: 0, phase: min <= 45 ? '1ST' : '2ND', scorer, assist });
        }
        for (let i = 0; i < sB; i++) {
            const min = 1 + Math.floor(Math.random() * 90);
            const scorer = CDB ? CDB.pickRandomScorer(m.teamB, linB) : '';
            const assist = CDB ? CDB.pickRandomAssist(m.teamB, scorer, linB) : '';
            goals.push({ team: 'B', minute: min, addedMin: 0, phase: min <= 45 ? '1ST' : '2ND', scorer, assist });
        }
        goals.sort((a, b) => a.minute - b.minute);

        m.clock.scoreA = sA;
        m.clock.scoreB = sB;
        m.clock.goals = goals;
        m.clock.phase = 'FT';
        m.clock.elapsedSec = ME.getPhaseRealDurationSec('2ND', m.clock.halfMinutes);
        m.completed = true;
        if (sA > sB) {
            m.winner = 'A';
            m.winReason = `Simulasi skor ${sA}-${sB}`;
        } else if (sB > sA) {
            m.winner = 'B';
            m.winReason = `Simulasi skor ${sB}-${sA}`;
        } else {
            m.winner = 'DRAW';
            m.winReason = `Simulasi imbang ${sA}-${sB}`;
        }
        return true;
    }

    function simulatePenaltyShootoutResult(m, regKicks = 5) {
        m.kicksA = [];
        m.kicksB = [];
        m.history = [];
        m.clock.phase = 'PEN';
        let guard = 0;
        while (guard++ < 30) {
            const turn = SE.getCurrentTurn(m);
            const scored = Math.random() < 0.76; // Realistic ~76% penalty conversion rate
            if (turn.team === 'A') m.kicksA.push(scored);
            else m.kicksB.push(scored);
            m.history.push({ team: turn.team, round: turn.kickerNumber, scored });
            const res = SE.evaluateOutcome(m.kicksA, m.kicksB, regKicks);
            if (res.winner) {
                const pA = SE.getScore(m.kicksA);
                const pB = SE.getScore(m.kicksB);
                m.winner = res.winner;
                m.completed = true;
                m.winReason = `Simulasi adu penalti (${pA}-${pB})`;
                return;
            }
        }
    }

    function simulateKnockoutMatch(m) {
        if (!m || m.completed || m.isByeMatch || m.isSolo || !m.teamA || !m.teamB) return false;
        const regKicks = tournament.regularKicks || 5;

        // Direct Penalty Shootout mode
        if (tournament.playMode === 'penalties') {
            simulatePenaltyShootoutResult(m, regKicks);
            BE.syncProgression(tournament, m.id);
            return true;
        }

        const linA = m.lineups && m.lineups.A ? m.lineups.A : null;
        const linB = m.lineups && m.lineups.B ? m.lineups.B : null;
        const makeGoals = (sA, sB, startMin = 1, endMin = 90, phaseFn = (min) => (min <= 45 ? '1ST' : '2ND')) => {
            const arr = [];
            for (let i = 0; i < sA; i++) {
                const min = startMin + Math.floor(Math.random() * (endMin - startMin + 1));
                const scorer = CDB ? CDB.pickRandomScorer(m.teamA, linA) : '';
                const assist = CDB ? CDB.pickRandomAssist(m.teamA, scorer, linA) : '';
                arr.push({ team: 'A', minute: min, addedMin: 0, phase: phaseFn(min), scorer, assist });
            }
            for (let i = 0; i < sB; i++) {
                const min = startMin + Math.floor(Math.random() * (endMin - startMin + 1));
                const scorer = CDB ? CDB.pickRandomScorer(m.teamB, linB) : '';
                const assist = CDB ? CDB.pickRandomAssist(m.teamB, scorer, linB) : '';
                arr.push({ team: 'B', minute: min, addedMin: 0, phase: phaseFn(min), scorer, assist });
            }
            return arr.sort((a, b) => a.minute - b.minute);
        };

        if (m.twoLeg) {
            // Simulate Leg 1 if not completed yet
            if (!m.leg1.completed) {
                const l1 = generateRealisticFootballScore();
                m.leg1 = {
                    scoreA: l1.sA,
                    scoreB: l1.sB,
                    goals: makeGoals(l1.sA, l1.sB),
                    completed: true,
                };
            }
            // Simulate Leg 2 (Team B at home -> slight advantage to B)
            const l2B = samplePoissonGoals(1.38, 5);
            const l2A = samplePoissonGoals(1.15, 5);
            const l2Goals = makeGoals(l2A, l2B);
            m.currentLeg = 2;
            m.clock.scoreA = l2A;
            m.clock.scoreB = l2B;
            m.clock.goals = l2Goals;
            m.leg2 = { scoreA: l2A, scoreB: l2B, goals: [...l2Goals], completed: true };

            let aggA = m.leg1.scoreA + m.clock.scoreA;
            let aggB = m.leg1.scoreB + m.clock.scoreB;

            if (aggA === aggB && tournament.allowExtraTime) {
                const etA = samplePoissonGoals(0.35, 2);
                const etB = samplePoissonGoals(0.35, 2);
                const etGoals = makeGoals(etA, etB, 91, 120, (min) => (min <= 105 ? 'ET1' : 'ET2'));
                m.clock.scoreA += etA;
                m.clock.scoreB += etB;
                m.clock.goals.push(...etGoals);
                m.leg2.scoreA = m.clock.scoreA;
                m.leg2.scoreB = m.clock.scoreB;
                m.leg2.goals = [...m.clock.goals];
                aggA = m.leg1.scoreA + m.clock.scoreA;
                aggB = m.leg1.scoreB + m.clock.scoreB;
            }

            if (aggA !== aggB) {
                m.clock.phase = 'FT';
                m.completed = true;
                m.winner = aggA > aggB ? 'A' : 'B';
                m.winReason = `Simulasi agregat ${aggA}-${aggB} (L1: ${m.leg1.scoreA}-${m.leg1.scoreB}, L2: ${m.leg2.scoreA}-${m.leg2.scoreB})`;
            } else {
                simulatePenaltyShootoutResult(m, regKicks);
            }
            BE.syncProgression(tournament, m.id);
            return true;
        }

        // Single-Leg Knockout
        const { sA, sB } = generateRealisticFootballScore();
        m.clock.scoreA = sA;
        m.clock.scoreB = sB;
        m.clock.goals = makeGoals(sA, sB);

        if (m.clock.scoreA === m.clock.scoreB && tournament.allowExtraTime) {
            const etA = samplePoissonGoals(0.35, 2);
            const etB = samplePoissonGoals(0.35, 2);
            const etGoals = makeGoals(etA, etB, 91, 120, (min) => (min <= 105 ? 'ET1' : 'ET2'));
            m.clock.scoreA += etA;
            m.clock.scoreB += etB;
            m.clock.goals.push(...etGoals);
        }

        if (m.clock.scoreA !== m.clock.scoreB) {
            m.clock.phase = 'FT';
            m.completed = true;
            m.winner = m.clock.scoreA > m.clock.scoreB ? 'A' : 'B';
            const hadET = m.clock.goals.some((g) => g.phase === 'ET1' || g.phase === 'ET2');
            m.winReason = hadET
                ? `Simulasi ${m.clock.scoreA}-${m.clock.scoreB} (AET)`
                : `Simulasi skor ${m.clock.scoreA}-${m.clock.scoreB}`;
        } else {
            simulatePenaltyShootoutResult(m, regKicks);
        }
        BE.syncProgression(tournament, m.id);
        return true;
    }

    function buildFixtureRow(m) {
        const row = document.createElement('div');
        const isLive = !m.completed && m.clock && m.clock.phase !== 'PRE';
        row.className = 'fixture-row' + (m.completed ? ' is-done' : '') + (isLive ? ' is-live' : '');

        const scoreText = (m.completed || isLive)
            ? `${m.clock.scoreA} - ${m.clock.scoreB}`
            : 'VS';
        const ctaText = m.completed ? 'FT / LIHAT' : (isLive ? 'LIVE' : 'MAIN');

        const badgeA = m.teamA.badge
            ? `<img class="fixture-badge" src="${m.teamA.badge}" alt="" loading="lazy" onerror="this.style.display='none'">`
            : '';
        const badgeB = m.teamB.badge
            ? `<img class="fixture-badge" src="${m.teamB.badge}" alt="" loading="lazy" onerror="this.style.display='none'">`
            : '';
        const skipBtnHtml = !m.completed
            ? `<button type="button" class="fixture-skip-btn" title="Skip &amp; generate skor sepak bola otomatis">SKIP</button>`
            : '';

        row.innerHTML = `
            <div class="fixture-team" title="${m.teamA.name}">
                <span class="standings-color" style="background:${m.teamA.color}; height:16px;"></span>
                ${badgeA}
                <span class="fixture-team-name">${m.teamA.abbr}</span>
            </div>
            <div class="fixture-score-pill">${scoreText}</div>
            <div class="fixture-team away" title="${m.teamB.name}">
                <span class="fixture-team-name">${m.teamB.abbr}</span>
                ${badgeB}
                <span class="standings-color" style="background:${m.teamB.color}; height:16px;"></span>
            </div>
            <div class="fixture-actions-cell">
                ${skipBtnHtml}
                <button type="button" class="fixture-quick-btn" title="Input skor akhir cepat">SKOR</button>
                <span class="fixture-cta">${ctaText}</span>
            </div>
        `;

        const skipBtn = row.querySelector('.fixture-skip-btn');
        if (skipBtn) {
            skipBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (simulateMatchWithRealisticScore(m)) {
                    BE.saveTournament(tournament);
                    renderLeagueOrGroups();
                }
            });
        }

        const quickBtn = row.querySelector('.fixture-quick-btn');
        quickBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openQuickScoreModal(m);
        });

        row.addEventListener('click', () => {
            openMatchRefInStadium({
                scope: m.scope,
                groupId: m.groupId || null,
                matchId: m.id,
            });
        });
        return row;
    }

    function renderLeagueOrGroups() {
        const isUCL = tournament.theme === 'ucl';
        el.leagueTournamentName.textContent = tournament.name;
        el.leagueModePill.textContent = tournament.mode === 'league' ? 'LEAGUE TABLE' : `GROUP STAGE (${tournament.groupCount} GRUP)`;
        el.leagueModePill.className = 'meta-pill ' + (isUCL ? 'accent-ucl' : 'accent-liga1');
        el.leagueFormatPill.textContent = `${tournament.size} TEAMS • ${tournament.homeAwayLeague ? 'HOME & AWAY' : '1 PUTARAN'}`;
        el.leagueDurationPill.textContent = `${tournament.halfMinutes} MIN / BABAK`;

        // Champion banner (League mode)
        const champ = tournament.mode === 'league' ? BE.getChampion(tournament) : null;
        if (champ) {
            const runner = BE.getRunnerUp(tournament);
            el.leagueChampColor.style.backgroundColor = champ.color;
            el.leagueChampName.textContent = `${champ.name} (${champ.abbr})`;
            el.leagueChampSub.textContent = `RUNNER-UP: ${runner ? runner.name.toUpperCase() : '—'}`;
            el.leagueChampionStrip.classList.add('visible');
        } else {
            el.leagueChampionStrip.classList.remove('visible');
        }

        // Advance to Knockout button (Group+Knockout mode)
        el.btnAdvanceGroups.classList.toggle('hidden', tournament.mode !== 'group_knockout');
        if (tournament.mode === 'group_knockout') {
            const allDone = tournament.groups.every((g) => LE.areAllFixturesComplete(g.fixtures));
            el.btnAdvanceGroups.textContent = tournament.groupsAdvanced
                ? 'PERBARUI BAGAN GUGUR'
                : (allDone ? 'LOLOSKAN KE FASE GUGUR' : 'SEED KE BRACKET SEKARANG');
        }

        el.leagueBody.innerHTML = '';

        if (tournament.mode === 'league' && tournament.league) {
            const split = document.createElement('div');
            split.className = 'league-split';

            // Left: Full Standings
            const tableBlock = document.createElement('div');
            tableBlock.className = 'panel-block';
            const rows = LE.computeStandings(tournament.league.teams, tournament.league.fixtures);
            const doneCount = tournament.league.fixtures.filter((f) => f.completed).length;
            tableBlock.innerHTML = `
                <div class="panel-block-head">
                    <span class="panel-block-title">KLASEMEN SEMENTARA</span>
                    <span class="panel-block-sub">${doneCount}/${tournament.league.fixtures.length} MATCH SELESAI</span>
                </div>
                ${buildStandingsTableHTML(rows, 1, true)}
            `;
            split.appendChild(tableBlock);

            // Right: Matchday Fixtures (Paginated by Matchday for instant <2ms rendering even at 20 teams / 380 matches!)
            const allFixtures = tournament.league.fixtures;
            const maxMd = allFixtures.reduce((acc, f) => Math.max(acc, f.matchday), 1);
            if (!ui.selectedLeagueMd || ui.selectedLeagueMd > maxMd) {
                const nextUnplayed = allFixtures.find((f) => !f.completed);
                ui.selectedLeagueMd = nextUnplayed ? nextUnplayed.matchday : 1;
            }

            const fixBlock = document.createElement('div');
            fixBlock.className = 'panel-block';

            const headDiv = document.createElement('div');
            headDiv.className = 'panel-block-head';
            headDiv.innerHTML = `<span class="panel-block-title">JADWAL PERTANDINGAN</span><span class="panel-block-sub">KLIK MATCH UNTUK MAIN</span>`;
            fixBlock.appendChild(headDiv);

            const mdBar = document.createElement('div');
            mdBar.className = 'matchday-bar';

            const prevBtn = document.createElement('button');
            prevBtn.type = 'button';
            prevBtn.className = 'tool-btn';
            prevBtn.style.height = '28px';
            prevBtn.textContent = '< PREV';
            prevBtn.disabled = ui.selectedLeagueMd <= 1;
            prevBtn.addEventListener('click', () => { ui.selectedLeagueMd = Math.max(1, ui.selectedLeagueMd - 1); renderLeagueOrGroups(); });

            const mdSelect = document.createElement('select');
            mdSelect.className = 'md-select';
            for (let md = 1; md <= maxMd; md++) {
                const opt = document.createElement('option');
                opt.value = md;
                opt.textContent = `PEKAN ${md} / ${maxMd}`;
                if (md === ui.selectedLeagueMd) opt.selected = true;
                mdSelect.appendChild(opt);
            }
            mdSelect.addEventListener('change', () => { ui.selectedLeagueMd = Number(mdSelect.value); renderLeagueOrGroups(); });

            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'tool-btn';
            nextBtn.style.height = '28px';
            nextBtn.textContent = 'NEXT >';
            nextBtn.disabled = ui.selectedLeagueMd >= maxMd;
            nextBtn.addEventListener('click', () => { ui.selectedLeagueMd = Math.min(maxMd, ui.selectedLeagueMd + 1); renderLeagueOrGroups(); });

            const mdFixtures = allFixtures.filter((m) => m.matchday === ui.selectedLeagueMd);
            const skipMdBtn = document.createElement('button');
            skipMdBtn.type = 'button';
            skipMdBtn.className = 'tool-btn skip-md-btn';
            skipMdBtn.style.height = '28px';
            skipMdBtn.textContent = 'SKIP MD';
            skipMdBtn.title = `Simulasi otomatis semua laga belum main di Pekan ${ui.selectedLeagueMd}`;
            skipMdBtn.disabled = !mdFixtures.some((m) => !m.completed);
            skipMdBtn.addEventListener('click', () => {
                let changed = false;
                mdFixtures.forEach((m) => { if (simulateMatchWithRealisticScore(m)) changed = true; });
                if (changed) { BE.saveTournament(tournament); renderLeagueOrGroups(); }
            });

            mdBar.appendChild(prevBtn);
            mdBar.appendChild(mdSelect);
            mdBar.appendChild(nextBtn);
            mdBar.appendChild(skipMdBtn);
            fixBlock.appendChild(mdBar);

            const fixWrap = document.createElement('div');
            fixWrap.className = 'fixtures-wrap';
            mdFixtures.forEach((m) => fixWrap.appendChild(buildFixtureRow(m)));
            fixBlock.appendChild(fixWrap);
            split.appendChild(fixBlock);
            el.leagueBody.appendChild(split);
            return;
        }

        // Single-table Swiss League Phase (UCL / UEL / UECL: 36 teams, 6 or 8 matches/team)
        if (tournament.groups && tournament.groups.length === 1) {
            const g = tournament.groups[0];
            const qPer = tournament.qualifyPerGroup || 16;
            const mpt = tournament.matchesPerTeam || 8;
            el.leagueModePill.textContent = `LEAGUE PHASE • ${mpt} LAGA/TIM • TOP ${qPer} LOLOS`;

            const split = document.createElement('div');
            split.className = 'league-split';

            const tableBlock = document.createElement('div');
            tableBlock.className = 'panel-block';
            const rows = LE.computeStandings(g.teams, g.fixtures, { tieBreaker: tournament.tieBreaker || 'gd' });
            const doneCount = g.fixtures.filter((f) => f.completed).length;
            tableBlock.innerHTML = `
                <div class="panel-block-head">
                    <span class="panel-block-title">${g.name}</span>
                    <span class="panel-block-sub">TOP ${qPer} KE 16 BESAR • ${doneCount}/${g.fixtures.length} MATCH</span>
                </div>
                ${buildStandingsTableHTML(rows, qPer, false)}
            `;
            split.appendChild(tableBlock);

            const allFixtures = g.fixtures;
            const maxMd = allFixtures.reduce((acc, f) => Math.max(acc, f.matchday), 1);
            if (!ui.selectedGroupMds[g.id] || ui.selectedGroupMds[g.id] > maxMd) {
                const nextUnplayed = allFixtures.find((f) => !f.completed);
                ui.selectedGroupMds[g.id] = nextUnplayed ? nextUnplayed.matchday : 1;
            }
            const curMd = ui.selectedGroupMds[g.id];

            const fixBlock = document.createElement('div');
            fixBlock.className = 'panel-block';
            const headDiv = document.createElement('div');
            headDiv.className = 'panel-block-head';
            headDiv.innerHTML = `<span class="panel-block-title">JADWAL LEAGUE PHASE</span><span class="panel-block-sub">MATCHDAY ${curMd} / ${maxMd}</span>`;
            fixBlock.appendChild(headDiv);

            const mdBar = document.createElement('div');
            mdBar.className = 'matchday-bar';
            const prevBtn = document.createElement('button');
            prevBtn.type = 'button';
            prevBtn.className = 'tool-btn';
            prevBtn.style.height = '28px';
            prevBtn.textContent = '< PREV';
            prevBtn.disabled = curMd <= 1;
            prevBtn.addEventListener('click', () => { ui.selectedGroupMds[g.id] = Math.max(1, curMd - 1); renderLeagueOrGroups(); });

            const mdSelect = document.createElement('select');
            mdSelect.className = 'md-select';
            for (let md = 1; md <= maxMd; md++) {
                const opt = document.createElement('option');
                opt.value = md;
                opt.textContent = `MATCHDAY ${md} / ${maxMd}`;
                if (md === curMd) opt.selected = true;
                mdSelect.appendChild(opt);
            }
            mdSelect.addEventListener('change', () => { ui.selectedGroupMds[g.id] = Number(mdSelect.value); renderLeagueOrGroups(); });

            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'tool-btn';
            nextBtn.style.height = '28px';
            nextBtn.textContent = 'NEXT >';
            nextBtn.disabled = curMd >= maxMd;
            nextBtn.addEventListener('click', () => { ui.selectedGroupMds[g.id] = Math.min(maxMd, curMd + 1); renderLeagueOrGroups(); });

            const lpMdFixtures = allFixtures.filter((m) => m.matchday === curMd);
            const skipLpMdBtn = document.createElement('button');
            skipLpMdBtn.type = 'button';
            skipLpMdBtn.className = 'tool-btn skip-md-btn';
            skipLpMdBtn.style.height = '28px';
            skipLpMdBtn.textContent = 'SKIP MD';
            skipLpMdBtn.title = `Simulasi otomatis semua laga belum main di Matchday ${curMd}`;
            skipLpMdBtn.disabled = !lpMdFixtures.some((m) => !m.completed);
            skipLpMdBtn.addEventListener('click', () => {
                let changed = false;
                lpMdFixtures.forEach((m) => { if (simulateMatchWithRealisticScore(m)) changed = true; });
                if (changed) { BE.saveTournament(tournament); renderLeagueOrGroups(); }
            });

            mdBar.appendChild(prevBtn);
            mdBar.appendChild(mdSelect);
            mdBar.appendChild(nextBtn);
            mdBar.appendChild(skipLpMdBtn);
            fixBlock.appendChild(mdBar);

            const fixWrap = document.createElement('div');
            fixWrap.className = 'fixtures-wrap';
            lpMdFixtures.forEach((m) => fixWrap.appendChild(buildFixtureRow(m)));
            fixBlock.appendChild(fixWrap);
            split.appendChild(fixBlock);
            el.leagueBody.appendChild(split);
            return;
        }

        // Group Stage Grid (or Regional League Stage like ACLE West & East) + Optional Best Extra Table
        const qPer = tournament.qualifyPerGroup || 2;
        const bestExtra = tournament.bestExtraCount || 0;
        const extraTable = bestExtra > 0 ? LE.computeBestExtraTable(tournament.groups, qPer) : [];
        const extraQualNames = new Set(extraTable.slice(0, bestExtra).map((r) => r.team.name));

        const qualDesc = tournament.matchesPerTeam > 0
            ? `TOP ${qPer} / WILAYAH LOLOS (${tournament.matchesPerTeam} LAGA/TIM)`
            : (qPer === 1
                ? (bestExtra > 0 ? `POS 1 + ${bestExtra} RUNNER-UP TERBAIK` : 'POS 1 LOLOS')
                : (bestExtra > 0 ? `TOP ${qPer} + ${bestExtra} PERINGKAT 3 TERBAIK` : `TOP ${qPer} LOLOS`));
        el.leagueModePill.textContent = `${tournament.groupCount} ${tournament.matchesPerTeam > 0 ? 'WILAYAH' : 'GRUP'} • ${qualDesc}`;

        const split = document.createElement('div');
        split.className = 'league-split group-stage-split';

        // Left: Clean Standings-Only Group Cards (2 columns)
        const leftCol = document.createElement('div');
        leftCol.className = 'groups-grid';

        tournament.groups.forEach((g) => {
            const block = document.createElement('div');
            block.className = 'panel-block';
            const rows = LE.computeStandings(g.teams, g.fixtures, { tieBreaker: tournament.tieBreaker || 'h2h' });
            const done = g.fixtures.filter((f) => f.completed).length;
            block.innerHTML = `
                <div class="panel-block-head">
                    <span class="panel-block-title">${g.name}</span>
                    <span class="panel-block-sub">${qPer === 1 ? 'POS 1 LOLOS' : `TOP ${qPer} LOLOS`} • ${done}/${g.fixtures.length}</span>
                </div>
                ${buildStandingsTableHTML(rows, qPer, false, extraQualNames)}
            `;
            leftCol.appendChild(block);
        });
        split.appendChild(leftCol);

        // Right: Collective Matchday Fixtures Panel (grouped by Group A, Group B, ...)
        const globalMaxMd = tournament.groups.reduce((acc, g) => {
            const m = g.fixtures.reduce((a, f) => Math.max(a, f.matchday), 1);
            return Math.max(acc, m);
        }, 1);

        if (!ui.selectedGroupMds._global || ui.selectedGroupMds._global > globalMaxMd) {
            let firstUnplayedMd = globalMaxMd;
            let foundUnplayed = false;
            tournament.groups.forEach((g) => {
                const u = g.fixtures.find((f) => !f.completed);
                if (u && (!foundUnplayed || u.matchday < firstUnplayedMd)) {
                    firstUnplayedMd = u.matchday;
                    foundUnplayed = true;
                }
            });
            ui.selectedGroupMds._global = foundUnplayed ? firstUnplayedMd : 1;
        }
        const curMd = ui.selectedGroupMds._global;

        const fixBlock = document.createElement('div');
        fixBlock.className = 'panel-block sticky-fixtures-panel';

        const headDiv = document.createElement('div');
        headDiv.className = 'panel-block-head';
        headDiv.innerHTML = `<span class="panel-block-title">JADWAL PERTANDINGAN</span><span class="panel-block-sub">MATCHDAY ${curMd} / ${globalMaxMd}</span>`;
        fixBlock.appendChild(headDiv);

        const mdBar = document.createElement('div');
        mdBar.className = 'matchday-bar';

        const prevBtn = document.createElement('button');
        prevBtn.type = 'button'; prevBtn.className = 'tool-btn'; prevBtn.style.height = '28px'; prevBtn.textContent = '< PREV';
        prevBtn.disabled = curMd <= 1;
        prevBtn.addEventListener('click', () => { ui.selectedGroupMds._global = Math.max(1, curMd - 1); renderLeagueOrGroups(); });

        const mdSelect = document.createElement('select');
        mdSelect.className = 'md-select';
        for (let md = 1; md <= globalMaxMd; md++) {
            const opt = document.createElement('option');
            opt.value = md;
            opt.textContent = `MATCHDAY ${md} / ${globalMaxMd}`;
            if (md === curMd) opt.selected = true;
            mdSelect.appendChild(opt);
        }
        mdSelect.addEventListener('change', () => { ui.selectedGroupMds._global = Number(mdSelect.value); renderLeagueOrGroups(); });

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button'; nextBtn.className = 'tool-btn'; nextBtn.style.height = '28px'; nextBtn.textContent = 'NEXT >';
        nextBtn.disabled = curMd >= globalMaxMd;
        nextBtn.addEventListener('click', () => { ui.selectedGroupMds._global = Math.min(globalMaxMd, curMd + 1); renderLeagueOrGroups(); });

        const grpMdFixtures = tournament.groups.flatMap((g) => g.fixtures.filter((m) => m.matchday === curMd));
        const skipGrpMdBtn = document.createElement('button');
        skipGrpMdBtn.type = 'button';
        skipGrpMdBtn.className = 'tool-btn skip-md-btn';
        skipGrpMdBtn.style.height = '28px';
        skipGrpMdBtn.textContent = 'SKIP MD';
        skipGrpMdBtn.title = `Simulasi otomatis semua laga belum main di Matchday ${curMd}`;
        skipGrpMdBtn.disabled = !grpMdFixtures.some((m) => !m.completed);
        skipGrpMdBtn.addEventListener('click', () => {
            let changed = false;
            grpMdFixtures.forEach((m) => { if (simulateMatchWithRealisticScore(m)) changed = true; });
            if (changed) { BE.saveTournament(tournament); renderLeagueOrGroups(); }
        });

        mdBar.appendChild(prevBtn);
        mdBar.appendChild(mdSelect);
        mdBar.appendChild(nextBtn);
        mdBar.appendChild(skipGrpMdBtn);
        fixBlock.appendChild(mdBar);

        const fixWrap = document.createElement('div');
        fixWrap.className = 'fixtures-wrap group-collective-fixtures';
        tournament.groups.forEach((g) => {
            const mdMatches = g.fixtures.filter((m) => m.matchday === curMd);
            if (!mdMatches.length) return;
            const divider = document.createElement('div');
            divider.className = 'matchday-divider';
            divider.textContent = g.name;
            fixWrap.appendChild(divider);
            mdMatches.forEach((m) => fixWrap.appendChild(buildFixtureRow(m)));
        });
        fixBlock.appendChild(fixWrap);
        split.appendChild(fixBlock);
        el.leagueBody.appendChild(split);

        if (bestExtra > 0 && extraTable.length > 0) {
            const extraBlock = document.createElement('div');
            extraBlock.className = 'panel-block';
            const titleText = qPer === 1 ? 'KLASEMEN RUNNER-UP TERBAIK' : 'KLASEMEN PERINGKAT 3 TERBAIK';
            const bodyRows = extraTable.map((r, idx) => {
                const pos = idx + 1;
                const badge = r.team.badge
                    ? `<img class="standings-badge" src="${r.team.badge}" alt="" onerror="this.style.display='none'">`
                    : '';
                const gdStr = r.gd > 0 ? `+${r.gd}` : `${r.gd}`;
                return `
                    <tr class="${pos <= bestExtra ? 'extra-qual-zone' : ''}">
                        <td>${pos}</td>
                        <td>
                            <div class="standings-club-cell is-clickable-club" data-club-profile="${r.team.name.replace(/"/g, '&quot;')}" title="Klik untuk lihat statistik &amp; skuad ${r.team.name.replace(/"/g, '&quot;')}">
                                <span class="standings-color" style="background:${r.team.color};"></span>
                                ${badge}
                                <span class="standings-name">${r.team.name}</span>
                                <span class="group-tag-pill">GRP ${r.groupId}</span>
                            </div>
                        </td>
                        <td>${r.played}</td>
                        <td>${r.won}</td>
                        <td>${r.drawn}</td>
                        <td>${r.lost}</td>
                        <td>${r.gf}</td>
                        <td>${r.ga}</td>
                        <td>${gdStr}</td>
                        <td class="standings-pts">${r.pts}</td>
                    </tr>
                `;
            }).join('');

            extraBlock.innerHTML = `
                <div class="panel-block-head">
                    <span class="panel-block-title">${titleText}</span>
                    <span class="panel-block-sub" style="color:var(--l1-gold);">TOP ${bestExtra} LOLOS KE FASE GUGUR</span>
                </div>
                <div class="table-scroll-wrap">
                    <table class="standings-table">
                        <thead>
                            <tr>
                                <th style="width:32px;">#</th>
                                <th class="col-club">KLUB</th>
                                <th>M</th>
                                <th>W</th>
                                <th>D</th>
                                <th>L</th>
                                <th>GM</th>
                                <th>GK</th>
                                <th>SG</th>
                                <th>PTS</th>
                            </tr>
                        </thead>
                        <tbody>${bodyRows}</tbody>
                    </table>
                </div>
            `;
            el.leagueBody.appendChild(extraBlock);
        }
    }

    /* ==========================================================================
       VIEW 1: TOURNAMENT BRACKET RENDERER + SVG CONNECTORS
       ========================================================================== */
    function buildMatchCard(match) {
        const isBye = Boolean(match.isByeMatch);
        const isSolo = Boolean(match.isSolo);
        const isPlayable = Boolean(!isBye && !isSolo && match.teamA && match.teamB);
        const isFinal = match.id === 'FINAL';
        const isThird = match.id === 'THIRD';
        const isActive = tournament.activeMatchRef
            && tournament.activeMatchRef.scope === 'knockout'
            && tournament.activeMatchRef.matchId === match.id
            && isPlayable;

        const isPenOnly = tournament.playMode === 'penalties';
        const penA = SE.getScore(match.kicksA);
        const penB = SE.getScore(match.kicksB);
        const agg = BE.getTieAggregate(match);
        const hasActivity = match.history.length > 0 || (match.clock && match.clock.phase !== 'PRE') || (match.twoLeg && match.leg1.completed);

        let statusText = 'TBD';
        let statusClass = 'tbd';
        if (isSolo) {
            statusText = match.teamA ? 'CHAMPION' : 'EMPTY';
            statusClass = match.teamA ? 'done' : 'tbd';
        } else if (isBye) {
            statusText = match.teamA ? 'BYE' : 'OPEN';
            statusClass = 'bye';
        } else if (match.winner) {
            statusText = match.history.length > 0 ? 'PEN FT' : 'FINAL';
            statusClass = 'done';
        } else if (hasActivity) {
            statusText = match.twoLeg ? `LEG ${match.currentLeg}` : 'LIVE';
            statusClass = 'live';
        } else if (isPlayable) {
            statusText = match.twoLeg ? '2 LEGS' : 'READY';
            statusClass = 'ready';
        }

        const card = document.createElement('div');
        card.dataset.matchId = match.id;
        card.className = 'match-card'
            + (isFinal ? ' is-final' : '')
            + (isThird ? ' is-third' : '')
            + (isBye ? ' is-bye-card' : '')
            + (isPlayable && !ui.swapMode ? ' is-playable' : '')
            + (isActive ? ' is-active-match' : '');

        const head = document.createElement('div');
        head.className = 'match-card-head';
        head.innerHTML = `<span>${match.shortLabel}</span><span class="match-status ${statusClass}">${statusText}</span>`;
        card.appendChild(head);

        const cardHasBadge = Boolean((match.teamA && match.teamA.badge) || (match.teamB && match.teamB.badge));

        const buildTeamRow = (team, side) => {
            const row = document.createElement('div');
            const isByeRow = (isBye || isSolo) && side === 'B';
            if (isByeRow) {
                row.className = 'match-team-row is-bye-row';
                row.innerHTML = `
                    <div class="match-color-bar"></div>
                    ${cardHasBadge ? '<div class="match-team-badge-slot"></div>' : ''}
                    <div class="match-team-abbr">${isSolo ? 'SOLO' : 'BYE'}</div>
                    <div class="match-team-name">${isSolo ? '1 TIM TUNGGAL' : 'LOLOS OTOMATIS'}</div>
                    <div class="match-team-score">—</div>
                `;
                return row;
            }

            const isWin = match.winner === side;
            const isLose = match.winner && match.winner !== side;
            const isRoundZero = match.roundIndex === 0 && tournament.mode === 'knockout';
            const isEmptySlot = isRoundZero && !team;
            const canSwap = ui.swapMode && isRoundZero && Boolean(team);
            const isSelected = ui.swapFirstSlot
                && ui.swapFirstSlot.matchId === match.id
                && ui.swapFirstSlot.side === side;

            row.className = 'match-team-row'
                + (!team && !isRoundZero ? ' is-tbd' : '')
                + (isEmptySlot ? ' is-empty-slot' : '')
                + (isWin ? ' is-winner' : '')
                + (isLose ? ' is-loser' : '')
                + (canSwap ? ' swap-selectable' : '')
                + (isSelected ? ' swap-selected' : '');

            const color = team ? team.color : 'rgba(255,255,255,0.1)';
            const abbr = team ? team.abbr : (isRoundZero ? '+' : 'TBD');
            const name = team ? team.name : (isRoundZero ? 'PILIH TIM DARI DATABASE' : 'Menunggu pemenang');

            let scoreStr = '—';
            if (isBye) scoreStr = team ? 'BYE' : '—';
            else if (!isSolo && (hasActivity || match.winner)) {
                if (isPenOnly) {
                    scoreStr = side === 'A' ? penA : penB;
                } else {
                    const gScore = side === 'A' ? agg.aggA : agg.aggB;
                    const pScore = side === 'A' ? penA : penB;
                    scoreStr = match.history.length > 0 ? `${gScore}(${pScore})` : `${gScore}`;
                }
            }

            let badgeHtml = '';
            if (cardHasBadge) {
                if (team && team.badge) {
                    badgeHtml = `<div class="match-team-badge-slot"><img class="match-team-badge" src="${team.badge}" alt="" onerror="this.outerHTML='<span class=\\'match-team-shield\\' style=\\'background:${color}\\'>${abbr[0]}</span>'"></div>`;
                } else if (team) {
                    badgeHtml = `<div class="match-team-badge-slot"><span class="match-team-shield" style="background:${color};">${abbr[0]}</span></div>`;
                } else {
                    badgeHtml = `<div class="match-team-badge-slot"></div>`;
                }
            }

            row.innerHTML = `
                <div class="match-color-bar" style="background-color:${color};"></div>
                ${badgeHtml}
                <div class="match-team-abbr">${abbr}</div>
                <div class="match-team-name">${name}</div>
                ${isRoundZero && team && !ui.swapMode ? `<button type="button" class="slot-edit-btn" title="Ganti tim dari database"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>` : ''}
                <div class="match-team-score" style="${String(scoreStr).length > 2 ? 'font-size:13px; width:44px;' : ''}">${scoreStr}</div>
            `;

            if (canSwap) {
                row.addEventListener('click', (e) => { e.stopPropagation(); handleSwapClick(match.id, side); });
            } else if (isEmptySlot) {
                row.addEventListener('click', (e) => { e.stopPropagation(); openTeamPicker(match.id, side); });
            } else if (isRoundZero && team && !ui.swapMode) {
                const editBtn = row.querySelector('.slot-edit-btn');
                if (editBtn) editBtn.addEventListener('click', (e) => { e.stopPropagation(); openTeamPicker(match.id, side); });
            }
            return row;
        };

        card.appendChild(buildTeamRow(match.teamA, 'A'));
        card.appendChild(buildTeamRow(match.teamB, 'B'));

        const foot = document.createElement('div');
        foot.className = 'match-card-foot';
        if (ui.swapMode && match.roundIndex === 0 && tournament.mode === 'knockout') {
            foot.innerHTML = `<span>BABAK AWAL</span><span style="color:var(--l1-gold);">KLIK TIM UNTUK TUKAR</span>`;
        } else if (isSolo) {
            foot.innerHTML = `<span>MODE 1 TIM</span><span>${match.teamA ? 'JUARA TUNGGAL' : 'PILIH TIM'}</span>`;
        } else if (isBye) {
            foot.innerHTML = `<span>SLOT BYE</span><span style="color:var(--l1-gold);">${match.teamA ? 'LOLOS OTOMATIS' : 'ISI TIM UNTUK BYE'}</span>`;
        } else if (match.winner) {
            foot.innerHTML = `<span>${match.twoLeg ? `AGG ${agg.aggA}-${agg.aggB}` : 'SELESAI'}</span><span class="match-play-cta">LIHAT / ULANGI</span>`;
        } else if (hasActivity) {
            foot.innerHTML = `<span>${match.twoLeg ? `LEG ${match.currentLeg} • AGG ${agg.aggA}-${agg.aggB}` : 'BERLANGSUNG'}</span><div class="fixture-actions-cell"><button type="button" class="fixture-skip-btn ko-skip-btn" title="Skip &amp; simulasi hasil match ini">SKIP</button><span class="match-play-cta">LANJUTKAN</span></div>`;
        } else if (isPlayable) {
            foot.innerHTML = `<span>${match.twoLeg ? 'HOME & AWAY' : 'SIAP TANDING'}</span><div class="fixture-actions-cell"><button type="button" class="fixture-skip-btn ko-skip-btn" title="Skip &amp; simulasi hasil match ini">SKIP</button><span class="match-play-cta">MAIN</span></div>`;
        } else {
            foot.innerHTML = `<span>BELUM LENGKAP</span><span>—</span>`;
        }
        card.appendChild(foot);

        const koSkipBtn = foot.querySelector('.ko-skip-btn');
        if (koSkipBtn) {
            koSkipBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (simulateKnockoutMatch(match)) {
                    BE.saveTournament(tournament);
                    renderAll();
                }
            });
        }

        if (isPlayable && !ui.swapMode) {
            card.addEventListener('click', () => openMatchRefInStadium({ scope: 'knockout', matchId: match.id }));
        }
        return card;
    }

    function buildRoundColumn(title, countText, matchIds, isCenter = false) {
        const col = document.createElement('div');
        col.className = 'bracket-round-col' + (isCenter ? ' is-center' : '');
        const head = document.createElement('div');
        head.className = 'round-col-head';
        head.innerHTML = `<span class="round-col-title">${title}</span><span class="round-col-count">${countText}</span>`;
        col.appendChild(head);

        const body = document.createElement('div');
        body.className = isCenter ? 'center-stack' : 'round-matches';
        matchIds.forEach((id) => {
            if (tournament.matches[id]) body.appendChild(buildMatchCard(tournament.matches[id]));
        });
        col.appendChild(body);
        return col;
    }

    function renderBracket() {
        const isUCL = tournament.theme === 'ucl';
        const isPureKO = tournament.mode === 'knockout';
        el.bracketTournamentName.textContent = tournament.name;
        el.bracketThemePill.textContent = isUCL ? 'UCL BROADCAST' : 'LIGA 1 BROADCAST';
        el.bracketThemePill.className = 'meta-pill ' + (isUCL ? 'accent-ucl' : 'accent-liga1');

        const koCount = isPureKO ? tournament.size : tournament.capacity;
        const byeText = tournament.byeCount > 0 ? ` • ${tournament.byeCount} BYE` : '';
        el.bracketSizePill.textContent = `${koCount} ${koCount === 1 ? 'TEAM' : 'TEAMS'}${byeText}`;
        el.bracketKicksPill.textContent = tournament.playMode === 'penalties'
            ? `${tournament.regularKicks} PENALTIES`
            : `${tournament.halfMinutes}M/HALF${tournament.twoLegKnockout ? ' • 2 LEG' : ''}`;
        el.bracketThirdPill.classList.toggle('hidden', !tournament.includeThirdPlace);

        // Quick size stepper & empty bracket only for pure Knockout mode
        el.btnQuickSizeMinus.parentElement.classList.toggle('hidden', !isPureKO);
        el.btnEmptyBracket.classList.toggle('hidden', !isPureKO);
        el.btnToggleSwap.classList.toggle('hidden', !isPureKO);
        el.btnShuffleBracket.classList.toggle('hidden', !isPureKO);

        if (isPureKO) {
            el.quickSizeDisplay.textContent = `${tournament.size} TIM`;
            el.btnQuickSizeMinus.disabled = tournament.size <= 1;
            el.btnQuickSizePlus.disabled = tournament.size >= 20;
            const emptySlots = BE.countEmptyRoundZeroSlots(tournament);
            el.btnAutoFill.classList.toggle('hidden', emptySlots === 0);
            if (emptySlots > 0) el.btnAutoFill.querySelector('span').textContent = `AUTO-FILL (${emptySlots})`;
        } else {
            el.btnAutoFill.classList.add('hidden');
        }

        // Enable SKIP BABAK button when there are playable, uncompleted Knockout matches
        if (el.btnSkipBracketRound) {
            const readyList = Object.values(tournament.matches || {}).filter(
                (m) => m && !m.completed && !m.isByeMatch && !m.isSolo && m.teamA && m.teamB
            );
            el.btnSkipBracketRound.disabled = readyList.length === 0;
        }

        el.btnToggleSwap.classList.toggle('active-mode', ui.swapMode);
        el.swapBtnLabel.textContent = ui.swapMode ? 'SELESAI TUKAR' : 'TUKAR POSISI';
        el.swapNotice.classList.toggle('visible', ui.swapMode);
        if (ui.swapFirstSlot) {
            const m = tournament.matches[ui.swapFirstSlot.matchId];
            const t = ui.swapFirstSlot.side === 'A' ? m.teamA : m.teamB;
            el.swapNoticeText.textContent = `TERPILIH: ${t.name.toUpperCase()} (${t.abbr}) — KLIK TIM LAIN DI BABAK AWAL UNTUK MENUKAR POSISI`;
        } else {
            el.swapNoticeText.textContent = 'MODE TUKAR POSISI AKTIF — KLIK TIM PERTAMA DI BABAK AWAL, LALU KLIK TIM TUJUAN';
        }

        const champ = BE.getChampion(tournament);
        if (champ) {
            const runnerUp = BE.getRunnerUp(tournament);
            const third = BE.getThirdPlaceWinner(tournament);
            el.championColorBar.style.backgroundColor = champ.color;
            el.championName.textContent = `${champ.name} (${champ.abbr})`;
            let sub = `RUNNER-UP: ${runnerUp ? runnerUp.name.toUpperCase() : '—'}`;
            if (tournament.includeThirdPlace && third) sub += ` // JUARA 3: ${third.name.toUpperCase()}`;
            el.championPodiumSub.textContent = sub;
            el.championStrip.classList.add('visible');
        } else {
            el.championStrip.classList.remove('visible');
        }

        el.bracketTree.innerHTML = '';
        const rounds = tournament.rounds;
        const capacity = tournament.capacity || BE.getBracketCapacity(tournament.size);
        const centerIds = tournament.includeThirdPlace ? ['FINAL', 'THIRD'] : ['FINAL'];

        if (capacity >= 16) {
            el.bracketTree.classList.add('is-split');
            const leftRounds = rounds.slice(0, rounds.length - 1);
            leftRounds.forEach((r) => {
                const half = r.matchIds.length / 2;
                el.bracketTree.appendChild(buildRoundColumn(r.name, `${half}M`, r.matchIds.slice(0, half)));
            });
            el.bracketTree.appendChild(buildRoundColumn(
                tournament.includeThirdPlace ? 'FINAL & 3RD PLACE' : 'FINAL', 'DECIDER', centerIds, true
            ));
            for (let i = leftRounds.length - 1; i >= 0; i--) {
                const r = leftRounds[i];
                const half = r.matchIds.length / 2;
                el.bracketTree.appendChild(buildRoundColumn(r.name, `${half}M`, r.matchIds.slice(half)));
            }
        } else {
            el.bracketTree.classList.remove('is-split');
            for (let i = 0; i < rounds.length - 1; i++) {
                const r = rounds[i];
                el.bracketTree.appendChild(buildRoundColumn(r.name, `${r.matchIds.length}M`, r.matchIds));
            }
            el.bracketTree.appendChild(buildRoundColumn(
                capacity === 1 ? 'SOLO SHOWCASE' : (tournament.includeThirdPlace ? 'FINAL & 3RD PLACE' : 'FINAL'),
                capacity === 1 ? '1 TIM' : 'DECIDER',
                centerIds,
                true
            ));
        }

        requestAnimationFrame(drawBracketConnectors);
    }

    function drawBracketConnectors() {
        if (ui.view !== 'bracket') return;
        const tree = el.bracketTree;
        const oldSvg = tree.querySelector('.bracket-connectors');
        if (oldSvg) oldSvg.remove();

        const treeRect = tree.getBoundingClientRect();
        if (treeRect.width === 0 || treeRect.height === 0) return;

        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'bracket-connectors');
        svg.setAttribute('width', Math.ceil(tree.scrollWidth));
        svg.setAttribute('height', Math.ceil(tree.scrollHeight));
        svg.setAttribute('viewBox', `0 0 ${Math.ceil(tree.scrollWidth)} ${Math.ceil(tree.scrollHeight)}`);

        const themeClass = tournament.theme === 'liga1' ? ' theme-liga1' : '';
        const junctions = new Map();

        Object.values(tournament.matches).forEach((m) => {
            if (!m.nextMatchId) return;
            const srcEl = tree.querySelector(`[data-match-id="${m.id}"]`);
            const dstEl = tree.querySelector(`[data-match-id="${m.nextMatchId}"]`);
            if (!srcEl || !dstEl) return;

            const sRect = srcEl.getBoundingClientRect();
            const dRect = dstEl.getBoundingClientRect();
            const isLeftToRight = (sRect.left + sRect.width / 2) < (dRect.left + dRect.width / 2);

            const x1 = isLeftToRight ? (sRect.right - treeRect.left) : (sRect.left - treeRect.left);
            const y1 = sRect.top - treeRect.top + sRect.height / 2;
            const x2 = isLeftToRight ? (dRect.left - treeRect.left) : (dRect.right - treeRect.left);
            const y2 = dRect.top - treeRect.top + dRect.height / 2;
            const midX = (x1 + x2) / 2;

            const isAdvanced = Boolean(m.winner);
            const path = document.createElementNS(ns, 'path');
            path.setAttribute('d', `M ${x1} ${y1} H ${midX} V ${y2} H ${x2}`);
            path.setAttribute('class', `bracket-connector-line${themeClass}${isAdvanced ? ' is-advanced' : ''}`);
            svg.appendChild(path);

            const jKey = `${Math.round(midX)}_${Math.round(y2)}`;
            const prev = junctions.get(jKey);
            junctions.set(jKey, { x: midX, y: y2, advanced: Boolean((prev && prev.advanced) || isAdvanced) });
        });

        junctions.forEach(({ x, y, advanced }) => {
            const dot = document.createElementNS(ns, 'circle');
            dot.setAttribute('cx', x);
            dot.setAttribute('cy', y);
            dot.setAttribute('r', advanced ? '3.5' : '2.8');
            dot.setAttribute('class', `bracket-connector-node${themeClass}${advanced ? ' is-advanced' : ''}`);
            svg.appendChild(dot);
        });

        tree.insertBefore(svg, tree.firstChild);
    }

    function handleSwapClick(matchId, side) {
        if (!ui.swapFirstSlot) {
            ui.swapFirstSlot = { matchId, side };
            renderBracket();
            return;
        }
        if (ui.swapFirstSlot.matchId === matchId && ui.swapFirstSlot.side === side) {
            ui.swapFirstSlot = null;
            renderBracket();
            return;
        }
        BE.swapRoundZeroTeams(tournament, ui.swapFirstSlot, { matchId, side });
        ui.swapFirstSlot = null;
        BE.saveTournament(tournament);
        renderAll();
    }

    /* ==========================================================================
       VIEW 2: STADIUM LIVE (BOTH NORMAL MATCH MODE & PENALTY SHOOTOUT MODE)
       ========================================================================== */
    function triggerStageReaction(scored, subText, mainText = null) {
        el.stadiumFlash.className = 'stadium-flash';
        el.stadiumStage.classList.remove('is-goal-surge', 'is-miss-shake');
        void el.stadiumFlash.offsetWidth;
        el.stadiumFlash.classList.add(scored ? 'flash-goal' : 'flash-miss');
        el.stadiumStage.classList.add(scored ? 'is-goal-surge' : 'is-miss-shake');

        el.pitchCallout.className = 'pitch-callout ' + (scored ? 'is-goal' : 'is-miss');
        el.calloutMain.textContent = mainText || (scored ? 'GOAL' : 'MISSED');
        el.calloutSub.textContent = subText;
        requestAnimationFrame(() => el.pitchCallout.classList.add('show'));

        clearTimeout(ui.calloutTimer);
        ui.calloutTimer = setTimeout(() => {
            el.pitchCallout.classList.remove('show');
            el.stadiumStage.classList.remove('is-goal-surge', 'is-miss-shake');
        }, 1250);
    }

    function renderBadgeSlot(wrapEl, team, hasAnyBadge) {
        if (!hasAnyBadge) {
            wrapEl.classList.add('empty');
            wrapEl.innerHTML = '';
            return;
        }
        wrapEl.classList.remove('empty');
        if (team.badge) {
            wrapEl.innerHTML = `<img class="ucl-badge-img" src="${team.badge}" alt="" onerror="this.outerHTML='<span class=\\'ucl-badge-fallback\\' style=\\'background:${team.color}\\'>${team.abbr[0]}</span>'">`;
        } else {
            wrapEl.innerHTML = `<span class="ucl-badge-fallback" style="background:${team.color};">${team.abbr[0]}</span>`;
        }
    }

    function updateLEDFascia(match, inPenalties, stakes, isSuddenDeath) {
        const comp = tournament.name.toUpperCase();
        const agg = BE.getTieAggregate(match);
        const legTag = match.twoLeg ? ` (LEG ${match.currentLeg})` : '';
        let items = [];

        el.ledFascia.classList.remove('tension-high', 'celebration');

        if (match.completed) {
            el.ledFascia.classList.add('celebration');
            const winText = match.winner === 'DRAW'
                ? `FULL TIME DRAW ${match.clock.scoreA}-${match.clock.scoreB}`
                : `${(match.winner === 'A' ? match.teamA : match.teamB).name.toUpperCase()} WINS ${match.label}`;
            items = ['FULL TIME', winText, `${match.teamA.abbr} vs ${match.teamB.abbr}`, comp];
        } else if (inPenalties && (stakes || isSuddenDeath)) {
            el.ledFascia.classList.add('tension-high');
            items = [
                stakes ? stakes.label : 'SUDDEN DEATH',
                `${match.label} // PENALTY SHOOTOUT`,
                `${match.teamA.abbr} ${SE.getScore(match.kicksA)} - ${SE.getScore(match.kicksB)} ${match.teamB.abbr}`,
                comp,
            ];
        } else if (!inPenalties) {
            const clk = ME.formatBroadcastClock(match.clock);
            items = [
                comp,
                `${match.label}${legTag} // ${ME.getPhaseFullLabel(match.clock.phase)} ${clk}`,
                `${match.teamA.name.toUpperCase()} ${match.clock.scoreA} - ${match.clock.scoreB} ${match.teamB.name.toUpperCase()}`,
                match.twoLeg ? `AGGREGATE ${agg.aggA} - ${agg.aggB}` : 'LIVE STADIUM FEED',
            ];
        } else {
            items = [comp, `${match.label} // PENALTY SHOOTOUT`, `${match.teamA.name.toUpperCase()} VS ${match.teamB.name.toUpperCase()}`, 'LIVE STADIUM FEED'];
        }

        const chunk = items.map((txt) => `<span>${txt}</span><span class="led-accent">//</span>`).join('');
        el.ledTrack.innerHTML = chunk + chunk;
    }

    function renderStadium() {
        const match = getActiveMatch();
        if (!match || !match.teamA || !match.teamB) return;

        const isUCL = tournament.theme === 'ucl';
        const skin = getActiveSkin(tournament);
        const useTopLeft = ui.scoreboardPos === 'topleft';
        const inPen = isPenaltyPhaseActive(match);
        const regKicks = tournament.regularKicks || 5;
        const agg = BE.getTieAggregate(match);
        const hasAnyBadge = Boolean(match.teamA.badge || match.teamB.badge);

        el.controlAccentBar.className = 'zone-title-bar' + (isUCL ? '' : ' liga1');
        el.deskBackBtnLabel.textContent = match.scope === 'knockout' ? 'KE BRACKET' : (tournament.mode === 'league' ? 'KE KLASEMEN' : 'KE FASE GRUP');
        el.btnBackToBracket.textContent = match.scope === 'knockout' ? 'Lanjut ke Bracket' : (tournament.mode === 'league' ? 'Kembali ke Klasemen' : 'Kembali ke Fase Grup');

        // Toggle Match vs Penalty UI panes & Apply Broadcast Skin + Position
        el.matchControlsPane.classList.toggle('hidden', inPen);
        el.penaltyControlsPane.classList.toggle('hidden', !inPen);
        el.firstKickerGroup.classList.toggle('hidden', !inPen);

        el.uclMatchContainer.dataset.skin = skin;
        el.uclLayoutContainer.dataset.skin = skin;
        el.liga1LayoutContainer.dataset.skin = skin;

        // Default: Lower-Third Full-Width Bar (BAWAH) for BOTH Live Match & Penalty Shootout!
        // Optional: Compact Top-Left TV Bug (KIRI ATAS) when toggled!
        el.uclMatchContainer.classList.toggle('hidden', !(useTopLeft && !inPen));
        el.uclLayoutContainer.classList.toggle('hidden', !(useTopLeft && inPen));
        el.liga1LayoutContainer.classList.toggle('hidden', useTopLeft);

        // Competition emblem on Top-Left TV Broadcast Scorebug
        if (el.uclMatchCompLogoWrap) {
            if (tournament.logo) {
                el.uclMatchCompLogoWrap.classList.remove('hidden');
                el.uclMatchCompLogoWrap.innerHTML = `<img src="${tournament.logo}" alt="" onerror="this.parentNode.classList.add('hidden')">`;
            } else {
                el.uclMatchCompLogoWrap.classList.add('hidden');
                el.uclMatchCompLogoWrap.innerHTML = '';
            }
        }

        // Liga 1 shared info
        el.colorBarA.style.backgroundColor = match.teamA.color;
        el.colorBarB.style.backgroundColor = match.teamB.color;
        el.abbrBadgeA.innerHTML = match.teamA.badge
            ? `<img class="l1-badge-img" src="${match.teamA.badge}" alt="${match.teamA.abbr}" onerror="this.parentNode.textContent='${match.teamA.abbr}'">`
            : match.teamA.abbr;
        el.abbrBadgeB.innerHTML = match.teamB.badge
            ? `<img class="l1-badge-img" src="${match.teamB.badge}" alt="${match.teamB.abbr}" onerror="this.parentNode.textContent='${match.teamB.abbr}'">`
            : match.teamB.abbr;
        el.displayNameA.textContent = match.teamA.name;
        el.displayNameB.textContent = match.teamB.name;
        el.ledgerHeadA.textContent = match.teamA.abbr;
        el.ledgerHeadB.textContent = match.teamB.abbr;

        if (!inPen) {
            renderStadiumMatchMode(match, isUCL, agg, hasAnyBadge);
        } else {
            renderStadiumPenaltyMode(match, isUCL, regKicks, hasAnyBadge);
        }

        renderLiveStandings(match);
        renderSfxChantBar(match);

        // Victory / Full-Time Takeover Banner
        if (match.completed && !ui.victoryDismissed) {
            const isDraw = match.winner === 'DRAW';
            const winTeam = match.winner === 'A' ? match.teamA : match.teamB;
            el.victoryKicker.textContent = match.id === 'FINAL'
                ? `${tournament.name.toUpperCase()} // TOURNAMENT CHAMPION`
                : `FULL TIME // ${match.label}`;
            el.winnerTeamTitle.textContent = isDraw
                ? 'FULL TIME DRAW'
                : (match.id === 'FINAL' ? `${winTeam.name.toUpperCase()} CHAMPIONS` : `${winTeam.name.toUpperCase()} WINS`);
            el.winnerReason.textContent = match.winReason || 'Pertandingan selesai';
            el.finalAbbrA.textContent = match.teamA.abbr;
            el.finalAbbrB.textContent = match.teamB.abbr;
            el.finalScoreA.textContent = inPen ? SE.getScore(match.kicksA) : agg.aggA;
            el.finalScoreB.textContent = inPen ? SE.getScore(match.kicksB) : agg.aggB;
            el.victoryBanner.classList.add('visible');
        } else {
            el.victoryBanner.classList.remove('visible');
        }
    }

    function renderStadiumMatchMode(match, isUCL, agg, hasAnyBadge) {
        const clk = match.clock;
        const bcClock = ME.formatBroadcastClock(clk);
        const realRem = ME.formatRealCountdown(clk);
        const phaseShort = ME.getPhaseBadgeText(clk.phase);
        const phaseFull = ME.getPhaseFullLabel(clk.phase);
        const legSuffix = match.twoLeg ? ` // LEG ${match.currentLeg}` : '';
        const isPlayablePhase = ME.isClockPlayablePhase(clk.phase);
        const isWaitingDecider = clk.phase === 'FT_DECIDE';
        const isFinished = Boolean(match.completed);

        document.documentElement.style.setProperty('--active-team-color', match.teamA.color);
        audio.setTension(clk.phase === 'ET1' || clk.phase === 'ET2');
        updateLEDFascia(match, false, null, false);
        el.stakesBanner.className = 'stakes-banner';

        // UCL Live Match Scorebug (with Red Cards + Added Time badge)
        el.uclClockPhase.textContent = phaseShort;
        el.uclClockTime.textContent = bcClock;
        el.uclMatchColorA.style.backgroundColor = match.teamA.color;
        el.uclMatchColorB.style.backgroundColor = match.teamB.color;
        renderBadgeSlot(el.uclMatchBadgeWrapA, match.teamA, hasAnyBadge);
        renderBadgeSlot(el.uclMatchBadgeWrapB, match.teamB, hasAnyBadge);
        el.uclMatchAbbrA.textContent = match.teamA.abbr;
        el.uclMatchAbbrB.textContent = match.teamB.abbr;
        el.uclRedCardsA.innerHTML = '<span class="red-card-pip"></span>'.repeat(Math.min(4, clk.redCardsA || 0));
        el.uclRedCardsB.innerHTML = '<span class="red-card-pip"></span>'.repeat(Math.min(4, clk.redCardsB || 0));
        el.uclMatchScoreA.textContent = clk.scoreA;
        el.uclMatchScoreB.textContent = clk.scoreB;
        el.uclMatchLabel.textContent = `${match.shortLabel}${legSuffix}`;
        const hasAdded = (clk.addedMinutes || 0) > 0 && ME.isClockPlayablePhase(clk.phase);
        el.uclAddedBadge.classList.toggle('hidden', !hasAdded);
        if (hasAdded) el.uclAddedBadge.textContent = `+${clk.addedMinutes}'`;
        el.uclMatchAgg.classList.toggle('hidden', !match.twoLeg);
        if (match.twoLeg) el.uclMatchAgg.innerHTML = `AGG <strong>${agg.aggA} - ${agg.aggB}</strong>`;

        // Update +TIME chips & Red Card button labels
        document.querySelectorAll('.added-chip').forEach((btn) => {
            const addVal = Number(btn.dataset.add);
            btn.classList.toggle('is-added-active', (clk.addedMinutes || 0) === addVal);
            btn.disabled = isFinished || !ME.isClockPlayablePhase(clk.phase);
        });
        el.btnRedCardA.textContent = `+RED ${match.teamA.abbr}${(clk.redCardsA || 0) > 0 ? ` (${clk.redCardsA})` : ''}`;
        el.btnRedCardB.textContent = `+RED ${match.teamB.abbr}${(clk.redCardsB || 0) > 0 ? ` (${clk.redCardsB})` : ''}`;
        el.btnRedCardA.disabled = isFinished;
        el.btnRedCardB.disabled = isFinished;

        // Lower-Third Live Match Bar (dynamic competition logo + name!)
        const compLogoImg = tournament.logo
            ? `<img class="l1-comp-logo-mini" src="${tournament.logo}" alt="" onerror="this.remove()">`
            : '';
        const brandShort = (tournament.name || 'LIVE').toUpperCase().slice(0, 22);
        el.l1MatchTag.innerHTML = `${compLogoImg}<span>${brandShort}</span> // ${match.shortLabel}${legSuffix}`;
        el.roundBadge.textContent = `${phaseShort} ${bcClock}`;
        el.roundBadge.className = 'l1-round-tag' + (clk.phase === 'FT' ? ' is-ft' : (clk.phase === 'ET1' || clk.phase === 'ET2' ? ' is-sd' : ''));
        el.ligaTurnBanner.innerHTML = match.twoLeg
            ? `AGREGAT: <strong>${match.teamA.abbr} ${agg.aggA} - ${agg.aggB} ${match.teamB.abbr}</strong>`
            : `DURASI: <strong>${clk.halfMinutes} MENIT / BABAK</strong> (SKALA 90')`;
        el.l1CenterLabel.textContent = phaseFull;
        el.scoreA.textContent = clk.scoreA;
        el.scoreB.textContent = clk.scoreB;
        el.scoreAMobile.textContent = clk.scoreA;
        el.scoreBMobile.textContent = clk.scoreB;
        el.activeIndicatorA.classList.remove('active');
        el.activeIndicatorB.classList.remove('active');
        el.slotsA.innerHTML = formatGoalSummaryHTML(clk.goals, 'A');
        el.slotsB.innerHTML = formatGoalSummaryHTML(clk.goals, 'B');

        // Operator Desk
        el.deskMatchLabel.textContent = `LIVE MATCH DESK // ${match.shortLabel}${legSuffix}`;
        el.upNextReadout.innerHTML = `${phaseFull} — <strong>${bcClock}</strong>`;
        el.deskFootballClock.textContent = bcClock;
        el.deskPhaseLabel.textContent = phaseFull;
        el.deskRealCountdown.textContent = realRem;

        // Play/Pause button state
        el.btnToggleClock.disabled = isFinished || isWaitingDecider;
        el.btnToggleClock.classList.toggle('play-active', ui.clockRunning);
        if (clk.phase === 'PRE') el.btnToggleClock.textContent = 'KICK OFF 1ST';
        else if (clk.phase === 'HT') el.btnToggleClock.textContent = 'MULAI BABAK 2';
        else if (clk.phase === 'ET_HT') el.btnToggleClock.textContent = 'MULAI ET 2';
        else el.btnToggleClock.textContent = ui.clockRunning ? 'PAUSE' : 'RESUME';

        // Next Phase / Finish Half button
        el.btnNextPhase.disabled = isFinished || isWaitingDecider || clk.phase === 'PRE';
        if (clk.phase === '1ST') el.btnNextPhase.textContent = 'AKHIRI BABAK 1 (HT)';
        else if (clk.phase === 'HT') el.btnNextPhase.textContent = 'MULAI BABAK 2';
        else if (clk.phase === '2ND') el.btnNextPhase.textContent = match.twoLeg && match.currentLeg === 1 ? 'SELESAI LEG 1' : 'FULL TIME (90\')';
        else if (clk.phase === 'ET1') el.btnNextPhase.textContent = 'AKHIRI ET 1';
        else if (clk.phase === 'ET_HT') el.btnNextPhase.textContent = 'MULAI ET 2';
        else if (clk.phase === 'ET2') el.btnNextPhase.textContent = 'FULL TIME (120\')';
        else el.btnNextPhase.textContent = 'SELESAIKAN BABAK';

        // Decider bar (when knockout/Leg 2 ends tied!)
        el.matchDeciderBar.classList.toggle('visible', isWaitingDecider);
        if (isWaitingDecider) {
            const alreadyPlayedET = clk.goals.some((g) => g.phase === 'ET1' || g.phase === 'ET2') || el.btnNextPhase.dataset.afterEt === '1';
            const canET = tournament.allowExtraTime && !alreadyPlayedET;
            el.btnStartET.classList.toggle('hidden', !canET);
            el.matchDeciderText.textContent = canET
                ? 'SKOR IMBANG — PILIH EXTRA TIME ATAU LANGSUNG ADU PENALTI'
                : 'SKOR MASIH IMBANG SETELAH ET — LANJUT KE ADU PENALTI!';
        }

        // Goal trigger buttons
        const canScore = !isFinished && !isWaitingDecider && (isPlayablePhase || clk.phase === 'PRE');
        el.btnMatchGoalA.disabled = !canScore;
        el.btnMatchGoalB.disabled = !canScore;
        el.btnMatchGoalA.style.borderLeftColor = match.teamA.color;
        el.btnMatchGoalB.style.borderLeftColor = match.teamB.color;
        el.btnMatchGoalALabel.textContent = `+ GOL ${match.teamA.abbr}`;
        el.btnMatchGoalBLabel.textContent = `+ GOL ${match.teamB.abbr}`;

        el.btnUndo.disabled = clk.goals.length === 0 || isFinished;
        el.btnResetMatch.disabled = clk.phase === 'PRE' && clk.goals.length === 0 && !(match.twoLeg && match.leg1.completed);
        if (el.btnSkipLiveMatch) el.btnSkipLiveMatch.disabled = isFinished;

        // Goal Timeline Ledger
        el.ledgerTitle.textContent = 'MATCH GOAL TIMELINE';
        el.historyCount.textContent = `${clk.goals.length} ${clk.goals.length === 1 ? 'GOAL' : 'GOALS'}`;
        renderGoalLedger(match);
    }

    function formatGoalSummaryHTML(goals, side) {
        const list = goals.filter((g) => g.team === side);
        if (!list.length) return '';
        return list.map((g) => {
            const minTxt = ME.formatGoalMinute(g);
            const who = g.scorer ? `${g.scorer} ` : '';
            return `<span style="font-family:var(--font-mono); font-size:11px; color:#5ef296; font-weight:700;">${who}${minTxt}</span>`;
        }).join('<span style="color:var(--ink-muted);">, </span>');
    }

    function renderGoalLedger(match) {
        const goals = match.clock.goals;
        if (!goals.length) {
            el.ledgerBody.innerHTML = `<tr><td colspan="3" class="ledger-empty">BELUM ADA GOL — MULAI TIMER LALU TEKAN +GOL (A / D)</td></tr>`;
            return;
        }
        el.ledgerBody.innerHTML = [...goals].reverse().map((g) => {
            const isET = g.phase === 'ET1' || g.phase === 'ET2';
            const minTxt = ME.formatGoalMinute(g);
            const label = g.scorer ? `${g.scorer} ${minTxt}` : `GOAL ${minTxt}`;
            const cellA = g.team === 'A' ? `<span class="ledger-mark goal">${label}</span>` : `<span class="ledger-mark pending">—</span>`;
            const cellB = g.team === 'B' ? `<span class="ledger-mark goal">${label}</span>` : `<span class="ledger-mark pending">—</span>`;
            return `
                <tr class="${isET ? 'is-sd' : ''}">
                    <td class="ledger-round">${g.phase}</td>
                    <td>${cellA}</td>
                    <td>${cellB}</td>
                </tr>
            `;
        }).join('');
    }

    function renderStadiumPenaltyMode(match, isUCL, regKicks, hasAnyBadge) {
        const scoreA = SE.getScore(match.kicksA);
        const scoreB = SE.getScore(match.kicksB);
        const totalKicks = match.history.length;
        const currentTurn = SE.getCurrentTurn(match);
        const isSuddenDeath = (match.kicksA.length >= regKicks && match.kicksB.length >= regKicks && !match.winner)
            || Math.max(match.kicksA.length, match.kicksB.length) > regKicks;
        const stakes = SE.getCurrentStakes(match, regKicks);

        const activeColor = match.winner
            ? (match.winner === 'A' ? match.teamA.color : match.teamB.color)
            : (currentTurn.team === 'A' ? match.teamA.color : match.teamB.color);
        document.documentElement.style.setProperty('--active-team-color', activeColor);

        audio.setTension(Boolean(stakes || isSuddenDeath));
        updateLEDFascia(match, true, stakes, isSuddenDeath);

        if (stakes) {
            el.stakesBanner.className = `stakes-banner visible ${stakes.type}`;
            el.stakesKicker.textContent = stakes.kicker;
            el.stakesLabel.textContent = stakes.label;
        } else {
            el.stakesBanner.className = 'stakes-banner';
        }

        el.uclHeaderTitle.textContent = `${match.shortLabel} // PENALTIES`;
        el.uclColorA.style.backgroundColor = match.teamA.color;
        el.uclColorB.style.backgroundColor = match.teamB.color;
        renderBadgeSlot(el.uclBadgeWrapA, match.teamA, hasAnyBadge);
        renderBadgeSlot(el.uclBadgeWrapB, match.teamB, hasAnyBadge);
        el.uclAbbrA.textContent = match.teamA.abbr;
        el.uclAbbrB.textContent = match.teamB.abbr;
        el.uclScoreA.textContent = scoreA;
        el.uclScoreB.textContent = scoreB;
        el.uclRowA.classList.toggle('is-kicking', !match.winner && currentTurn.team === 'A');
        el.uclRowB.classList.toggle('is-kicking', !match.winner && currentTurn.team === 'B');

        const penCompLogo = tournament.logo
            ? `<img class="l1-comp-logo-mini" src="${tournament.logo}" alt="" onerror="this.remove()">`
            : '';
        const penBrandShort = (tournament.name || 'LIVE').toUpperCase().slice(0, 22);
        el.l1MatchTag.innerHTML = `${penCompLogo}<span>${penBrandShort}</span> // ${match.shortLabel}`;
        el.l1CenterLabel.textContent = match.id === 'FINAL' ? 'FINAL PENALTI' : 'ADU PENALTI';
        el.scoreA.textContent = scoreA;
        el.scoreB.textContent = scoreB;
        el.scoreAMobile.textContent = scoreA;
        el.scoreBMobile.textContent = scoreB;

        el.btnFirstA.textContent = match.teamA.abbr;
        el.btnFirstB.textContent = match.teamB.abbr;

        const maxKicks = Math.max(match.kicksA.length, match.kicksB.length);
        let slotCount = regKicks;
        if (!match.winner && match.kicksA.length >= regKicks && match.kicksB.length >= regKicks) {
            slotCount = maxKicks + (match.kicksA.length === match.kicksB.length ? 1 : 0);
        } else if (maxKicks > regKicks) {
            slotCount = maxKicks;
        }

        el.uclSlotsA.innerHTML = '';
        el.uclSlotsB.innerHTML = '';
        el.slotsA.innerHTML = '';
        el.slotsB.innerHTML = '';
        for (let i = 0; i < slotCount; i++) {
            const isActiveA = !match.winner && currentTurn.team === 'A' && i === match.kicksA.length;
            const isActiveB = !match.winner && currentTurn.team === 'B' && i === match.kicksB.length;
            el.uclSlotsA.appendChild(SE.createUCLSlot(match.kicksA[i], isActiveA, i + 1));
            el.uclSlotsB.appendChild(SE.createUCLSlot(match.kicksB[i], isActiveB, i + 1));
            el.slotsA.appendChild(SE.createLiga1Pip(match.kicksA[i], isActiveA, i + 1));
            el.slotsB.appendChild(SE.createLiga1Pip(match.kicksB[i], isActiveB, i + 1));
        }

        el.deskMatchLabel.textContent = `PENALTY SHOOTOUT DESK // ${match.shortLabel}`;
        if (match.winner) {
            const winTeam = match.winner === 'A' ? match.teamA : match.teamB;
            el.uclTurnPill.innerHTML = `<span>FULL TIME</span><strong>${winTeam.abbr} WINS</strong><span>${scoreA} - ${scoreB}</span>`;
            el.ligaTurnBanner.innerHTML = `PEMENANG: <strong>${winTeam.name.toUpperCase()}</strong>`;
            el.roundBadge.textContent = 'HASIL AKHIR';
            el.roundBadge.className = 'l1-round-tag is-ft';
            el.activeIndicatorA.classList.remove('active');
            el.activeIndicatorB.classList.remove('active');
            el.upNextReadout.innerHTML = `STATUS: <strong>FULL TIME (${winTeam.abbr})</strong>`;
        } else {
            const turnTeam = currentTurn.team === 'A' ? match.teamA : match.teamB;
            el.uclTurnPill.innerHTML = `${isSuddenDeath ? '<span style="color:#ff6b6b">SUDDEN DEATH</span>' : '<span>ON THE SPOT</span>'}<strong>${turnTeam.abbr}</strong><span>KICK ${currentTurn.kickerNumber}</span>`;
            el.ligaTurnBanner.innerHTML = `GILIRAN: <strong>${turnTeam.name.toUpperCase()}</strong> — PENENDANG ${currentTurn.kickerNumber}`;
            el.roundBadge.textContent = isSuddenDeath ? 'SUDDEN DEATH' : `BABAK 1-${regKicks}`;
            el.roundBadge.className = 'l1-round-tag' + (isSuddenDeath ? ' is-sd' : '');
            el.activeIndicatorA.classList.toggle('active', currentTurn.team === 'A');
            el.activeIndicatorB.classList.toggle('active', currentTurn.team === 'B');
            el.upNextReadout.innerHTML = `BERIKUTNYA: <strong>${turnTeam.abbr} — KICK ${currentTurn.kickerNumber}</strong>`;
        }

        el.btnGoal.disabled = Boolean(match.winner);
        el.btnMiss.disabled = Boolean(match.winner);
        el.btnUndo.disabled = totalKicks === 0;
        el.btnResetMatch.disabled = totalKicks === 0 && match.clock.phase === 'PRE';
        if (el.btnSkipLiveMatch) el.btnSkipLiveMatch.disabled = Boolean(match.winner);

        const lockFirst = totalKicks > 0;
        const activeClass = isUCL ? ' active-ucl' : ' active-liga1';
        el.btnFirstA.disabled = lockFirst;
        el.btnFirstB.disabled = lockFirst;
        el.btnFirstA.className = 'seg-btn' + (match.firstTeam === 'A' ? activeClass : '');
        el.btnFirstB.className = 'seg-btn' + (match.firstTeam === 'B' ? activeClass : '');

        el.ledgerTitle.textContent = 'SHOOTOUT LEDGER';
        el.historyCount.textContent = `${totalKicks} ${totalKicks === 1 ? 'KICK' : 'KICKS'}`;
        renderPenaltyLedger(match, regKicks);
    }

    function renderPenaltyLedger(match, regKicks) {
        const rounds = Math.max(match.kicksA.length, match.kicksB.length);
        if (rounds === 0) {
            el.ledgerBody.innerHTML = `<tr><td colspan="3" class="ledger-empty">MENUNGGU TENDANGAN PERTAMA — TEKAN GOL (G) ATAU GAGAL (X)</td></tr>`;
            return;
        }
        const rows = [];
        for (let r = rounds - 1; r >= 0; r--) {
            const a = match.kicksA[r];
            const b = match.kicksB[r];
            const isSD = r >= regKicks;
            const fmt = (val) => val === true
                ? `<span class="ledger-mark goal">O &nbsp;GOAL</span>`
                : (val === false ? `<span class="ledger-mark miss">X &nbsp;MISS</span>` : `<span class="ledger-mark pending">—</span>`);
            rows.push(`<tr class="${isSD ? 'is-sd' : ''}"><td class="ledger-round">${isSD ? `SD${r - regKicks + 1}` : `#${r + 1}`}</td><td>${fmt(a)}</td><td>${fmt(b)}</td></tr>`);
        }
        el.ledgerBody.innerHTML = rows.join('');
    }

    /* ==========================================================================
       LIVE STANDINGS ("AS IT STANDS") & STADIUM SFX / CHANT SOUNDBOARD
       ========================================================================== */
    function getLiveStandingsContext(match) {
        if (!match) return null;
        if (match.scope === 'league' && tournament.league) {
            return {
                title: 'LIVE KLASEMEN',
                teams: tournament.league.teams,
                fixtures: tournament.league.fixtures,
                qualCount: 1,
                isLeague: true,
            };
        }
        if (match.scope === 'group' && tournament.groups) {
            const g = tournament.groups.find((grp) => grp.id === match.groupId);
            if (!g) return null;
            return {
                title: `LIVE ${g.name}`,
                teams: g.teams,
                fixtures: g.fixtures,
                qualCount: tournament.qualifyPerGroup || 2,
                isLeague: false,
            };
        }
        return null;
    }

    function formatRankDeltaHTML(delta) {
        if (delta > 0) return `<span class="rank-delta-up">▲${delta}</span>`;
        if (delta < 0) return `<span class="rank-delta-down">▼${Math.abs(delta)}</span>`;
        return `<span class="rank-delta-flat">—</span>`;
    }

    function buildCompactOverlaySlice(rows) {
        if (rows.length <= 6) {
            return rows.map((row) => ({ type: 'row', row }));
        }
        const indices = new Set([0]);
        rows.forEach((r, idx) => {
            if (r.isPlaying) {
                indices.add(idx);
                if (idx > 0) indices.add(idx - 1);
                if (idx < rows.length - 1) indices.add(idx + 1);
            }
        });
        let sorted = Array.from(indices).sort((a, b) => a - b);
        // Keep overlay crisp (max 6 rows): prioritize #1 + playing teams
        if (sorted.length > 6) {
            const priority = new Set([0]);
            rows.forEach((r, idx) => { if (r.isPlaying) priority.add(idx); });
            for (const idx of sorted) {
                if (priority.size >= 6) break;
                priority.add(idx);
            }
            sorted = Array.from(priority).sort((a, b) => a - b);
        }
        const result = [];
        let prev = -1;
        sorted.forEach((idx) => {
            if (prev !== -1 && idx - prev > 1) {
                result.push({ type: 'gap' });
            }
            result.push({ type: 'row', row: rows[idx] });
            prev = idx;
        });
        return result;
    }

    function renderLiveStandings(match) {
        const ctx = getLiveStandingsContext(match);
        const isUCL = tournament.theme === 'ucl';
        const activeClass = isUCL ? ' active-ucl' : ' active-liga1';

        // Ledger tabs are always visible (TIMELINE + FORMASI always; LIVE KLASEMEN in League/Group)
        el.ledgerModeTabs.classList.remove('hidden');
        el.ledgerTitle.classList.add('hidden');
        el.btnTabLiveStandings.classList.toggle('hidden', !ctx);

        if (!ctx && ui.ledgerTab === 'standings') {
            ui.ledgerTab = 'timeline';
        }

        const showTimeline = ui.ledgerTab === 'timeline';
        const showStandings = ui.ledgerTab === 'standings' && Boolean(ctx);
        const showFormation = ui.ledgerTab === 'formation';
        const showChant = ui.ledgerTab === 'chant';

        el.btnTabTimeline.className = 'seg-btn' + (showTimeline ? activeClass : '');
        el.btnTabLiveStandings.className = 'seg-btn' + (showStandings ? activeClass : '') + (!ctx ? ' hidden' : '');
        if (el.btnTabFormation) el.btnTabFormation.className = 'seg-btn' + (showFormation ? activeClass : '');
        if (el.btnTabChant) el.btnTabChant.className = 'seg-btn' + (showChant ? activeClass : '');

        el.ledgerTimelinePane.classList.toggle('hidden', !showTimeline);
        el.ledgerStandingsPane.classList.toggle('hidden', !showStandings);
        if (el.ledgerFormationPane) el.ledgerFormationPane.classList.toggle('hidden', !showFormation);
        if (el.ledgerChantPane) el.ledgerChantPane.classList.toggle('hidden', !showChant);

        if (showFormation) {
            renderInlineFormation(match);
        }

        if (!ctx) {
            el.btnToggleLiveTableOverlay.classList.add('hidden');
            el.liveStandingsOverlay.classList.remove('visible');
            return;
        }

        const rows = LE.computeLiveStandings(ctx.teams, ctx.fixtures, match);

        el.btnToggleLiveTableOverlay.classList.remove('hidden');
        el.btnToggleLiveTableOverlay.classList.toggle('is-pinned', ui.liveOverlayPinned);
        el.btnToggleLiveTableOverlay.innerHTML = ui.liveOverlayPinned
            ? '<span>LIVE TABLE: ON</span>'
            : '<span>LIVE TABLE TV</span>';

        if (showStandings) {
            el.historyCount.textContent = match.completed ? 'FINAL TABLE' : 'AS IT STANDS';
        }

        // Full scrollable live standings in operator deck
        el.liveStandingsBody.innerHTML = rows.map((r) => {
            const zoneCls = ctx.isLeague
                ? (r.rank === 1 ? 'champ-zone' : '')
                : (r.rank <= ctx.qualCount ? 'qual-zone' : '');
            const playCls = r.isPlaying ? 'live-row-playing' : '';
            const gdStr = r.gd > 0 ? `+${r.gd}` : `${r.gd}`;
            const ptsChip = r.isProvisional && r.livePtsGain > 0
                ? `<span class="live-pts-gain">+${r.livePtsGain}</span>`
                : '';
            const liveTag = r.isProvisional ? `<span class="live-team-tag">LIVE</span>` : '';
            const badgeHtml = r.team.badge
                ? `<img class="live-team-badge" src="${r.team.badge}" alt="" loading="lazy" onerror="this.style.display='none'">`
                : '';
            return `
                <tr class="${zoneCls} ${playCls}">
                    <td class="col-pos">${r.rank}</td>
                    <td class="col-delta">${formatRankDeltaHTML(r.rankDelta)}</td>
                    <td>
                        <div class="live-team-cell is-clickable-club" data-club-profile="${r.team.name.replace(/"/g, '&quot;')}" style="cursor:pointer;" title="Klik untuk lihat statistik &amp; skuad ${r.team.name.replace(/"/g, '&quot;')}">
                            <span class="live-team-bar" style="background:${r.team.color}"></span>
                            ${badgeHtml}
                            <span class="live-team-name">${r.team.name}</span>
                            ${liveTag}
                        </div>
                    </td>
                    <td class="col-num">${r.played}</td>
                    <td class="col-num">${gdStr}</td>
                    <td class="col-pts live-pts-val">${r.pts}${ptsChip}</td>
                </tr>
            `;
        }).join('');

        // Broadcast On-Screen Overlay ("AS IT STANDS")
        el.liveTableOverlayTitle.textContent = match.completed ? `${ctx.title} // FT` : `${ctx.title} // LIVE`;
        const slice = buildCompactOverlaySlice(rows);
        el.liveTableOverlayBody.innerHTML = slice.map((item) => {
            if (item.type === 'gap') {
                return `<tr class="live-row-gap"><td colspan="6">• • •</td></tr>`;
            }
            const r = item.row;
            const playCls = r.isPlaying ? 'live-row-playing' : '';
            const gdStr = r.gd > 0 ? `+${r.gd}` : `${r.gd}`;
            const ptsChip = r.isProvisional && r.livePtsGain > 0
                ? `<span class="live-pts-gain">+${r.livePtsGain}</span>`
                : '';
            const ovBadge = r.team.badge
                ? `<img class="live-team-badge" src="${r.team.badge}" alt="" loading="lazy" onerror="this.style.display='none'">`
                : '';
            return `
                <tr class="${playCls}">
                    <td>${r.rank}</td>
                    <td>${formatRankDeltaHTML(r.rankDelta)}</td>
                    <td>
                        <div class="live-team-cell">
                            <span class="live-team-bar" style="background:${r.team.color}"></span>
                            ${ovBadge}
                            <span class="live-team-name">${r.team.name}</span>
                        </div>
                    </td>
                    <td>${r.played}</td>
                    <td>${gdStr}</td>
                    <td class="live-pts-val">${r.pts}${ptsChip}</td>
                </tr>
            `;
        }).join('');

        const shouldShowOverlay = (ui.liveOverlayPinned || ui.liveOverlayAutoVisible) && !match.completed;
        el.liveStandingsOverlay.classList.toggle('visible', shouldShowOverlay);
    }

    function flashLiveStandingsOverlay(match) {
        if (!getLiveStandingsContext(match)) return;
        ui.liveOverlayAutoVisible = true;
        if (ui.liveOverlayAutoTimer) clearTimeout(ui.liveOverlayAutoTimer);
        ui.liveOverlayAutoTimer = setTimeout(() => {
            ui.liveOverlayAutoVisible = false;
            const active = getActiveMatch();
            if (active && ui.view === 'stadium') {
                const shouldStay = ui.liveOverlayPinned && !active.completed;
                el.liveStandingsOverlay.classList.toggle('visible', shouldStay);
            }
        }, 6500);
    }

    function syncAudioButtonUI() {
        const on = Boolean(audio.enabled);
        el.btnAudioToggle.classList.toggle('audio-on', on);
        el.audioLabel.textContent = on ? 'ON' : 'OFF';
    }

    function renderSfxChantBar(match) {
        if (!el.sfxChantChips) return;
        const chants = audio.getChantList();
        const activeId = audio.getActiveChantId();
        const nameA = (match && match.teamA ? match.teamA.name : '').toLowerCase();
        const nameB = (match && match.teamB ? match.teamB.name : '').toLowerCase();

        el.sfxChantChips.innerHTML = '';

        // Random Chant button (shuffles full-length chants; waits until each finishes)
        const isRandomActive = audio.isRandomChantLoopActive();
        const randBtn = document.createElement('button');
        randBtn.type = 'button';
        randBtn.className = 'sfx-chip is-random' + (isRandomActive ? ' is-playing' : '');
        randBtn.textContent = isRandomActive ? '■ RANDOM ON' : '↻ RANDOM';
        randBtn.title = isRandomActive
            ? 'Mode random aktif (ganti otomatis setelah chant selesai) — klik untuk stop'
            : 'Putar chant stadion secara acak (tunggu selesai baru ganti)';
        randBtn.addEventListener('click', () => {
            audio.playRandomChant();
            syncAudioButtonUI();
            renderSfxChantBar(getActiveMatch());
        });
        el.sfxChantChips.appendChild(randBtn);

        const isMatchedTeam = (c) => {
            const keys = Array.isArray(c.teamMatches) && c.teamMatches.length
                ? c.teamMatches
                : (c.teamMatch ? [c.teamMatch] : []);
            return keys.some((k) => nameA.includes(k) || nameB.includes(k));
        };

        // Put team-matching chants first so relevant club chants are immediately reachable
        const orderedChants = chants.slice().sort((a, b) => {
            const ma = isMatchedTeam(a) ? 0 : 1;
            const mb = isMatchedTeam(b) ? 0 : 1;
            return ma - mb;
        });

        orderedChants.forEach((c) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            const isPlaying = activeId === c.id;
            const isTeamMatch = isMatchedTeam(c);
            btn.className = 'sfx-chip' + (isPlaying ? ' is-playing' : '') + (isTeamMatch ? ' is-team-match' : '');
            btn.textContent = isPlaying ? `■ ${c.short}` : `▶ ${c.short}`;
            btn.title = c.label;
            btn.addEventListener('click', () => {
                audio.playChant(c.id);
                syncAudioButtonUI();
                renderSfxChantBar(getActiveMatch());
            });
            el.sfxChantChips.appendChild(btn);
        });

        el.btnStopChant.classList.toggle('hidden', !activeId);
    }

    function renderAll() {
        renderHeader();
        if (ui.view === 'lobby') renderLobby();
        else if (ui.view === 'league') renderLeagueOrGroups();
        else if (ui.view === 'bracket') renderBracket();
        else if (ui.view === 'stats') renderStatsView();
        else renderStadium();
    }

    /* ==========================================================================
       LIVE MATCH CLOCK & GOAL ACTIONS
       ========================================================================== */
    function startClock() {
        const match = getActiveMatch();
        if (!match || match.completed) return;
        const clk = match.clock;

        if (clk.phase === 'PRE') {
            clk.phase = '1ST';
            clk.elapsedSec = 0;
            audio.playKickoffWhistle();
        } else if (clk.phase === 'HT') {
            clk.phase = '2ND';
            clk.elapsedSec = 0;
            audio.playKickoffWhistle();
        } else if (clk.phase === 'ET_HT') {
            clk.phase = 'ET2';
            clk.elapsedSec = 0;
            audio.playKickoffWhistle();
        }

        if (!ME.isClockPlayablePhase(clk.phase)) return;
        ui.clockRunning = true;
        ui.lastTickMs = performance.now();

        if (ui.clockInterval) clearInterval(ui.clockInterval);
        ui.clockInterval = setInterval(() => {
            const active = getActiveMatch();
            if (!active || !ui.clockRunning || ui.view !== 'stadium') {
                stopClock();
                return;
            }
            const now = performance.now();
            const dt = (now - ui.lastTickMs) / 1000;
            ui.lastTickMs = now;

            active.clock.elapsedSec += dt;
            const dur = ME.getPhaseTotalRealDurationSec(active.clock);
            if (active.clock.elapsedSec >= dur) {
                active.clock.elapsedSec = dur;
                stopClock();
                advanceMatchPhase(active);
                return;
            }
            // Fast lightweight clock DOM refresh
            const bc = ME.formatBroadcastClock(active.clock);
            const rem = ME.formatRealCountdown(active.clock);
            el.uclClockTime.textContent = bc;
            el.deskFootballClock.textContent = bc;
            el.deskRealCountdown.textContent = rem;
            el.roundBadge.textContent = `${ME.getPhaseBadgeText(active.clock.phase)} ${bc}`;
        }, 120);

        BE.saveTournament(tournament);
        renderStadium();
    }

    function advanceMatchPhase(match) {
        stopClock();
        const clk = match.clock;
        if (clk.phase === '1ST') {
            clk.phase = 'HT';
            clk.addedMinutes = 0;
            audio.playHalfTimeWhistle();
            BE.saveTournament(tournament);
            renderStadium();
            return;
        }
        if (clk.phase === 'HT') {
            startClock();
            return;
        }
        if (clk.phase === '2ND') {
            clk.addedMinutes = 0;
            handleRegulationFullTime(match);
            return;
        }
        if (clk.phase === 'ET1') {
            clk.phase = 'ET_HT';
            clk.addedMinutes = 0;
            audio.playHalfTimeWhistle();
            BE.saveTournament(tournament);
            renderStadium();
            return;
        }
        if (clk.phase === 'ET_HT') {
            startClock();
            return;
        }
        if (clk.phase === 'ET2') {
            el.btnNextPhase.dataset.afterEt = '1';
            handleRegulationFullTime(match, true);
        }
    }

    function handleRegulationFullTime(match, afterET = false) {
        const clk = match.clock;
        audio.playFullTimeWhistle();

        // League or Group match: draws are allowed!
        if (match.scope === 'league' || match.scope === 'group') {
            clk.phase = 'FT';
            match.completed = true;
            if (clk.scoreA > clk.scoreB) {
                match.winner = 'A';
                match.winReason = `Menang ${clk.scoreA}-${clk.scoreB} di waktu normal`;
            } else if (clk.scoreB > clk.scoreA) {
                match.winner = 'B';
                match.winReason = `Menang ${clk.scoreB}-${clk.scoreA} di waktu normal`;
            } else {
                match.winner = 'DRAW';
                match.winReason = `Berakhir imbang ${clk.scoreA}-${clk.scoreB} (+1 poin masing-masing)`;
            }
            ui.victoryDismissed = false;
            BE.saveTournament(tournament);
            renderStadium();
            return;
        }

        // Knockout 2-Leg: finishing Leg 1 moves cleanly to Leg 2!
        if (match.twoLeg && match.currentLeg === 1) {
            match.leg1 = {
                scoreA: clk.scoreA,
                scoreB: clk.scoreB,
                goals: [...clk.goals],
                completed: true,
            };
            match.currentLeg = 2;
            match.clock = ME.createMatchClockState(tournament.halfMinutes);
            triggerStageReaction(true, `LEG 1 SELESAI (${match.leg1.scoreA}-${match.leg1.scoreB}) — SIAP LEG 2`, 'LEG 1 FT');
            BE.saveTournament(tournament);
            renderStadium();
            return;
        }

        // Knockout Decider (1-Leg OR Leg 2)
        if (match.twoLeg && match.currentLeg === 2) {
            match.leg2 = {
                scoreA: clk.scoreA,
                scoreB: clk.scoreB,
                goals: [...clk.goals],
                completed: true,
            };
        }

        const agg = BE.getTieAggregate(match);
        if (agg.aggA !== agg.aggB) {
            clk.phase = 'FT';
            match.completed = true;
            match.winner = agg.aggA > agg.aggB ? 'A' : 'B';
            match.winReason = match.twoLeg
                ? `Menang agregat ${agg.aggA}-${agg.aggB} (Leg 1: ${match.leg1.scoreA}-${match.leg1.scoreB}, Leg 2: ${match.leg2.scoreA}-${match.leg2.scoreB})`
                : (afterET ? `Menang ${agg.aggA}-${agg.aggB} setelah Extra Time` : `Menang ${agg.aggA}-${agg.aggB} di waktu normal`);
            BE.syncProgression(tournament, match.id);
            ui.victoryDismissed = false;
            BE.saveTournament(tournament);
            renderStadium();
            return;
        }

        // Tied in Knockout! Show Extra Time / Penalty Shootout decider bar
        clk.phase = 'FT_DECIDE';
        BE.saveTournament(tournament);
        renderStadium();
    }

    function recordMatchGoal(side) {
        const match = getActiveMatch();
        if (!match || match.completed || isPenaltyPhaseActive(match)) return;
        const clk = match.clock;
        if (clk.phase === 'PRE') {
            clk.phase = '1ST';
            clk.elapsedSec = 1;
        }
        if (!ME.isClockPlayablePhase(clk.phase)) return;

        const { minute, addedMin } = ME.getGoalTimeStamp(clk);
        const typedScorer = (el.inputGoalScorer.value || '').trim();
        const team = side === 'A' ? match.teamA : match.teamB;
        const customLin = match.lineups && match.lineups[side] ? match.lineups[side] : null;
        const scorer = typedScorer || (CDB ? CDB.pickRandomScorer(team, customLin) : '');
        const assist = CDB ? CDB.pickRandomAssist(team, scorer, customLin) : '';
        const goalObj = { team: side, minute, addedMin, phase: clk.phase, scorer, assist };
        clk.goals.push(goalObj);
        if (side === 'A') clk.scoreA++;
        else clk.scoreB++;
        el.inputGoalScorer.value = '';

        BE.saveTournament(tournament);
        const minTxt = ME.formatGoalMinute(goalObj);
        const subText = scorer
            ? `${team.abbr} // ${scorer.toUpperCase()} ${minTxt}`
            : `${team.abbr} // ${minTxt} (${ME.getPhaseBadgeText(clk.phase)})`;
        triggerStageReaction(true, subText, 'GOAL');
        audio.playGoal(false, team);
        if (match.scope === 'league' || match.scope === 'group') {
            flashLiveStandingsOverlay(match);
        }
        renderStadium();
    }

    function undoLastAction() {
        const match = getActiveMatch();
        if (!match) return;

        if (!isPenaltyPhaseActive(match)) {
            if (!match.clock.goals.length || match.completed) return;
            const last = match.clock.goals.pop();
            if (last.team === 'A') match.clock.scoreA = Math.max(0, match.clock.scoreA - 1);
            else match.clock.scoreB = Math.max(0, match.clock.scoreB - 1);
            BE.saveTournament(tournament);
            if (match.scope === 'league' || match.scope === 'group') {
                flashLiveStandingsOverlay(match);
            }
            renderStadium();
            return;
        }

        if (!match.history.length) return;
        const last = match.history.pop();
        if (last.team === 'A') match.kicksA.pop();
        else match.kicksB.pop();

        const hadWinner = Boolean(match.winner);
        match.winner = null;
        match.completed = false;
        match.winReason = '';
        ui.victoryDismissed = false;
        if (hadWinner && match.scope === 'knockout') BE.syncProgression(tournament, match.id);
        BE.saveTournament(tournament);
        renderStadium();
    }

    function recordPenaltyKick(scored) {
        const match = getActiveMatch();
        if (!match || match.winner || !isPenaltyPhaseActive(match)) return;

        const turn = SE.getCurrentTurn(match);
        const teamObj = turn.team === 'A' ? match.teamA : match.teamB;
        if (turn.team === 'A') match.kicksA.push(scored);
        else match.kicksB.push(scored);
        match.history.push({ team: turn.team, round: turn.kickerNumber, scored });

        const result = SE.evaluateOutcome(match.kicksA, match.kicksB, tournament.regularKicks || 5);
        const isMatchWinner = Boolean(result.winner);
        if (isMatchWinner) {
            match.winner = result.winner;
            match.completed = true;
            match.winReason = result.reason;
            ui.victoryDismissed = false;
            if (match.scope === 'knockout') BE.syncProgression(tournament, match.id);
        }

        BE.saveTournament(tournament);
        triggerStageReaction(scored, `${teamObj.abbr} // KICK ${turn.kickerNumber}`);
        if (scored) audio.playGoal(isMatchWinner, teamObj);
        else audio.playMiss(isMatchWinner);
        renderStadium();
    }

    function resetActiveMatch() {
        const match = getActiveMatch();
        if (!match) return;
        stopClock();
        el.btnNextPhase.dataset.afterEt = '0';
        BE.resetMatchProgress(match, tournament.halfMinutes);
        if (match.scope === 'knockout') BE.syncProgression(tournament, match.id);
        ui.victoryDismissed = false;
        BE.saveTournament(tournament);
        renderStadium();
    }

    /* ==========================================================================
       3-STEP TOURNAMENT WIZARD LOGIC
       ========================================================================== */
    function formatStructureNote(d) {
        if (d.mode === 'league') {
            const matches = d.size * (d.size - 1) / 2 * (d.homeAwayLeague ? 2 : 1);
            return `${d.size} TIM → LIGA ${d.homeAwayLeague ? '2 PUTARAN' : '1 PUTARAN'} (${matches} MATCH)`;
        }
        if (d.mode === 'group_knockout') {
            const koSize = d.groupCount * d.qualifyPerGroup + d.bestExtraCount;
            if (d.matchesPerTeam > 0) {
                if (d.groupCount === 1) {
                    return `${d.size} TIM → LEAGUE PHASE (${d.matchesPerTeam} LAGA/TIM) → TOP ${koSize} GUGUR`;
                }
                return `${d.size} TIM → ${d.groupCount} LIGA WILAYAH (${d.matchesPerTeam} LAGA/TIM) → ${koSize} TIM GUGUR`;
            }
            const perGrp = Math.floor(d.size / d.groupCount);
            const rem = d.size % d.groupCount;
            const grpSizeStr = rem === 0 ? `${perGrp} tim/grup` : `${perGrp}-${perGrp + 1} tim/grup`;
            const extraStr = d.bestExtraCount > 0
                ? ` + ${d.bestExtraCount} ${d.qualifyPerGroup === 1 ? 'RU' : 'P3'} terbaik`
                : '';
            return `${d.size} TIM → ${d.groupCount} GRUP (${grpSizeStr}) → ${koSize} TIM GUGUR (POS ${d.qualifyPerGroup === 1 ? '1' : '1-2'}${extraStr})`;
        }
        if (d.size === 1) return '1 TIM → SOLO SHOWCASE';
        if (d.size === 2) return '2 TIM → LANGSUNG FINAL (0 BYE)';
        const cap = BE.getBracketCapacity(d.size);
        const byes = cap - d.size;
        return byes === 0 ? `${d.size} TIM → BAGAN ${cap} SLOT PENUH` : `${d.size} TIM → BAGAN ${cap} SLOT (${byes} BYE OTOMATIS)`;
    }

    function buildUniqueDraftRoster(currentRoster, theme, maxCount = 48) {
        const result = [];
        const used = new Set();
        (currentRoster || []).forEach((t) => {
            if (!t) return;
            const key = t.name.toLowerCase();
            if (!used.has(key)) {
                used.add(key);
                result.push({ ...t });
            }
        });
        const defaults = CDB
            ? CDB.searchAllCompetitionTeams('', theme === 'liga1' ? 'bri_super_league' : null)
            : BE.getDefaultTeams(theme, maxCount);
        const extraDefaults = CDB ? CDB.searchAllCompetitionTeams('', null) : [];
        [...defaults, ...extraDefaults].forEach((t) => {
            if (result.length >= maxCount) return;
            const key = t.name.toLowerCase();
            if (!used.has(key)) {
                used.add(key);
                result.push({ ...t });
            }
        });
        return result;
    }

    function openWizardModal() {
        ui.wizardStep = 1;
        ui.templateTab = 'tournaments';
        ui.selectedTemplateId = null;
        ui.quotaBuilderOpen = false;
        const currentRoster = BE.getRoundZeroRoster(tournament);
        ui.draft = {
            mode: tournament.mode,
            theme: tournament.theme,
            broadcastSkin: getActiveSkin(tournament),
            logo: tournament.logo || '',
            playMode: tournament.playMode,
            halfMinutes: tournament.halfMinutes || 5,
            size: tournament.size,
            groupCount: tournament.groupCount || 2,
            qualifyPerGroup: tournament.qualifyPerGroup || 2,
            bestExtraCount: tournament.bestExtraCount || 0,
            twoLegKnockout: tournament.twoLegKnockout,
            homeAwayLeague: tournament.homeAwayLeague,
            allowExtraTime: tournament.allowExtraTime,
            includeThirdPlace: tournament.includeThirdPlace,
            regularKicks: tournament.regularKicks || 5,
            startEmpty: false,
            regionalSplit: Boolean(tournament.regionalSplit),
            tieBreaker: tournament.tieBreaker || 'h2h',
            matchesPerTeam: tournament.matchesPerTeam || 0,
            regulationsSummary: tournament.regulationsSummary || '',
            quotas: [],
            teams: buildUniqueDraftRoster(currentRoster, tournament.theme, 48),
        };
        el.inputTournamentName.value = tournament.name;
        renderWizard();
        openModal(el.tournamentModal);
    }

    function applyLeagueTemplate(leagueId) {
        const lg = CDB && CDB.getLeagueById(leagueId);
        if (!lg) return;
        const d = ui.draft;
        ui.selectedTemplateId = `league:${lg.id}`;
        ui.quotaBuilderOpen = false;

        d.mode = 'league';
        d.theme = lg.theme || 'ucl';
        d.broadcastSkin = CDB.getBroadcastSkinForPool(lg);
        d.logo = lg.logo || '';
        d.playMode = 'match';
        d.size = Math.min(48, lg.teams.length);
        d.homeAwayLeague = Boolean(lg.homeAway);
        d.twoLegKnockout = false;
        d.allowExtraTime = false;
        d.includeThirdPlace = false;
        d.startEmpty = false;
        d.regionalSplit = false;
        d.tieBreaker = 'gd';
        d.matchesPerTeam = 0;
        d.regulationsSummary = `${lg.name.toUpperCase()} • ${d.size} TIM • KOMPETISI PENUH 2 PUTARAN (HOME & AWAY)`;
        d.quotas = [{ leagueId: lg.id, count: d.size, offset: 0 }];
        d.teams = buildUniqueDraftRoster(
            lg.teams.map((t) => ({ ...t, sourceLeagueId: lg.id, country: lg.country })),
            d.theme,
            48
        );
        el.inputTournamentName.value = lg.name.toUpperCase();
        renderWizard();
    }

    function applyTournamentTemplate(tplId) {
        const tpl = CDB && CDB.getTournamentTemplateById(tplId);
        if (!tpl) return;
        const d = ui.draft;
        ui.selectedTemplateId = `tpl:${tpl.id}`;
        ui.quotaBuilderOpen = true;

        const clonedQuotas = tpl.quotas.map((q) => ({ ...q }));
        const total = clonedQuotas.reduce((sum, q) => sum + (q.count || 0), 0);
        const generated = CDB.buildTeamsFromQuotas(clonedQuotas, 48, {
            groupCount: tpl.groupCount || 4,
            regionalSplit: Boolean(tpl.regionalSplit),
        });

        d.mode = tpl.mode || 'group_knockout';
        d.theme = tpl.theme || 'ucl';
        d.broadcastSkin = CDB.getBroadcastSkinForTemplate(tpl);
        d.logo = tpl.logo || '';
        d.playMode = 'match';
        d.size = Math.max(4, Math.min(48, total || generated.length));
        d.groupCount = tpl.groupCount || 4;
        d.qualifyPerGroup = tpl.qualifyPerGroup || 2;
        d.bestExtraCount = tpl.bestExtraCount || 0;
        d.matchesPerTeam = tpl.matchesPerTeam || 0;
        d.regionalSplit = Boolean(tpl.regionalSplit);
        d.tieBreaker = tpl.tieBreaker || (d.matchesPerTeam > 0 ? 'gd' : 'h2h');
        d.regulationsSummary = tpl.regulationsSummary || tpl.desc || '';
        d.twoLegKnockout = Boolean(tpl.twoLegKnockout);
        d.homeAwayLeague = Boolean(tpl.homeAwayLeague);
        d.allowExtraTime = Boolean(tpl.allowExtraTime);
        d.includeThirdPlace = Boolean(tpl.includeThirdPlace);
        d.startEmpty = false;
        d.quotas = clonedQuotas;
        d.teams = buildUniqueDraftRoster(generated, d.theme, 48);
        el.inputTournamentName.value = tpl.name;
        renderWizard();
    }

    function buildCompetitionLogoHTML(logoUrl, fallbackText, sizeClass = 'comp-logo-box') {
        const abbr = (fallbackText || 'LG').replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase();
        if (logoUrl) {
            return `<span class="${sizeClass}"><img src="${logoUrl}" alt="" loading="lazy" onerror="this.outerHTML='<span class=\\'comp-logo-fb\\'>${abbr}</span>'"></span>`;
        }
        return `<span class="${sizeClass}"><span class="comp-logo-fb">${abbr}</span></span>`;
    }

    function renderTemplateBrowser() {
        if (!CDB || !el.templateCardsGrid) return;
        const isUCL = ui.draft.theme === 'ucl';
        const activeClass = isUCL ? ' active-ucl' : ' active-liga1';

        el.templateBrowserTabs.querySelectorAll('button').forEach((b) => {
            b.className = 'seg-btn' + (b.dataset.tplTab === ui.templateTab ? activeClass : '');
        });

        const isCustomTab = ui.templateTab === 'custom';
        el.templateCardsGrid.classList.toggle('hidden', isCustomTab);
        if (el.customModeSection) el.customModeSection.classList.toggle('hidden', !isCustomTab);
        if (el.templateRegBanner) {
            const reg = !isCustomTab ? (ui.draft.regulationsSummary || '') : '';
            el.templateRegBanner.classList.toggle('hidden', !reg);
            if (reg) el.templateRegBanner.textContent = `REGULASI: ${reg}`;
        }
        if (isCustomTab) return;

        el.templateCardsGrid.innerHTML = '';
        if (ui.templateTab === 'leagues') {
            CDB.getAllLeagues().forEach((lg) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                const sel = ui.selectedTemplateId === `league:${lg.id}`;
                btn.className = 'template-card is-tile' + (sel ? ' selected' : '');
                btn.title = `${lg.name} — ${lg.short} (${lg.teams.length} Tim)`;
                btn.innerHTML = `
                    <span class="template-tile-pill">${lg.teams.length} TIM</span>
                    ${buildCompetitionLogoHTML(lg.logo, lg.short || lg.name, 'comp-logo-box lg')}
                    <span class="template-tile-name">${lg.name}</span>
                    <span class="template-tile-sub">${lg.country}</span>
                `;
                btn.addEventListener('click', () => applyLeagueTemplate(lg.id));
                el.templateCardsGrid.appendChild(btn);
            });
        } else {
            const wantNational = ui.templateTab === 'national';
            CDB.getAllTournamentTemplates()
                .filter((tpl) => (wantNational ? tpl.category === 'national' : tpl.category !== 'national'))
                .forEach((tpl) => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    const sel = ui.selectedTemplateId === `tpl:${tpl.id}`;
                    const totalSlots = tpl.quotas.reduce((s, q) => s + q.count, 0);
                    const pillTxt = tpl.matchesPerTeam > 0
                        ? `${totalSlots} TIM • ${tpl.matchesPerTeam} LAGA`
                        : (tpl.mode === 'league'
                            ? `${totalSlots} TIM • LIGA`
                            : `${totalSlots} TIM • ${tpl.groupCount}G`);
                    const subTxt = tpl.confederation
                        ? tpl.confederation
                        : (tpl.matchesPerTeam > 0
                            ? (tpl.regionalSplit ? 'WEST / EAST LIGA' : 'LEAGUE PHASE')
                            : (tpl.regionalSplit ? 'WEST / EAST' : (tpl.theme === 'liga1' ? 'INDONESIA' : 'UEFA')));
                    btn.className = 'template-card is-tile' + (sel ? ' selected' : '');
                    btn.title = tpl.desc;
                    btn.innerHTML = `
                        <span class="template-tile-pill">${pillTxt}</span>
                        ${buildCompetitionLogoHTML(tpl.logo, tpl.short, 'comp-logo-box lg')}
                        <span class="template-tile-name">${tpl.short}</span>
                        <span class="template-tile-sub">${subTxt}</span>
                    `;
                    btn.addEventListener('click', () => applyTournamentTemplate(tpl.id));
                    el.templateCardsGrid.appendChild(btn);
                });
        }
        // Show official regulations summary banner when a template is selected
        if (el.templateRegBanner) {
            const reg = ui.draft.regulationsSummary || '';
            el.templateRegBanner.classList.toggle('hidden', !reg);
            if (reg) el.templateRegBanner.textContent = `REGULASI: ${reg}`;
        }
    }

    function renderQuotaBuilder() {
        if (!CDB || !el.quotaBuilderBox) return;
        const d = ui.draft;
        el.quotaBuilderBox.classList.toggle('hidden', !ui.quotaBuilderOpen);
        el.btnToggleQuotaBuilder.classList.toggle('is-active', ui.quotaBuilderOpen);
        if (!ui.quotaBuilderOpen) return;

        if (!d.quotas || !d.quotas.length) {
            d.quotas = [
                { leagueId: 'bri_super_league', count: Math.min(4, d.size), offset: 0 },
                { leagueId: 'liga_jepang', count: Math.max(0, Math.min(4, d.size - 4)), offset: 0 },
            ].filter((q) => q.count > 0);
        }

        const total = d.quotas.reduce((s, q) => s + (q.count || 0), 0);
        el.quotaBuilderTotal.textContent = `TOTAL KUOTA: ${total} / 48 TIM`;
        el.quotaBuilderTotal.style.color = total > 48 ? '#ff6b6b' : (total < 2 ? '#f5b800' : '#5ef296');
        el.btnApplyQuotas.disabled = total < 2 || total > 48;

        // Populate "Add League / Association" dropdown with ALL 33 pools (14 leagues + 19 AFC/UEFA MAs)
        const usedIds = new Set(d.quotas.map((q) => q.leagueId));
        const available = CDB.getAllPools().filter((lg) => !usedIds.has(lg.id));
        el.selectAddQuotaLeague.innerHTML = available.length
            ? available.map((lg) => `<option value="${lg.id}">${lg.name} (${lg.country})</option>`).join('')
            : '<option value="">Semua liga/asosiasi sudah ada</option>';
        el.btnAddQuotaLeague.disabled = available.length === 0;

        el.quotaRowsList.innerHTML = '';
        d.quotas.forEach((q, idx) => {
            const lg = CDB.getLeagueById(q.leagueId);
            if (!lg) return;
            const row = document.createElement('div');
            row.className = 'quota-row';
            row.innerHTML = `
                <div class="quota-row-left">
                    ${buildCompetitionLogoHTML(lg.logo, lg.short || lg.country, 'comp-logo-box sm')}
                    <div class="quota-row-info">
                        <span class="quota-row-name">${lg.name}</span>
                        <span class="quota-row-country">${lg.country} (maks ${lg.teams.length})</span>
                    </div>
                </div>
                <div class="quota-row-controls">
                    <button type="button" class="stepper-btn q-minus" aria-label="Kurangi">-</button>
                    <span class="quota-row-val">${q.count}</span>
                    <button type="button" class="stepper-btn q-plus" aria-label="Tambah">+</button>
                    <button type="button" class="quota-row-del" title="Hapus liga ini">&times;</button>
                </div>
            `;
            row.querySelector('.q-minus').addEventListener('click', () => {
                if (q.count > 0) { q.count--; renderQuotaBuilder(); }
            });
            row.querySelector('.q-plus').addEventListener('click', () => {
                if (q.count < lg.teams.length && total < 48) { q.count++; renderQuotaBuilder(); }
            });
            row.querySelector('.quota-row-del').addEventListener('click', () => {
                d.quotas.splice(idx, 1);
                renderQuotaBuilder();
            });
            el.quotaRowsList.appendChild(row);
        });
    }

    function applyDraftQuotas() {
        if (!CDB) return;
        const d = ui.draft;
        const activeQuotas = (d.quotas || []).filter((q) => q.count > 0);
        const generated = CDB.buildTeamsFromQuotas(activeQuotas, 48, {
            groupCount: d.mode === 'group_knockout' ? d.groupCount : 0,
            regionalSplit: Boolean(d.regionalSplit),
        });
        if (!generated.length) return;
        d.size = Math.max(d.mode === 'league' ? 3 : (d.mode === 'group_knockout' ? 4 : 1), Math.min(48, generated.length));
        d.teams = buildUniqueDraftRoster(generated, d.theme, 48);
        renderWizard();
    }

    function renderWizard() {
        const d = ui.draft;
        const activeClass = d.theme === 'ucl' ? ' active-ucl' : ' active-liga1';

        // Clamp size & flexible group settings (up to 48 teams, 1-12 groups)
        const minSize = d.mode === 'league' ? 3 : (d.mode === 'group_knockout' ? 4 : 1);
        if (d.size < minSize) d.size = minSize;
        if (d.size > 48) d.size = 48;

        const minGroups = d.matchesPerTeam > 0 ? 1 : 2;
        const maxGroups = Math.min(12, Math.max(minGroups, Math.floor(d.size / 2)));
        if (d.groupCount > maxGroups) d.groupCount = maxGroups;
        if (d.groupCount < minGroups) d.groupCount = minGroups;

        const minGroupSize = Math.floor(d.size / d.groupCount);
        if (d.matchesPerTeam === 0 && minGroupSize < 2) d.qualifyPerGroup = 1;
        const maxExtra = (d.matchesPerTeam === 0 && minGroupSize > d.qualifyPerGroup) ? d.groupCount : 0;
        if (d.bestExtraCount > maxExtra) d.bestExtraCount = maxExtra;
        if (d.bestExtraCount < 0) d.bestExtraCount = 0;

        // Step pills & panes
        el.wizardSteps.querySelectorAll('.wizard-step-pill').forEach((p) => {
            const s = Number(p.dataset.step);
            p.classList.toggle('active', s === ui.wizardStep);
            p.classList.toggle('done', s < ui.wizardStep);
        });
        el.wizardStep1.classList.toggle('hidden', ui.wizardStep !== 1);
        el.wizardStep2.classList.toggle('hidden', ui.wizardStep !== 2);
        el.wizardStep3.classList.toggle('hidden', ui.wizardStep !== 3);

        el.btnWizardPrev.classList.toggle('hidden', ui.wizardStep === 1);
        el.btnWizardNext.classList.toggle('hidden', ui.wizardStep === 3);
        el.btnWizardSubmit.classList.toggle('hidden', ui.wizardStep !== 3);

        // Step 1
        el.modeCardsGrid.querySelectorAll('.mode-card').forEach((c) => {
            c.classList.toggle('selected', c.dataset.mode === d.mode);
        });
        el.wizardThemeSelector.querySelectorAll('button').forEach((b) => {
            b.className = 'seg-btn' + (b.dataset.theme === d.theme ? activeClass : '');
        });
        if (el.wizardSkinSelect) el.wizardSkinSelect.value = d.broadcastSkin || 'ucl';
        if (ui.wizardStep === 1) renderTemplateBrowser();

        // Step 2
        const isPureKO = d.mode === 'knockout';
        if (!isPureKO) d.playMode = 'match';
        el.playModeSelector.querySelectorAll('button').forEach((b) => {
            b.disabled = !isPureKO && b.dataset.play === 'penalties';
            b.className = 'seg-btn' + (b.dataset.play === d.playMode ? activeClass : '');
        });

        el.halfDurationBox.classList.toggle('hidden', d.playMode === 'penalties');
        el.inputHalfMinutes.value = d.halfMinutes;
        const perMin = (45 / d.halfMinutes).toFixed(1).replace(/\.0$/, '');
        el.halfScaleHint.textContent = `${d.halfMinutes} menit real = 45 menit bola (1 menit real ≈ ${perMin} menit bola).`;

        el.inputSizeNumber.min = minSize;
        el.inputSizeNumber.max = 48;
        el.inputSizeNumber.value = d.size;
        el.btnDraftSizeMinus.disabled = d.size <= minSize;
        el.btnDraftSizePlus.disabled = d.size >= 48;
        el.sizeStructureNote.textContent = formatStructureNote(d);

        el.groupConfigBox.classList.toggle('hidden', d.mode !== 'group_knockout');
        el.groupCountVal.textContent = `${d.groupCount} GRUP`;
        el.btnGroupMinus.disabled = d.groupCount <= 2;
        el.btnGroupPlus.disabled = d.groupCount >= maxGroups;
        el.qualifyPerGroupSelector.querySelectorAll('button').forEach((b) => {
            const qv = Number(b.dataset.qper);
            b.disabled = qv === 2 && minGroupSize < 2;
            b.className = 'seg-btn' + (qv === d.qualifyPerGroup ? activeClass : '');
        });
        el.bestExtraLabel.textContent = d.qualifyPerGroup === 1 ? 'Runner-Up Terbaik' : 'Peringkat 3 Terbaik';
        el.bestExtraVal.textContent = `${d.bestExtraCount} TIM`;
        el.btnExtraMinus.disabled = d.bestExtraCount <= 0;
        el.btnExtraPlus.disabled = d.bestExtraCount >= maxExtra;

        el.twoLegRow.classList.toggle('hidden', d.mode === 'league' || d.playMode === 'penalties');
        el.inputTwoLeg.checked = d.twoLegKnockout;
        el.homeAwayLeagueRow.classList.toggle('hidden', d.mode === 'knockout');
        el.inputHomeAwayLeague.checked = d.homeAwayLeague;
        el.extraTimeRow.classList.toggle('hidden', d.mode === 'league' || d.playMode === 'penalties');
        el.inputExtraTime.checked = d.allowExtraTime;
        el.thirdPlaceRow.classList.toggle('hidden', d.mode === 'league');
        el.inputThirdPlace.disabled = d.size < 4;
        el.inputThirdPlace.checked = d.size >= 4 && d.includeThirdPlace;

        el.kicksSelector.querySelectorAll('button').forEach((b) => {
            b.className = 'seg-btn' + (Number(b.dataset.kicks) === d.regularKicks ? activeClass : '');
        });

        // Step 3
        el.startEmptyOption.classList.toggle('hidden', !isPureKO);
        el.inputStartEmpty.checked = isPureKO && d.startEmpty;
        el.rosterEditorGrid.classList.toggle('hidden', isPureKO && d.startEmpty);

        if (ui.wizardStep === 3 && !(isPureKO && d.startEmpty)) {
            renderQuotaBuilder();
            renderVisualWizardRoster();
        } else if (ui.wizardStep === 3) {
            el.quotaBuilderBox.classList.add('hidden');
            el.rosterStatusHint.classList.add('hidden');
            el.btnAutoFillDraft.classList.add('hidden');
            el.btnWizardSubmit.disabled = false;
        } else {
            el.btnWizardSubmit.disabled = false;
        }
    }

    let wizardDragFromIdx = null;

    function attachWizardSlotDnD(row, slotIdx, isFilled) {
        row.dataset.slotIdx = String(slotIdx);
        if (isFilled) {
            row.draggable = true;
            row.addEventListener('dragstart', (e) => {
                if (e.target && e.target.closest && e.target.closest('.wizard-slot-clear')) {
                    e.preventDefault();
                    return;
                }
                wizardDragFromIdx = slotIdx;
                row.classList.add('is-dragging');
                if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(slotIdx));
                }
            });
            row.addEventListener('dragend', () => {
                wizardDragFromIdx = null;
                row.classList.remove('is-dragging');
                if (el.rosterEditorGrid) {
                    el.rosterEditorGrid.querySelectorAll('.is-drag-over').forEach((n) => n.classList.remove('is-drag-over'));
                }
            });
        }

        row.addEventListener('dragover', (e) => {
            if (wizardDragFromIdx === null || wizardDragFromIdx === slotIdx) return;
            e.preventDefault();
            if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
            row.classList.add('is-drag-over');
        });
        row.addEventListener('dragleave', () => {
            row.classList.remove('is-drag-over');
        });
        row.addEventListener('drop', (e) => {
            e.preventDefault();
            row.classList.remove('is-drag-over');
            let fromIdx = wizardDragFromIdx;
            if (fromIdx === null && e.dataTransfer) {
                const parsed = parseInt(e.dataTransfer.getData('text/plain'), 10);
                if (!Number.isNaN(parsed)) fromIdx = parsed;
            }
            wizardDragFromIdx = null;
            if (fromIdx === null || fromIdx === slotIdx) return;
            const teams = ui.draft.teams;
            while (teams.length <= Math.max(fromIdx, slotIdx)) teams.push(null);
            const tmp = teams[fromIdx];
            teams[fromIdx] = teams[slotIdx];
            teams[slotIdx] = tmp;
            renderWizard();
        });
    }

    function buildWizardSlotRow(team, slotIdx, displayNum) {
        const row = document.createElement('div');
        if (!team) {
            row.className = 'wizard-slot-row is-empty';
            row.innerHTML = `
                <span class="wizard-slot-num">${displayNum}</span>
                <span class="wizard-slot-empty-label">+ PILIH TIM</span>
            `;
            row.addEventListener('click', () => openWizardSlotPicker(slotIdx));
            attachWizardSlotDnD(row, slotIdx, false);
            return row;
        }

        row.className = 'wizard-slot-row';
        const logoHtml = team.badge
            ? `<img class="wizard-slot-logo" src="${team.badge}" alt="" loading="lazy" onerror="this.outerHTML='<span class=\\'wizard-slot-logo-fallback\\'>${team.abbr}</span>'">`
            : `<span class="wizard-slot-logo-fallback">${team.abbr}</span>`;
        const originTxt = team.league || 'Custom';
        row.innerHTML = `
            <span class="wizard-slot-drag" title="Seret untuk tukar posisi / grup">⋮⋮</span>
            <span class="wizard-slot-num">${displayNum}</span>
            <span class="wizard-slot-color" style="background:${team.color || '#1e40af'};"></span>
            ${logoHtml}
            <div class="wizard-slot-info">
                <span class="wizard-slot-name">${team.name}</span>
                <span class="wizard-slot-origin">${originTxt}</span>
            </div>
            <span class="wizard-slot-abbr">${team.abbr}</span>
            <button type="button" class="wizard-slot-clear" title="Kosongkan slot ini">&times;</button>
        `;
        row.addEventListener('click', (e) => {
            if (e.target.closest('.wizard-slot-clear')) return;
            openWizardSlotPicker(slotIdx);
        });
        row.querySelector('.wizard-slot-clear').addEventListener('click', (e) => {
            e.stopPropagation();
            ui.draft.teams[slotIdx] = null;
            renderWizard();
        });
        attachWizardSlotDnD(row, slotIdx, true);
        return row;
    }

    function renderVisualWizardRoster() {
        const d = ui.draft;
        // Ensure array has at least d.size entries (preserving nulls for empty slots)
        while (d.teams.length < d.size) d.teams.push(null);

        const activeSlice = d.teams.slice(0, d.size);
        const filledCount = activeSlice.filter(Boolean).length;
        const emptyCount = d.size - filledCount;

        el.rosterStatusHint.classList.remove('hidden');
        el.rosterStatusHint.innerHTML = emptyCount > 0
            ? `<span style="color:var(--l1-gold);">TERISI ${filledCount}/${d.size} — KLIK "+ PILIH TIM" ATAU DRAG &amp; DROP UNTUK ATUR GRUP</span><span>${d.mode === 'group_knockout' ? `${d.groupCount} GRUP` : `${d.size} SLOT`}</span>`
            : `<span>TERISI ${filledCount}/${d.size} — KLIK UNTUK GANTI • DRAG &amp; DROP UNTUK TUKAR GRUP / POSISI</span><span>${d.mode === 'group_knockout' ? `${d.groupCount} GRUP` : `${d.size} SLOT`}</span>`;

        el.btnAutoFillDraft.classList.toggle('hidden', emptyCount === 0);
        // League & Group need all slots filled before generating round-robin schedule
        el.btnWizardSubmit.disabled = (d.mode !== 'knockout' && emptyCount > 0);

        el.rosterEditorGrid.innerHTML = '';

        if (d.mode === 'group_knockout' && d.groupCount >= 2) {
            const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
            const grid = document.createElement('div');
            grid.className = 'wizard-groups-grid';

            const basePer = Math.floor(d.size / d.groupCount);
            const rem = d.size % d.groupCount;
            const westCount = d.regionalSplit ? Math.ceil(d.groupCount / 2) : 0;
            let cursor = 0;

            for (let g = 0; g < d.groupCount; g++) {
                const take = basePer + (g < rem ? 1 : 0);
                const card = document.createElement('div');
                card.className = 'wizard-group-card';

                let grpFilled = 0;
                const listWrap = document.createElement('div');
                listWrap.className = 'wizard-slot-list';

                for (let k = 0; k < take && cursor < d.size; k++) {
                    const idx = cursor++;
                    const t = d.teams[idx];
                    if (t) grpFilled++;
                    listWrap.appendChild(buildWizardSlotRow(t, idx, k + 1));
                }

                let titleTxt = `GROUP ${letters[g]}`;
                if (d.groupCount === 2 && d.regionalSplit && d.matchesPerTeam > 0) {
                    titleTxt = g === 0 ? 'WEST REGION (LEAGUE STAGE)' : 'EAST REGION (LEAGUE STAGE)';
                } else if (d.regionalSplit) {
                    titleTxt += g < westCount ? ' (WEST)' : ' (EAST)';
                }
                card.innerHTML = `
                    <div class="wizard-group-head">
                        <span class="wizard-group-title">${titleTxt}</span>
                        <span class="wizard-group-sub">${grpFilled}/${take} TERISI</span>
                    </div>
                `;
                card.appendChild(listWrap);
                grid.appendChild(card);
            }
            el.rosterEditorGrid.appendChild(grid);
            return;
        }

        // League or Knockout visual slot table
        const grid = document.createElement('div');
        grid.className = 'wizard-league-table-grid';
        for (let i = 0; i < d.size; i++) {
            grid.appendChild(buildWizardSlotRow(d.teams[i], i, i + 1));
        }
        el.rosterEditorGrid.appendChild(grid);
    }

    /* ==========================================================================
       TEAM DATABASE PICKER MODAL (14 LEAGUES + LOCAL + THESPORTSDB KEY 123)
       ========================================================================== */
    function populatePickerLeagueFilter(selectedId = '') {
        if (!CDB || !el.pickerLeagueFilter) return;
        const opts = ['<option value="">Semua Liga &amp; Asosiasi (33)</option>'];
        CDB.getAllPools().forEach((lg) => {
            opts.push(`<option value="${lg.id}"${lg.id === selectedId ? ' selected' : ''}>${lg.name} (${lg.country})</option>`);
        });
        el.pickerLeagueFilter.innerHTML = opts.join('');
    }

    function openWizardSlotPicker(slotIdx) {
        const currentTeam = ui.draft.teams[slotIdx];
        ui.pickerTarget = { type: 'wizard', index: slotIdx };
        el.teamPickerSlotLabel.textContent = `SLOT #${slotIdx + 1} — ${currentTeam ? currentTeam.name.toUpperCase() : 'PILIH TIM'}`;
        el.pickerSearchInput.value = '';
        ui.pickerTab = 'all_leagues';
        ui.pickerLeagueId = (currentTeam && currentTeam.sourceLeagueId) || '';
        populatePickerLeagueFilter(ui.pickerLeagueId);
        renderPickerOnlineLeagues();
        renderPickerContent();
        el.btnClearSlot.classList.remove('hidden');
        openModal(el.teamPickerModal);
    }

    function openTeamPicker(matchId, side) {
        const m = tournament.matches[matchId];
        if (!m) return;
        ui.pickerTarget = { type: 'bracket', matchId, side };
        el.teamPickerSlotLabel.textContent = `SLOT: ${m.shortLabel} — TIM ${side}`;
        el.pickerSearchInput.value = '';
        ui.pickerTab = 'all_leagues';
        ui.pickerLeagueId = tournament.theme === 'liga1' ? 'bri_super_league' : '';
        populatePickerLeagueFilter(ui.pickerLeagueId);
        renderPickerOnlineLeagues();
        renderPickerContent();
        el.btnClearSlot.classList.remove('hidden');
        openModal(el.teamPickerModal);
    }

    function renderPickerOnlineLeagues() {
        el.pickerOnlineLeagues.innerHTML = '';
        TD.ONLINE_LEAGUES.forEach((lg) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'preset-chip';
            btn.textContent = lg.label;
            btn.addEventListener('click', () => runOnlineLeagueFetch(lg.label, lg.query));
            el.pickerOnlineLeagues.appendChild(btn);
        });
    }

    function selectTeamForSlot(teamObj) {
        if (!ui.pickerTarget) return;
        if (ui.pickerTarget.type === 'quickmatch') {
            if (ui.pickerTarget.side === 'A') quickMatchDraft.teamA = { ...teamObj };
            else quickMatchDraft.teamB = { ...teamObj };
            closeModal(el.teamPickerModal);
            renderQuickMatchModal();
            return;
        }
        if (ui.pickerTarget.type === 'wizard') {
            ui.draft.teams[ui.pickerTarget.index] = { ...teamObj };
            closeModal(el.teamPickerModal);
            renderWizard();
            return;
        }
        BE.setRoundZeroSlot(tournament, ui.pickerTarget.matchId, ui.pickerTarget.side, teamObj);
        BE.saveTournament(tournament);
        closeModal(el.teamPickerModal);
        renderAll();
    }

    function renderPickerTeamCards(list) {
        el.pickerGrid.innerHTML = '';
        if (!list || !list.length) {
            el.pickerGrid.innerHTML = `<div style="grid-column:1/-1; padding:26px; text-align:center; font-family:var(--font-mono); font-size:11px; color:var(--ink-muted);">TIDAK ADA TIM DITEMUKAN</div>`;
            return;
        }
        list.forEach((team) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'picker-team-card';
            const badgeVisual = team.badge
                ? `<img src="${team.badge}" alt="" loading="lazy" onerror="this.outerHTML='<span class=\\'picker-color-dot\\' style=\\'background:${team.color}\\'></span>'">`
                : `<span class="picker-color-dot" style="background:${team.color};"></span>`;
            btn.innerHTML = `
                <div class="picker-badge-box">${badgeVisual}</div>
                <div class="picker-team-meta">
                    <div class="picker-team-name">${team.name}</div>
                    <div class="picker-team-sub">${team.abbr} // ${team.league || 'CLUB'}</div>
                </div>
            `;
            btn.addEventListener('click', () => selectTeamForSlot(team));
            el.pickerGrid.appendChild(btn);
        });
    }

    function renderPickerContent() {
        el.pickerTabs.querySelectorAll('.picker-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === ui.pickerTab));
        const isCustom = ui.pickerTab === 'custom';
        const isOnline = ui.pickerTab === 'online';
        const isAllLeagues = ui.pickerTab === 'all_leagues';
        el.pickerBrowseSection.classList.toggle('hidden', isCustom);
        el.pickerCustomForm.classList.toggle('hidden', !isCustom);
        el.btnPickerSearch.classList.toggle('hidden', !isOnline);
        el.pickerOnlineLeagues.classList.toggle('hidden', !isOnline);
        if (el.pickerLeagueFilter) el.pickerLeagueFilter.classList.toggle('hidden', !isAllLeagues);
        if (isCustom) return;

        if (isOnline) {
            el.pickerSearchInput.placeholder = 'Ketik nama klub dunia (mis: Liverpool, Persib, Real Madrid) lalu Enter...';
            if (ui.pickerOnlineResults.length) {
                el.pickerStatus.textContent = `${ui.pickerOnlineResults.length} TIM DARI THESPORTSDB API`;
                renderPickerTeamCards(ui.pickerOnlineResults);
            } else {
                el.pickerStatus.textContent = 'THESPORTSDB FREE API (KEY 123) — KETIK NAMA KLUB ATAU PILIH LIGA DI ATAS';
                el.pickerGrid.innerHTML = '';
            }
            return;
        }

        if (isAllLeagues && CDB) {
            el.pickerSearchInput.placeholder = 'Cari klub dari 14 liga (BRI, J1, K1, Saudi, EPL, dll)...';
            const q = el.pickerSearchInput.value.trim();
            const list = CDB.searchAllCompetitionTeams(q, ui.pickerLeagueId || null);
            const lgObj = ui.pickerLeagueId ? CDB.getLeagueById(ui.pickerLeagueId) : null;
            el.pickerStatus.textContent = `${list.length} KLUB TERSEDIA${lgObj ? ` — ${lgObj.name.toUpperCase()}` : ' (14 LIGA)'}`;
            renderPickerTeamCards(list);
            return;
        }

        el.pickerSearchInput.placeholder = 'Filter cepat nama atau kode tim...';
        const q = el.pickerSearchInput.value.trim().toLowerCase();
        const base = TD.getLocalCategory(ui.pickerTab);
        const filtered = q ? base.filter((t) => t.name.toLowerCase().includes(q) || t.abbr.toLowerCase().includes(q)) : base;
        el.pickerStatus.textContent = `${filtered.length} TIM TERSEDIA (DATABASE LOKAL)`;
        renderPickerTeamCards(filtered);
    }

    async function runOnlineSearch() {
        const q = el.pickerSearchInput.value.trim();
        if (q.length < 2) { el.pickerStatus.textContent = 'MASUKKAN MINIMAL 2 HURUF'; return; }
        el.pickerStatus.textContent = `MENCARI "${q.toUpperCase()}" DI THESPORTSDB...`;
        el.pickerGrid.innerHTML = '';
        try {
            const results = await TD.searchOnlineTeams(q);
            ui.pickerOnlineResults = results;
            el.pickerStatus.textContent = `${results.length} HASIL DARI THESPORTSDB API`;
            renderPickerTeamCards(results);
        } catch (err) {
            el.pickerStatus.textContent = `GAGAL MENGHUBUNGI API (${err.message})`;
        }
    }

    async function runOnlineLeagueFetch(label, query) {
        el.pickerStatus.textContent = `MEMUAT KLUB ${label.toUpperCase()}...`;
        el.pickerGrid.innerHTML = '';
        try {
            const results = await TD.fetchOnlineLeague(query);
            ui.pickerOnlineResults = results;
            el.pickerStatus.textContent = `${results.length} KLUB ${label.toUpperCase()} (THESPORTSDB API)`;
            renderPickerTeamCards(results);
        } catch (err) {
            el.pickerStatus.textContent = `GAGAL MEMUAT LIGA (${err.message})`;
        }
    }

    /* ==========================================================================
       EVENT LISTENERS
       ========================================================================== */
    el.btnViewLeague.addEventListener('click', () => setView('league'));
    el.btnViewBracket.addEventListener('click', () => setView('bracket'));
    if (el.btnViewStats) el.btnViewStats.addEventListener('click', () => setView('stats'));
    el.btnViewStadium.addEventListener('click', () => {
        const m = getActiveMatch();
        if (!m) {
            askConfirm('Belum Ada Match Siap', 'Pilih minimal 2 tim pada satu pertandingan terlebih dahulu.', () => {});
            return;
        }
        setView('stadium');
    });

    /* ==========================================================================
       EDIT ACTIVE TOURNAMENT RULES (IN-PLACE, ZERO SCORE RESET)
       ========================================================================== */
    const editDraft = { playMode: 'match', regularKicks: 5 };

    function renderEditRulesModal() {
        const activeClass = tournament.theme === 'ucl' ? ' active-ucl' : ' active-liga1';
        const isPureKO = tournament.mode === 'knockout';
        el.editPlayModeBox.classList.toggle('hidden', !isPureKO);
        el.editPlayModeSelector.querySelectorAll('button').forEach((b) => {
            b.className = 'seg-btn' + (b.dataset.play === editDraft.playMode ? activeClass : '');
        });
        el.editHalfMinutesBox.classList.toggle('hidden', isPureKO && editDraft.playMode === 'penalties');
        el.editExtraTimeRow.classList.toggle('hidden', tournament.mode === 'league' || (isPureKO && editDraft.playMode === 'penalties'));
        el.editKicksSelector.querySelectorAll('button').forEach((b) => {
            b.className = 'seg-btn' + (Number(b.dataset.kicks) === editDraft.regularKicks ? activeClass : '');
        });
        const mins = Math.max(1, Math.min(45, parseInt(el.editHalfMinutes.value, 10) || 5));
        const perMin = (45 / mins).toFixed(1).replace(/\.0$/, '');
        el.editHalfHint.textContent = `${mins} menit real = 45 menit bola (1m ≈ ${perMin}'). Berlaku untuk match yang belum dimulai.`;
    }

    function openEditRulesModal() {
        el.editTournamentName.value = tournament.name;
        el.editHalfMinutes.value = tournament.halfMinutes || 5;
        el.editExtraTime.checked = Boolean(tournament.allowExtraTime);
        editDraft.playMode = tournament.playMode || 'match';
        editDraft.regularKicks = tournament.regularKicks || 5;
        renderEditRulesModal();
        openModal(el.editRulesModal);
    }

    el.btnNewTournamentTop.addEventListener('click', openWizardModal);
    el.btnEditRulesFromBracket.addEventListener('click', openEditRulesModal);
    el.btnEditRulesFromLeague.addEventListener('click', openEditRulesModal);

    el.editPlayModeSelector.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { editDraft.playMode = b.dataset.play; renderEditRulesModal(); });
    });
    el.editKicksSelector.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { editDraft.regularKicks = Number(b.dataset.kicks); renderEditRulesModal(); });
    });
    el.editHalfMinutes.addEventListener('input', renderEditRulesModal);
    document.querySelectorAll('.edit-half-chip').forEach((b) => {
        b.addEventListener('click', () => { el.editHalfMinutes.value = b.dataset.min; renderEditRulesModal(); });
    });
    el.btnCloseEditRules.addEventListener('click', () => closeModal(el.editRulesModal));
    el.btnCancelEditRules.addEventListener('click', () => closeModal(el.editRulesModal));
    el.editRulesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        BE.updateTournamentRules(tournament, {
            name: el.editTournamentName.value,
            halfMinutes: parseInt(el.editHalfMinutes.value, 10) || 5,
            allowExtraTime: el.editExtraTime.checked,
            regularKicks: editDraft.regularKicks,
            playMode: editDraft.playMode,
        });
        BE.saveTournament(tournament);
        closeModal(el.editRulesModal);
        renderAll();
    });

    el.btnThemeUCL.addEventListener('click', () => setTheme('ucl'));
    el.btnThemeLiga1.addEventListener('click', () => setTheme('liga1'));
    if (el.selectBroadcastSkin) {
        el.selectBroadcastSkin.addEventListener('change', () => {
            setBroadcastSkin(el.selectBroadcastSkin.value);
        });
    }
    if (el.btnToggleScorePos) {
        el.btnToggleScorePos.addEventListener('click', () => {
            ui.scoreboardPos = ui.scoreboardPos === 'bottom' ? 'topleft' : 'bottom';
            renderHeader();
            if (ui.view === 'stadium') renderStadium();
        });
    }
    el.btnAudioToggle.addEventListener('click', () => {
        audio.toggle();
        syncAudioButtonUI();
        renderSfxChantBar(getActiveMatch());
    });

    audio.onChantChange(() => {
        syncAudioButtonUI();
        const m = getActiveMatch();
        if (m && ui.view === 'stadium') renderSfxChantBar(m);
    });

    el.btnStopChant.addEventListener('click', () => {
        audio.stopChant();
        renderSfxChantBar(getActiveMatch());
    });

    el.btnTabTimeline.addEventListener('click', () => {
        ui.ledgerTab = 'timeline';
        renderStadium();
    });

    el.btnTabLiveStandings.addEventListener('click', () => {
        ui.ledgerTab = 'standings';
        renderStadium();
    });

    if (el.btnTabFormation) {
        el.btnTabFormation.addEventListener('click', () => {
            ui.ledgerTab = 'formation';
            ui.formationSelected = null;
            renderStadium();
        });
    }

    if (el.btnTabChant) {
        el.btnTabChant.addEventListener('click', () => {
            ui.ledgerTab = 'chant';
            if (typeof audio.refreshChants === 'function') {
                audio.refreshChants();
            }
            renderStadium();
        });
    }

    /* ==========================================================================
       LOBBY, POPOVER MENUS, MOBILE NAV & QUICK MATCH
       ========================================================================== */
    function bindPopoverToggle(triggerBtn, popoverEl) {
        if (!triggerBtn || !popoverEl) return;
        triggerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !popoverEl.classList.contains('hidden');
            closeAllPopovers();
            if (!isOpen) {
                popoverEl.classList.remove('hidden');
                triggerBtn.setAttribute('aria-expanded', 'true');
            }
        });
    }

    bindPopoverToggle(el.btnOpenGameMenu, el.gameMenuPopover);
    bindPopoverToggle(el.btnToggleBracketManage, el.bracketManagePopover);
    bindPopoverToggle(el.btnToggleLeagueManage, el.leagueManagePopover);

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.hud-menu-anchor')) {
            closeAllPopovers();
        } else if (e.target.closest('.popover-action-btn')) {
            closeAllPopovers();
        }
    });

    if (el.btnGoLobby) el.btnGoLobby.addEventListener('click', () => setView('lobby'));
    if (el.btnMenuGoLobby) el.btnMenuGoLobby.addEventListener('click', () => setView('lobby'));

    if (el.btnLobbyContinue) {
        el.btnLobbyContinue.addEventListener('click', () => {
            const target = tournament.mode === 'knockout' ? 'bracket' : 'league';
            setView(target);
        });
    }
    if (el.btnLobbyQuickResume) {
        el.btnLobbyQuickResume.addEventListener('click', () => {
            const m = getActiveMatch();
            if (m && m.teamA && m.teamB) setView('stadium');
            else setView(tournament.mode === 'knockout' ? 'bracket' : 'league');
        });
    }
    if (el.btnLobbyNewTournament) el.btnLobbyNewTournament.addEventListener('click', openWizardModal);
    if (el.btnLobbyLibrary) el.btnLobbyLibrary.addEventListener('click', () => {
        renderLibraryModal();
        openModal(el.libraryModal);
    });

    // Mobile Bottom Navigation bindings
    if (el.btnMobLeague) el.btnMobLeague.addEventListener('click', () => setView('league'));
    if (el.btnMobBracket) el.btnMobBracket.addEventListener('click', () => setView('bracket'));
    if (el.btnMobStats) el.btnMobStats.addEventListener('click', () => setView('stats'));
    if (el.btnMobStadium) el.btnMobStadium.addEventListener('click', () => el.btnViewStadium.click());

    // Bracket primary CTA: play next ready match
    if (el.btnPlayNextBracket) {
        el.btnPlayNextBracket.addEventListener('click', () => {
            let nextRef = null;
            const koMatches = Object.values(tournament.matches || {});
            for (const m of koMatches) {
                if (m && !m.completed && !m.isByeMatch && !m.isSolo && m.teamA && m.teamB) {
                    nextRef = { scope: 'knockout', matchId: m.id };
                    break;
                }
            }
            if (nextRef) {
                openMatchRefInStadium(nextRef);
            } else {
                const m = getActiveMatch();
                if (m && m.teamA && m.teamB) setView('stadium');
                else askConfirm('Belum Ada Laga Siap', 'Pastikan ada minimal 2 tim pada salah satu pertandingan di bagan.', () => {});
            }
        });
    }

    // Quick Match Modal state & logic
    const defaultQmTeams = TD.getLocalCategory('ucl');
    const quickMatchDraft = {
        playMode: 'penalties',
        regularKicks: 5,
        halfMinutes: 5,
        teamA: { ...(defaultQmTeams[0] || { name: 'Paris SG', abbr: 'PSG', color: '#004170', badge: '' }) },
        teamB: { ...(defaultQmTeams[1] || { name: 'Arsenal', abbr: 'ARS', color: '#dc2626', badge: '' }) },
    };

    function renderQuickMatchTeamBadge(container, team) {
        if (!container || !team) return;
        if (team.badge) {
            container.innerHTML = `<img src="${team.badge}" alt="" onerror="this.remove(); this.parentElement.textContent='${team.abbr}';">`;
        } else {
            container.textContent = team.abbr || 'TM';
        }
    }

    function renderQuickMatchModal() {
        if (!el.quickMatchModal) return;
        const isPen = quickMatchDraft.playMode === 'penalties';
        if (el.qmModeSelector) {
            el.qmModeSelector.querySelectorAll('button').forEach((b) => {
                b.classList.toggle('active', b.dataset.qmode === quickMatchDraft.playMode);
            });
        }
        if (el.qmPenaltiesOpt) el.qmPenaltiesOpt.classList.toggle('hidden', !isPen);
        if (el.qmMatchOpt) el.qmMatchOpt.classList.toggle('hidden', isPen);

        if (el.qmKicksSelector) {
            el.qmKicksSelector.querySelectorAll('button').forEach((b) => {
                b.className = 'seg-btn' + (Number(b.dataset.qkicks) === quickMatchDraft.regularKicks ? ' active-ucl' : '');
            });
        }
        if (el.qmHalfSelector) {
            el.qmHalfSelector.querySelectorAll('button').forEach((b) => {
                b.className = 'seg-btn' + (Number(b.dataset.qmin) === quickMatchDraft.halfMinutes ? ' active-ucl' : '');
            });
        }
        if (el.qmBarA) el.qmBarA.style.background = quickMatchDraft.teamA.color || '#16c759';
        if (el.qmBarB) el.qmBarB.style.background = quickMatchDraft.teamB.color || '#e53535';
        if (el.qmNameA) el.qmNameA.textContent = quickMatchDraft.teamA.name;
        if (el.qmNameB) el.qmNameB.textContent = quickMatchDraft.teamB.name;
        renderQuickMatchTeamBadge(el.qmBadgeA, quickMatchDraft.teamA);
        renderQuickMatchTeamBadge(el.qmBadgeB, quickMatchDraft.teamB);
    }

    function openQuickMatchPicker(side) {
        ui.pickerTarget = { type: 'quickmatch', side };
        el.teamPickerSlotLabel.textContent = `MAIN CEPAT — PILIH TIM ${side}`;
        el.btnClearSlot.classList.add('hidden');
        el.pickerSearchInput.value = '';
        ui.pickerTab = 'all_leagues';
        ui.pickerLeagueId = '';
        populatePickerLeagueFilter('');
        renderPickerOnlineLeagues();
        renderPickerContent();
        openModal(el.teamPickerModal);
    }

    if (el.btnLobbyQuickMatch) {
        el.btnLobbyQuickMatch.addEventListener('click', () => {
            renderQuickMatchModal();
            openModal(el.quickMatchModal);
        });
    }
    if (el.btnCloseQuickMatch) el.btnCloseQuickMatch.addEventListener('click', () => closeModal(el.quickMatchModal));
    if (el.btnCancelQuickMatch) el.btnCancelQuickMatch.addEventListener('click', () => closeModal(el.quickMatchModal));
    if (el.qmModeSelector) {
        el.qmModeSelector.querySelectorAll('button').forEach((b) => {
            b.addEventListener('click', () => {
                quickMatchDraft.playMode = b.dataset.qmode;
                renderQuickMatchModal();
            });
        });
    }
    if (el.qmKicksSelector) {
        el.qmKicksSelector.querySelectorAll('button').forEach((b) => {
            b.addEventListener('click', () => {
                quickMatchDraft.regularKicks = Number(b.dataset.qkicks);
                renderQuickMatchModal();
            });
        });
    }
    if (el.qmHalfSelector) {
        el.qmHalfSelector.querySelectorAll('button').forEach((b) => {
            b.addEventListener('click', () => {
                quickMatchDraft.halfMinutes = Number(b.dataset.qmin);
                renderQuickMatchModal();
            });
        });
    }
    if (el.btnQmPickA) el.btnQmPickA.addEventListener('click', () => openQuickMatchPicker('A'));
    if (el.btnQmPickB) el.btnQmPickB.addEventListener('click', () => openQuickMatchPicker('B'));
    if (el.btnQmRandomize) {
        el.btnQmRandomize.addEventListener('click', () => {
            const pool = TD.searchLocal('');
            if (pool && pool.length >= 2) {
                const idxA = Math.floor(Math.random() * pool.length);
                let idxB = Math.floor(Math.random() * pool.length);
                while (idxB === idxA) idxB = Math.floor(Math.random() * pool.length);
                quickMatchDraft.teamA = { ...pool[idxA] };
                quickMatchDraft.teamB = { ...pool[idxB] };
                renderQuickMatchModal();
            }
        });
    }
    if (el.btnStartQuickMatch) {
        el.btnStartQuickMatch.addEventListener('click', () => {
            const skin = getActiveSkin(tournament);
            tournament = BE.createTournament({
                name: quickMatchDraft.playMode === 'penalties' ? 'ADU PENALTI CEPAT' : 'QUICK MATCH',
                theme: tournament.theme || 'ucl',
                broadcastSkin: skin,
                mode: 'knockout',
                playMode: quickMatchDraft.playMode,
                halfMinutes: quickMatchDraft.halfMinutes,
                allowExtraTime: true,
                twoLegKnockout: false,
                homeAwayLeague: false,
                size: 2,
                includeThirdPlace: false,
                regularKicks: quickMatchDraft.regularKicks,
                teams: [{ ...quickMatchDraft.teamA }, { ...quickMatchDraft.teamB }],
            });
            const finalMatch = Object.values(tournament.matches || {})[0];
            if (finalMatch) {
                tournament.activeMatchRef = { scope: 'knockout', matchId: finalMatch.id };
            }
            ui.victoryDismissed = false;
            BE.saveTournament(tournament);
            closeModal(el.quickMatchModal);
            setView('stadium');
        });
    }

    el.btnToggleLiveTableOverlay.addEventListener('click', () => {
        ui.liveOverlayPinned = !ui.liveOverlayPinned;
        if (!ui.liveOverlayPinned) ui.liveOverlayAutoVisible = false;
        renderStadium();
    });

    el.btnCloseLiveOverlay.addEventListener('click', () => {
        ui.liveOverlayPinned = false;
        ui.liveOverlayAutoVisible = false;
        renderStadium();
    });

    // League / Group Actions
    el.btnAdvanceGroups.addEventListener('click', () => {
        BE.seedKnockoutFromGroups(tournament);
        BE.saveTournament(tournament);
        setView('bracket');
    });

    el.btnResetLeagueScores.addEventListener('click', () => {
        askConfirm('Reset Seluruh Skor?', 'Semua skor pertandingan dan klasemen akan dikembalikan ke 0.', () => {
            const roster = BE.getRoundZeroRoster(tournament);
            tournament = BE.createTournament({ ...tournament, teams: roster });
            BE.saveTournament(tournament);
            renderAll();
        });
    });

    // Quick Modular 1-16 Stepper (Pure Knockout)
    function resizeKnockout(nextSize) {
        const clamped = Math.max(1, Math.min(20, nextSize));
        if (clamped === tournament.size) return;
        const existing = BE.getRoundZeroRoster(tournament);
        const allEmpty = existing.every((t) => !t);
        const fresh = BE.createTournament({ ...tournament, size: clamped, startEmpty: true });
        if (!allEmpty) {
            const uniquePool = buildUniqueDraftRoster(existing, tournament.theme, 20);
            let c = 0;
            fresh.rounds[0].matchIds.forEach((id) => {
                const m = fresh.matches[id];
                const tA = c < clamped ? uniquePool[c] : null;
                if (tA) BE.setRoundZeroSlot(fresh, id, 'A', tA);
                c++;
                if (!m.isByeMatch && !m.isSolo) {
                    const tB = c < clamped ? uniquePool[c] : null;
                    if (tB) BE.setRoundZeroSlot(fresh, id, 'B', tB);
                    c++;
                }
            });
        }
        tournament = fresh;
        BE.saveTournament(tournament);
        renderAll();
    }

    el.btnQuickSizeMinus.addEventListener('click', () => resizeKnockout(tournament.size - 1));
    el.btnQuickSizePlus.addEventListener('click', () => resizeKnockout(tournament.size + 1));

    el.btnEmptyBracket.addEventListener('click', () => {
        askConfirm('Buat Bracket Kosong?', `Kosongkan ${tournament.size} slot babak awal untuk diisi dari database?`, () => {
            tournament = BE.createTournament({ ...tournament, startEmpty: true });
            ui.swapMode = false;
            ui.swapFirstSlot = null;
            BE.saveTournament(tournament);
            renderAll();
        });
    });

    el.btnAutoFill.addEventListener('click', () => {
        BE.autoFillEmptySlots(tournament, TD.getLocalCategory(tournament.theme === 'liga1' ? 'liga1' : 'ucl'));
        BE.saveTournament(tournament);
        renderAll();
    });

    el.btnToggleSwap.addEventListener('click', () => { ui.swapMode = !ui.swapMode; ui.swapFirstSlot = null; renderBracket(); });
    el.btnCancelSwap.addEventListener('click', () => { ui.swapMode = false; ui.swapFirstSlot = null; renderBracket(); });
    el.btnShuffleBracket.addEventListener('click', () => {
        askConfirm('Acak Undian?', 'Urutan tim babak awal akan diacak dan skor direset.', () => {
            tournament = BE.shuffleRoundZero(tournament);
            BE.saveTournament(tournament);
            renderAll();
        });
    });

    if (el.btnSkipBracketRound) {
        el.btnSkipBracketRound.addEventListener('click', () => {
            const readyList = Object.values(tournament.matches || {}).filter(
                (m) => m && !m.completed && !m.isByeMatch && !m.isSolo && m.teamA && m.teamB
            );
            if (!readyList.length) return;
            let changed = false;
            readyList.forEach((m) => { if (simulateKnockoutMatch(m)) changed = true; });
            if (changed) {
                BE.saveTournament(tournament);
                renderAll();
            }
        });
    }

    el.btnResetTournament.addEventListener('click', () => {
        askConfirm('Reset Skor Turnamen?', 'Daftar tim tetap ada, namun seluruh skor akan dikosongkan.', () => {
            const roster = BE.getRoundZeroRoster(tournament);
            tournament = BE.createTournament({ ...tournament, teams: roster });
            BE.saveTournament(tournament);
            renderAll();
        });
    });

    // Stadium Controls (Normal Match + Penalties)
    el.btnToggleClock.addEventListener('click', () => {
        if (ui.clockRunning) { stopClock(); renderStadium(); }
        else startClock();
    });

    el.btnNextPhase.addEventListener('click', () => {
        const m = getActiveMatch();
        if (m) advanceMatchPhase(m);
    });

    el.btnStartET.addEventListener('click', () => {
        const m = getActiveMatch();
        if (!m) return;
        m.clock.phase = 'ET1';
        m.clock.elapsedSec = 0;
        audio.playKickoffWhistle();
        BE.saveTournament(tournament);
        startClock();
    });

    el.btnStartPenalties.addEventListener('click', () => {
        const m = getActiveMatch();
        if (!m) return;
        stopClock();
        m.clock.phase = 'PEN';
        m.kicksA = [];
        m.kicksB = [];
        m.history = [];
        BE.saveTournament(tournament);
        renderStadium();
    });

    el.btnMatchGoalA.addEventListener('click', () => recordMatchGoal('A'));
    el.btnMatchGoalB.addEventListener('click', () => recordMatchGoal('B'));
    el.btnGoal.addEventListener('click', () => recordPenaltyKick(true));
    el.btnMiss.addEventListener('click', () => recordPenaltyKick(false));
    el.btnUndo.addEventListener('click', undoLastAction);
    if (el.btnSkipLiveMatch) {
        el.btnSkipLiveMatch.addEventListener('click', () => {
            const m = getActiveMatch();
            if (!m || m.completed) return;
            stopClock();
            const ok = m.scope === 'knockout'
                ? simulateKnockoutMatch(m)
                : simulateMatchWithRealisticScore(m);
            if (ok) {
                audio.playFullTimeWhistle();
                ui.victoryDismissed = false;
                BE.saveTournament(tournament);
                renderStadium();
            }
        });
    }

    el.btnFirstA.addEventListener('click', () => {
        const m = getActiveMatch();
        if (m && m.history.length === 0) { m.firstTeam = 'A'; BE.saveTournament(tournament); renderStadium(); }
    });
    el.btnFirstB.addEventListener('click', () => {
        const m = getActiveMatch();
        if (m && m.history.length === 0) { m.firstTeam = 'B'; BE.saveTournament(tournament); renderStadium(); }
    });

    el.btnDeskBracket.addEventListener('click', () => setView(getBackViewForMatch(getActiveMatch())));
    el.btnBackToBracket.addEventListener('click', () => setView(getBackViewForMatch(getActiveMatch())));
    el.btnCloseWinner.addEventListener('click', () => { ui.victoryDismissed = true; renderStadium(); });
    el.btnReplayMatch.addEventListener('click', resetActiveMatch);
    el.btnResetMatch.addEventListener('click', () => {
        const m = getActiveMatch();
        if (!m) return;
        askConfirm(`Reset ${m.shortLabel}?`, 'Skor, waktu, dan gol pada match ini akan direset ke 00:00.', resetActiveMatch);
    });

    // 3-Step Wizard Events
    el.modeCardsGrid.querySelectorAll('.mode-card').forEach((card) => {
        card.addEventListener('click', () => {
            ui.draft.mode = card.dataset.mode;
            if (ui.draft.mode === 'league' && el.inputTournamentName.value === 'UEFA CHAMPIONS LEAGUE') {
                el.inputTournamentName.value = ui.draft.theme === 'liga1' ? 'BRI LIGA 1' : 'PREMIER LEAGUE';
            }
            renderWizard();
        });
    });

    el.wizardThemeSelector.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { ui.draft.theme = b.dataset.theme; renderWizard(); });
    });

    el.playModeSelector.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { ui.draft.playMode = b.dataset.play; renderWizard(); });
    });

    el.inputHalfMinutes.addEventListener('input', () => {
        const v = parseInt(el.inputHalfMinutes.value, 10);
        if (!Number.isNaN(v) && v >= 1 && v <= 45) { ui.draft.halfMinutes = v; renderWizard(); }
    });
    document.querySelectorAll('.half-chip').forEach((b) => {
        b.addEventListener('click', () => { ui.draft.halfMinutes = Number(b.dataset.min); renderWizard(); });
    });

    el.btnDraftSizeMinus.addEventListener('click', () => { ui.draft.size--; renderWizard(); });
    el.btnDraftSizePlus.addEventListener('click', () => { ui.draft.size++; renderWizard(); });
    el.inputSizeNumber.addEventListener('input', () => {
        const v = parseInt(el.inputSizeNumber.value, 10);
        if (!Number.isNaN(v) && v >= 1 && v <= 48) { ui.draft.size = v; renderWizard(); }
    });
    el.sizeQuickChips.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { ui.draft.size = Number(b.dataset.size); renderWizard(); });
    });

    el.btnGroupMinus.addEventListener('click', () => { ui.draft.groupCount--; renderWizard(); });
    el.btnGroupPlus.addEventListener('click', () => { ui.draft.groupCount++; renderWizard(); });
    el.qualifyPerGroupSelector.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { ui.draft.qualifyPerGroup = Number(b.dataset.qper); renderWizard(); });
    });
    el.btnExtraMinus.addEventListener('click', () => { ui.draft.bestExtraCount--; renderWizard(); });
    el.btnExtraPlus.addEventListener('click', () => { ui.draft.bestExtraCount++; renderWizard(); });
    el.inputTwoLeg.addEventListener('change', () => { ui.draft.twoLegKnockout = el.inputTwoLeg.checked; });
    el.inputHomeAwayLeague.addEventListener('change', () => { ui.draft.homeAwayLeague = el.inputHomeAwayLeague.checked; renderWizard(); });
    el.inputExtraTime.addEventListener('change', () => { ui.draft.allowExtraTime = el.inputExtraTime.checked; });
    el.inputThirdPlace.addEventListener('change', () => { ui.draft.includeThirdPlace = el.inputThirdPlace.checked; });
    el.kicksSelector.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { ui.draft.regularKicks = Number(b.dataset.kicks); renderWizard(); });
    });

    el.templateBrowserTabs.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => {
            ui.templateTab = b.dataset.tplTab;
            if (ui.templateTab === 'custom') {
                ui.selectedTemplateId = null;
                ui.draft.logo = '';
                ui.draft.regulationsSummary = '';
                ui.draft.matchesPerTeam = 0;
                ui.draft.regionalSplit = false;
            }
            renderWizard();
        });
    });

    if (el.wizardSkinSelect) {
        el.wizardSkinSelect.addEventListener('change', () => {
            const skin = el.wizardSkinSelect.value;
            ui.draft.broadcastSkin = skin;
            ui.draft.theme = (skin === 'original' || skin === 'bri') ? 'liga1' : 'ucl';
            renderWizard();
        });
    }

    el.btnToggleQuotaBuilder.addEventListener('click', () => {
        ui.quotaBuilderOpen = !ui.quotaBuilderOpen;
        renderQuotaBuilder();
    });

    el.btnAddQuotaLeague.addEventListener('click', () => {
        const lid = el.selectAddQuotaLeague.value;
        if (!lid) return;
        const total = (ui.draft.quotas || []).reduce((s, q) => s + (q.count || 0), 0);
        const addCount = total < 48 ? 1 : 0;
        ui.draft.quotas.push({ leagueId: lid, count: addCount, offset: 0 });
        renderQuotaBuilder();
    });

    el.btnApplyQuotas.addEventListener('click', applyDraftQuotas);

    el.btnClearAllDraft.addEventListener('click', () => {
        for (let i = 0; i < ui.draft.size; i++) ui.draft.teams[i] = null;
        renderWizard();
    });

    el.btnAutoFillDraft.addEventListener('click', () => {
        const d = ui.draft;
        const used = new Set(d.teams.slice(0, d.size).filter(Boolean).map((t) => t.name.toLowerCase()));
        const pool = CDB
            ? CDB.searchAllCompetitionTeams('', d.theme === 'liga1' ? 'bri_super_league' : null)
            : BE.getDefaultTeams(d.theme, 20);
        const fallbackPool = CDB ? CDB.searchAllCompetitionTeams('', null) : BE.getDefaultTeams(d.theme, 20);
        const combined = [...pool, ...fallbackPool];
        let ptr = 0;
        for (let i = 0; i < d.size; i++) {
            if (d.teams[i]) continue;
            while (ptr < combined.length && used.has(combined[ptr].name.toLowerCase())) ptr++;
            if (ptr < combined.length) {
                d.teams[i] = { ...combined[ptr] };
                used.add(combined[ptr].name.toLowerCase());
                ptr++;
            }
        }
        renderWizard();
    });

    el.btnPresetUCL.addEventListener('click', () => { ui.draft.teams = TD.getLocalCategory('ucl'); renderWizard(); });
    el.btnPresetLiga1.addEventListener('click', () => { ui.draft.teams = TD.getLocalCategory('liga1'); renderWizard(); });
    el.btnPresetTimnas.addEventListener('click', () => { ui.draft.teams = TD.getLocalCategory('national'); renderWizard(); });
    el.btnShuffleDraft.addEventListener('click', () => {
        const sub = ui.draft.teams.slice(0, ui.draft.size);
        for (let i = sub.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [sub[i], sub[j]] = [sub[j], sub[i]];
        }
        for (let i = 0; i < ui.draft.size; i++) ui.draft.teams[i] = sub[i];
        renderWizard();
    });
    el.inputStartEmpty.addEventListener('change', () => { ui.draft.startEmpty = el.inputStartEmpty.checked; renderWizard(); });

    el.btnWizardNext.addEventListener('click', () => { if (ui.wizardStep < 3) { ui.wizardStep++; renderWizard(); } });
    el.btnWizardPrev.addEventListener('click', () => { if (ui.wizardStep > 1) { ui.wizardStep--; renderWizard(); } });
    el.btnCloseTournamentModal.addEventListener('click', () => closeModal(el.tournamentModal));
    el.btnCancelTournamentModal.addEventListener('click', () => closeModal(el.tournamentModal));

    el.tournamentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (ui.wizardStep < 3) { ui.wizardStep++; renderWizard(); return; }
        const d = ui.draft;
        const hasAnyEmpty = d.teams.slice(0, d.size).some((t) => !t);
        if (d.mode !== 'knockout' && hasAnyEmpty) {
            renderWizard();
            return;
        }
        const sanitized = d.teams.slice(0, d.size).map((t, i) => {
            if (!t) return null;
            const name = (t.name || `Team ${i + 1}`).trim();
            const abbr = (t.abbr || TD.deriveAbbr(name)).trim().toUpperCase().slice(0, 3);
            return { name, abbr, color: t.color || '#1e40af', badge: t.badge || '' };
        });

        stopClock();
        tournament = BE.createTournament({
            name: el.inputTournamentName.value.trim() || 'STADIUM TOURNAMENT',
            theme: d.theme,
            mode: d.mode,
            playMode: d.playMode,
            halfMinutes: d.halfMinutes,
            allowExtraTime: d.allowExtraTime,
            twoLegKnockout: d.twoLegKnockout,
            homeAwayLeague: d.homeAwayLeague,
            groupCount: d.groupCount,
            qualifyPerGroup: d.qualifyPerGroup,
            bestExtraCount: d.bestExtraCount,
            size: d.size,
            includeThirdPlace: d.includeThirdPlace,
            regularKicks: d.regularKicks,
            regionalSplit: d.regionalSplit,
            tieBreaker: d.tieBreaker,
            matchesPerTeam: d.matchesPerTeam,
            broadcastSkin: d.broadcastSkin || 'ucl',
            logo: d.logo || '',
            regulationsSummary: d.regulationsSummary,
            teams: sanitized,
            startEmpty: d.mode === 'knockout' && d.startEmpty,
            randomizeDraw: false,
        });
        ui.selectedLeagueMd = 1;
        BE.saveTournament(tournament);
        closeModal(el.tournamentModal);
        setView(tournament.mode === 'knockout' ? 'bracket' : 'league');
    });

    // Team Picker Modal Events
    el.pickerTabs.querySelectorAll('.picker-tab').forEach((b) => {
        b.addEventListener('click', () => { ui.pickerTab = b.dataset.tab; renderPickerContent(); });
    });
    el.pickerLeagueFilter.addEventListener('change', () => {
        ui.pickerLeagueId = el.pickerLeagueFilter.value;
        renderPickerContent();
    });
    el.pickerSearchInput.addEventListener('input', () => {
        if (ui.pickerTab !== 'online' && ui.pickerTab !== 'custom') renderPickerContent();
    });
    el.pickerSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && ui.pickerTab === 'online') { e.preventDefault(); runOnlineSearch(); }
    });
    el.btnPickerSearch.addEventListener('click', runOnlineSearch);
    el.pickerCustomForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = el.customTeamName.value.trim();
        if (!name) return;
        selectTeamForSlot({
            name,
            abbr: (el.customTeamAbbr.value.trim() || TD.deriveAbbr(name)).toUpperCase().slice(0, 3),
            color: el.customTeamColor.value || '#1e40af',
            badge: el.customTeamBadge.value.trim(),
            league: 'Custom',
        });
        el.pickerCustomForm.reset();
        el.customTeamColor.value = '#dc2626';
    });
    el.btnClearSlot.addEventListener('click', () => {
        if (!ui.pickerTarget) return;
        if (ui.pickerTarget.type === 'wizard') {
            ui.draft.teams[ui.pickerTarget.index] = null;
            closeModal(el.teamPickerModal);
            renderWizard();
            return;
        }
        BE.setRoundZeroSlot(tournament, ui.pickerTarget.matchId, ui.pickerTarget.side, null);
        BE.saveTournament(tournament);
        closeModal(el.teamPickerModal);
        renderAll();
    });
    el.btnClosePickerModal.addEventListener('click', () => closeModal(el.teamPickerModal));
    el.btnCancelPicker.addEventListener('click', () => closeModal(el.teamPickerModal));

    // Edit Active Match Teams Modal
    el.btnOpenTeamSettings.addEventListener('click', () => {
        const m = getActiveMatch();
        if (!m) return;
        el.inputNameA.value = m.teamA.name;
        el.inputAbbrA.value = m.teamA.abbr;
        el.inputColorA.value = m.teamA.color;
        el.inputNameB.value = m.teamB.name;
        el.inputAbbrB.value = m.teamB.abbr;
        el.inputColorB.value = m.teamB.color;
        openModal(el.teamSettingsModal);
    });
    el.btnCloseTeamModal.addEventListener('click', () => closeModal(el.teamSettingsModal));
    el.btnCancelTeamModal.addEventListener('click', () => closeModal(el.teamSettingsModal));
    el.teamSettingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const m = getActiveMatch();
        if (!m) return;
        const nameA = el.inputNameA.value.trim() || 'Team A';
        const nameB = el.inputNameB.value.trim() || 'Team B';
        m.teamA = { ...m.teamA, name: nameA, abbr: (el.inputAbbrA.value.trim() || TD.deriveAbbr(nameA)).toUpperCase().slice(0, 3), color: el.inputColorA.value };
        m.teamB = { ...m.teamB, name: nameB, abbr: (el.inputAbbrB.value.trim() || TD.deriveAbbr(nameB)).toUpperCase().slice(0, 3), color: el.inputColorB.value };
        if (m.winner && m.scope === 'knockout') BE.syncProgression(tournament, m.id);
        BE.saveTournament(tournament);
        closeModal(el.teamSettingsModal);
        renderAll();
    });

    // Confirm Modal
    el.btnCloseConfirmX.addEventListener('click', () => closeModal(el.confirmModal));
    el.btnCancelConfirm.addEventListener('click', () => closeModal(el.confirmModal));
    el.btnAcceptConfirm.addEventListener('click', () => {
        const cb = ui.confirmCallback;
        ui.confirmCallback = null;
        closeModal(el.confirmModal);
        if (cb) cb();
    });

    /* ==========================================================================
       QUICK SCORE, TOP SCORERS, CLEAN BROADCAST & TOURNAMENT LIBRARY
       ========================================================================== */
    function openQuickScoreModal(match) {
        ui.quickScoreMatch = match;
        el.quickScoreSub.textContent = match.label || 'MATCH';
        el.qsTeamA.textContent = match.teamA.abbr;
        el.qsTeamB.textContent = match.teamB.abbr;
        el.qsInputA.value = match.clock ? match.clock.scoreA : 0;
        el.qsInputB.value = match.clock ? match.clock.scoreB : 0;
        openModal(el.quickScoreModal);
        setTimeout(() => el.qsInputA.select(), 40);
    }

    el.quickScoreForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const m = ui.quickScoreMatch;
        if (!m) return;
        const sA = Math.max(0, Math.min(99, parseInt(el.qsInputA.value, 10) || 0));
        const sB = Math.max(0, Math.min(99, parseInt(el.qsInputB.value, 10) || 0));
        m.clock.scoreA = sA;
        m.clock.scoreB = sB;
        m.clock.phase = 'FT';
        m.completed = true;
        m.winner = sA > sB ? 'A' : (sB > sA ? 'B' : 'DRAW');
        m.winReason = sA === sB ? `Imbang ${sA}-${sB} (Input Cepat)` : `Skor akhir ${sA}-${sB} (Input Cepat)`;
        BE.saveTournament(tournament);
        closeModal(el.quickScoreModal);
        renderAll();
    });

    el.btnCloseQuickScore.addEventListener('click', () => closeModal(el.quickScoreModal));
    el.btnCancelQuickScore.addEventListener('click', () => closeModal(el.quickScoreModal));

    // Top Scorers (Golden Boot) Modal
    function openTopScorersModal() {
        const list = BE.computeTopScorers(tournament);
        if (!list.length) {
            el.topScorersBody.innerHTML = `<div class="ledger-empty">BELUM ADA PENCETAK GOL TERCATAT.<br>ISI NAMA PEMAIN DI KOLOM PENCETAK GOL SEBELUM KLIK +GOL DI STADIUM LIVE.</div>`;
        } else {
            const rows = list.slice(0, 20).map((item, idx) => `
                <tr class="${idx === 0 ? 'champ-zone' : ''}">
                    <td>${idx + 1}</td>
                    <td>
                        <div class="standings-club-cell">
                            <span class="standings-color" style="background:${item.team.color};"></span>
                            <span class="standings-name">${item.scorer}</span>
                            <span class="group-tag-pill">${item.team.abbr}</span>
                        </div>
                    </td>
                    <td class="standings-pts" style="width:64px;">${item.goals}</td>
                </tr>
            `).join('');
            el.topScorersBody.innerHTML = `
                <table class="standings-table">
                    <thead>
                        <tr>
                            <th style="width:36px;">#</th>
                            <th class="col-club">PEMAIN / KLUB</th>
                            <th>GOL</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            `;
        }
        openModal(el.topScorersModal);
    }

    if (el.btnOpenTopScorers) el.btnOpenTopScorers.addEventListener('click', openTopScorersModal);
    el.btnCloseTopScorers.addEventListener('click', () => closeModal(el.topScorersModal));
    el.btnCloseTopScorersFoot.addEventListener('click', () => closeModal(el.topScorersModal));

    // Tournament Statistics Center View (Top Scorers, Assists, Club Goals, Clean Sheets, Best Defense, Most Wins)
    function renderStatsView() {
        const st = BE.computeTournamentStats(tournament);
        const isUCL = tournament.theme === 'ucl';
        if (el.statsTournamentName) el.statsTournamentName.textContent = tournament.name;
        if (el.statsModePill) {
            el.statsModePill.className = 'meta-pill ' + (isUCL ? 'accent-ucl' : 'accent-liga1');
        }

        el.statsKpiGrid.innerHTML = `
            <div class="stats-kpi-card">
                <span class="stats-kpi-label">TOTAL LAGA</span>
                <span class="stats-kpi-val">${st.summary.totalMatches}</span>
            </div>
            <div class="stats-kpi-card gold">
                <span class="stats-kpi-label">TOTAL GOL</span>
                <span class="stats-kpi-val">${st.summary.totalGoals}</span>
            </div>
            <div class="stats-kpi-card green">
                <span class="stats-kpi-label">GOL / LAGA</span>
                <span class="stats-kpi-val">${st.summary.avgGoals}</span>
            </div>
            <div class="stats-kpi-card red">
                <span class="stats-kpi-label">KARTU MERAH</span>
                <span class="stats-kpi-val">${st.summary.totalRedCards}</span>
            </div>
        `;

        el.statsTabs.querySelectorAll('.picker-tab').forEach((b) => {
            b.classList.toggle('active', b.dataset.stat === ui.statsTab);
        });

        const clubCell = (badge, color, name) => `
            <div class="standings-club-cell is-clickable-club" data-club-profile="${(name || '').replace(/"/g, '&quot;')}" title="Klik untuk lihat statistik &amp; skuad ${(name || '').replace(/"/g, '&quot;')}">
                <span class="standings-color" style="background:${color};"></span>
                ${badge ? `<img class="standings-badge" src="${badge}" alt="" loading="lazy" onerror="this.style.display='none'">` : ''}
                <span class="standings-name">${name}</span>
            </div>
        `;

        const playerCell = (playerName, teamName) => {
            const fi = CDB && CDB.getPlayerFlagInfo ? CDB.getPlayerFlagInfo(playerName, teamName) : null;
            const flagHtml = fi && fi.flagUrl
                ? `<img class="player-flag-img" src="${fi.flagUrl}" alt="${fi.nat || ''}" title="${fi.nat || ''}" loading="lazy" onerror="this.style.display='none'">`
                : '';
            return `<div class="stats-player-cell">${flagHtml}<span class="stats-player-name">${playerName}</span></div>`;
        };

        const emptyMsg = (msg) => `<div class="ledger-empty">${msg}</div>`;

        const renderPagerBar = (pagerKey, curPage, totalItems, perPage) => {
            const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
            if (totalPages <= 1) return '';
            const start = (curPage - 1) * perPage + 1;
            const end = Math.min(totalItems, curPage * perPage);
            return `
                <div class="pager-bar">
                    <span class="pager-info">${start}–${end} DARI ${totalItems}</span>
                    <div class="pager-controls">
                        <button type="button" class="pager-btn" data-pager="${pagerKey}" data-page="${curPage - 1}" ${curPage <= 1 ? 'disabled' : ''}>&lt; PREV</button>
                        <span class="pager-page">HAL ${curPage} / ${totalPages}</span>
                        <button type="button" class="pager-btn" data-pager="${pagerKey}" data-page="${curPage + 1}" ${curPage >= totalPages ? 'disabled' : ''}>NEXT &gt;</button>
                    </div>
                </div>
            `;
        };

        if (ui.statsTab === 'scorers') {
            const all = st.topScorers;
            if (!all.length) { el.statsTableBody.innerHTML = emptyMsg('BELUM ADA PENCETAK GOL TERCATAT.<br>MAIN ATAU SKIP PERTANDINGAN TERLEBIH DAHULU.'); return; }
            const perPage = 15;
            const totalPages = Math.max(1, Math.ceil(all.length / perPage));
            ui.statsScorersPage = Math.min(Math.max(1, ui.statsScorersPage || 1), totalPages);
            const startIdx = (ui.statsScorersPage - 1) * perPage;
            const list = all.slice(startIdx, startIdx + perPage);
            el.statsTableBody.innerHTML = `
                <table class="standings-table">
                    <thead><tr><th>#</th><th class="col-club">PEMAIN</th><th class="col-club">KLUB</th><th>AST</th><th>GOL</th></tr></thead>
                    <tbody>
                        ${list.map((p, i) => {
                            const rank = startIdx + i + 1;
                            return `
                                <tr class="${rank === 1 ? 'champ-zone' : ''}">
                                    <td>${rank}</td>
                                    <td>${playerCell(p.name, p.team)}</td>
                                    <td>${clubCell(p.badge, p.color, p.team)}</td>
                                    <td>${p.assists}</td>
                                    <td class="stats-highlight-num">${p.goals}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                ${renderPagerBar('stats_scorers', ui.statsScorersPage, all.length, perPage)}
            `;
            return;
        }

        if (ui.statsTab === 'assists') {
            const all = st.topAssists;
            if (!all.length) { el.statsTableBody.innerHTML = emptyMsg('BELUM ADA ASSIST TERCATAT.<br>MAIN ATAU SKIP PERTANDINGAN TERLEBIH DAHULU.'); return; }
            const perPage = 15;
            const totalPages = Math.max(1, Math.ceil(all.length / perPage));
            ui.statsAssistsPage = Math.min(Math.max(1, ui.statsAssistsPage || 1), totalPages);
            const startIdx = (ui.statsAssistsPage - 1) * perPage;
            const list = all.slice(startIdx, startIdx + perPage);
            el.statsTableBody.innerHTML = `
                <table class="standings-table">
                    <thead><tr><th>#</th><th class="col-club">PEMAIN</th><th class="col-club">KLUB</th><th>GOL</th><th>ASSIST</th></tr></thead>
                    <tbody>
                        ${list.map((p, i) => {
                            const rank = startIdx + i + 1;
                            return `
                                <tr class="${rank === 1 ? 'champ-zone' : ''}">
                                    <td>${rank}</td>
                                    <td>${playerCell(p.name, p.team)}</td>
                                    <td>${clubCell(p.badge, p.color, p.team)}</td>
                                    <td>${p.goals}</td>
                                    <td class="stats-highlight-num">${p.assists}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                ${renderPagerBar('stats_assists', ui.statsAssistsPage, all.length, perPage)}
            `;
            return;
        }

        if (ui.statsTab === 'club_goals') {
            const list = st.mostGoals.slice(0, 25);
            if (!list.length) { el.statsTableBody.innerHTML = emptyMsg('BELUM ADA PERTANDINGAN SELESAI.'); return; }
            el.statsTableBody.innerHTML = `
                <table class="standings-table">
                    <thead><tr><th>#</th><th class="col-club">KLUB</th><th>MAIN</th><th>GOL/LAGA</th><th>TOTAL GOL</th></tr></thead>
                    <tbody>
                        ${list.map((c, i) => `
                            <tr class="${i === 0 ? 'champ-zone' : ''}">
                                <td>${i + 1}</td>
                                <td>${clubCell(c.badge, c.color, c.team)}</td>
                                <td>${c.played}</td>
                                <td>${(c.gf / c.played).toFixed(2)}</td>
                                <td class="stats-highlight-num">${c.gf}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            return;
        }

        if (ui.statsTab === 'clean_sheets') {
            const list = st.mostCleanSheets.slice(0, 25);
            if (!list.length) { el.statsTableBody.innerHTML = emptyMsg('BELUM ADA PERTANDINGAN SELESAI.'); return; }
            el.statsTableBody.innerHTML = `
                <table class="standings-table">
                    <thead><tr><th>#</th><th class="col-club">KLUB</th><th>MAIN</th><th>KEBOBOLAN</th><th>CLEAN SHEET</th></tr></thead>
                    <tbody>
                        ${list.map((c, i) => `
                            <tr class="${i === 0 ? 'champ-zone' : ''}">
                                <td>${i + 1}</td>
                                <td>${clubCell(c.badge, c.color, c.team)}</td>
                                <td>${c.played}</td>
                                <td>${c.ga}</td>
                                <td class="stats-highlight-num">${c.cs}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            return;
        }

        if (ui.statsTab === 'defense') {
            const list = st.bestDefense.slice(0, 25);
            if (!list.length) { el.statsTableBody.innerHTML = emptyMsg('BELUM ADA PERTANDINGAN SELESAI.'); return; }
            el.statsTableBody.innerHTML = `
                <table class="standings-table">
                    <thead><tr><th>#</th><th class="col-club">KLUB</th><th>MAIN</th><th>CS</th><th>GA/LAGA</th><th>KEBOBOLAN</th></tr></thead>
                    <tbody>
                        ${list.map((c, i) => `
                            <tr class="${i === 0 ? 'champ-zone' : ''}">
                                <td>${i + 1}</td>
                                <td>${clubCell(c.badge, c.color, c.team)}</td>
                                <td>${c.played}</td>
                                <td>${c.cs}</td>
                                <td>${(c.ga / c.played).toFixed(2)}</td>
                                <td class="stats-highlight-num">${c.ga}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            return;
        }

        // Most Wins
        const list = st.mostWins.slice(0, 25);
        if (!list.length) { el.statsTableBody.innerHTML = emptyMsg('BELUM ADA PERTANDINGAN SELESAI.'); return; }
        el.statsTableBody.innerHTML = `
            <table class="standings-table">
                <thead><tr><th>#</th><th class="col-club">KLUB</th><th>MAIN</th><th>WIN RATE</th><th>MENANG</th></tr></thead>
                <tbody>
                    ${list.map((c, i) => `
                        <tr class="${i === 0 ? 'champ-zone' : ''}">
                            <td>${i + 1}</td>
                            <td>${clubCell(c.badge, c.color, c.team)}</td>
                            <td>${c.played}</td>
                            <td>${Math.round((c.won / c.played) * 100)}%</td>
                            <td class="stats-highlight-num">${c.won}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    if (el.statsTabs) {
        el.statsTabs.querySelectorAll('.picker-tab').forEach((b) => {
            b.addEventListener('click', () => {
                ui.statsTab = b.dataset.stat;
                renderStatsView();
            });
        });
    }

    // Tournament Library (Multi-Save Slots + Export/Import JSON)
    function renderLibraryModal() {
        const lib = BE.getLibrary();
        const hasCurrentInLib = lib.some((item) => item.id === tournament.id);
        const list = hasCurrentInLib ? lib : [tournament, ...lib];

        el.libraryList.innerHTML = '';
        list.forEach((item) => {
            const isCurrent = item.id === tournament.id;
            const row = document.createElement('div');
            row.className = 'library-item' + (isCurrent ? ' is-current' : '');
            const modeLabel = item.mode === 'league' ? 'LIGA' : (item.mode === 'group_knockout' ? 'GRUP+GUGUR' : 'KNOCKOUT');
            row.innerHTML = `
                <div>
                    <div class="library-item-title">${item.name}${isCurrent ? ' <span style="font-size:11px; color:var(--l1-gold);">[AKTIF]</span>' : ''}</div>
                    <div class="library-item-sub">${modeLabel} // ${item.size} TIM // ${(item.theme || 'ucl').toUpperCase()}</div>
                </div>
                <div style="display:flex; gap:6px;">
                    ${!isCurrent ? `<button type="button" class="desk-btn gold btn-load-trn" style="height:28px; padding:0 10px;">MUAT</button>` : ''}
                    ${!isCurrent ? `<button type="button" class="desk-btn danger btn-del-trn" style="height:28px; padding:0 10px;">HAPUS</button>` : ''}
                </div>
            `;
            const loadBtn = row.querySelector('.btn-load-trn');
            if (loadBtn) {
                loadBtn.addEventListener('click', () => {
                    stopClock();
                    tournament = item;
                    BE.saveTournament(tournament);
                    closeModal(el.libraryModal);
                    setView(tournament.mode === 'knockout' ? 'bracket' : 'league');
                });
            }
            const delBtn = row.querySelector('.btn-del-trn');
            if (delBtn) {
                delBtn.addEventListener('click', () => {
                    BE.deleteFromLibrary(item.id);
                    renderLibraryModal();
                });
            }
            el.libraryList.appendChild(row);
        });
    }

    el.btnOpenLibrary.addEventListener('click', () => {
        BE.saveTournament(tournament);
        renderLibraryModal();
        openModal(el.libraryModal);
    });
    el.btnCloseLibrary.addEventListener('click', () => closeModal(el.libraryModal));
    el.btnCloseLibraryFoot.addEventListener('click', () => closeModal(el.libraryModal));

    el.btnExportJSON.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(tournament, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const safeName = (tournament.name || 'turnamen').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        a.href = url;
        a.download = `${safeName}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 500);
    });

    el.btnDownloadTemplate.addEventListener('click', () => {
        const templateObj = {
            name: 'NAMA TURNAMEN KAMU 2026',
            theme: 'ucl',
            mode: 'group_knockout',
            playMode: 'match',
            halfMinutes: 5,
            groupCount: 2,
            qualifyPerGroup: 2,
            bestExtraCount: 0,
            homeAwayLeague: false,
            twoLegKnockout: false,
            allowExtraTime: true,
            includeThirdPlace: true,
            regularKicks: 5,
            randomizeDraw: true,
            teams: [
                { name: 'Tim 1', abbr: 'TM1', color: '#1d4ed8', badge: '' },
                { name: 'Tim 2', abbr: 'TM2', color: '#dc2626', badge: '' },
                { name: 'Tim 3', abbr: 'TM3', color: '#15803d', badge: '' },
                { name: 'Tim 4', abbr: 'TM4', color: '#eab308', badge: '' },
                { name: 'Tim 5', abbr: 'TM5', color: '#7e22ce', badge: '' },
                { name: 'Tim 6', abbr: 'TM6', color: '#ea580c', badge: '' },
                { name: 'Tim 7', abbr: 'TM7', color: '#0284c7', badge: '' },
                { name: 'Tim 8', abbr: 'TM8', color: '#e11d48', badge: '' },
            ],
        };
        const blob = new Blob([JSON.stringify(templateObj, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'template-turnamen.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 500);
    });

    el.inputImportJSON.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(String(reader.result));
                if (!parsed || !parsed.mode || !parsed.name) {
                    throw new Error('Format file JSON turnamen tidak valid (wajib ada "name" dan "mode").');
                }
                stopClock();
                // Support BOTH lightweight template JSON (has `teams` array) AND full exported backup JSON!
                const isTemplate = Array.isArray(parsed.teams) && !parsed.matches && !parsed.league && !parsed.groups;
                if (isTemplate) {
                    tournament = BE.createTournament({
                        name: parsed.name,
                        theme: parsed.theme || 'ucl',
                        mode: parsed.mode,
                        playMode: parsed.playMode || 'match',
                        halfMinutes: parsed.halfMinutes || 5,
                        groupCount: parsed.groupCount || 2,
                        qualifyPerGroup: parsed.qualifyPerGroup || 2,
                        bestExtraCount: parsed.bestExtraCount || 0,
                        homeAwayLeague: Boolean(parsed.homeAwayLeague),
                        twoLegKnockout: Boolean(parsed.twoLegKnockout),
                        allowExtraTime: parsed.allowExtraTime !== false,
                        includeThirdPlace: Boolean(parsed.includeThirdPlace),
                        regularKicks: parsed.regularKicks === 3 ? 3 : 5,
                        size: parsed.size || parsed.teams.length,
                        teams: parsed.teams,
                        randomizeDraw: parsed.randomizeDraw !== false,
                    });
                } else {
                    tournament = parsed;
                }
                ui.selectedLeagueMd = 1;
                BE.saveTournament(tournament);
                closeModal(el.libraryModal);
                setView(tournament.mode === 'knockout' ? 'bracket' : 'league');
            } catch (err) {
                askConfirm('Gagal Import JSON', err.message || 'File tidak valid.', () => {});
            } finally {
                el.inputImportJSON.value = '';
            }
        };
        reader.readAsText(file);
    });

    // Clean Broadcast / Nobar Mode
    el.btnCleanBroadcast.addEventListener('click', () => setCleanBroadcast(!ui.cleanBroadcast));
    el.btnExitBroadcast.addEventListener('click', () => setCleanBroadcast(false));

    // Added Time (+1', +3', +5') & Red Card Controls
    document.querySelectorAll('.added-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
            const m = getActiveMatch();
            if (!m || m.completed || isPenaltyPhaseActive(m)) return;
            const addVal = Number(btn.dataset.add);
            m.clock.addedMinutes = (m.clock.addedMinutes === addVal) ? 0 : addVal;
            BE.saveTournament(tournament);
            renderStadium();
        });
    });

    el.btnRedCardA.addEventListener('click', () => {
        const m = getActiveMatch();
        if (!m || m.completed) return;
        m.clock.redCardsA = ((m.clock.redCardsA || 0) + 1) % 5;
        triggerStageReaction(false, `${m.teamA.abbr} // KARTU MERAH`, 'RED CARD');
        audio.playRedCard();
        BE.saveTournament(tournament);
        renderStadium();
    });

    el.btnRedCardB.addEventListener('click', () => {
        const m = getActiveMatch();
        if (!m || m.completed) return;
        m.clock.redCardsB = ((m.clock.redCardsB || 0) + 1) % 5;
        triggerStageReaction(false, `${m.teamB.abbr} // KARTU MERAH`, 'RED CARD');
        audio.playRedCard();
        BE.saveTournament(tournament);
        renderStadium();
    });

    // Tactical Formation & Starting XI Editor (Stadium Live)
    function ensureMatchLineups(match) {
        if (!match || !CDB) return null;
        if (!match.lineups) match.lineups = {};
        if (!match.lineups.A && match.teamA) match.lineups.A = CDB.buildDefaultLineup(match.teamA, '4-3-3');
        if (!match.lineups.B && match.teamB) match.lineups.B = CDB.buildDefaultLineup(match.teamB, '4-3-3');
        return match.lineups;
    }

    function shortLastName(fullName) {
        const parts = (fullName || '').trim().split(/\s+/);
        if (parts.length <= 1) return fullName;
        const last = parts[parts.length - 1];
        return last.length >= 3 ? last : fullName;
    }

    const ICON_BALL_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><polygon points="12,7.2 15.8,10 14.3,14.5 9.7,14.5 8.2,10" fill="currentColor" stroke="none"/><path d="M12 2.5v4.7M21 9.5l-5.2.5M17.8 19.6l-3.5-5.1M6.2 19.6l3.5-5.1M3 9.5l5.2.5" stroke-width="1.5"/></svg>`;
    const ICON_BOOT_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 15.5c0-1.1.4-2.8 1.2-4.6l2.4-4.9c.3-.6 1-.8 1.6-.5.5.3.7.9.6 1.4l-.6 2.3c1.5 1.1 3.7 2.2 6.8 2.6 2.1.3 4 1.3 4 3.2 0 1.4-1.1 2-2.5 2H5.5C4.6 17 4 16.4 4 15.5zm2 2.5h2v1.6H6V18zm4.5 0h2v1.6h-2V18zm4.5 0h2v1.6h-2V18z"/></svg>`;

    function getMatchPlayerStatMap(match, side) {
        const stats = new Map(); // playerNameLower -> { g, a }
        if (!match || !match.clock || !Array.isArray(match.clock.goals)) return stats;
        // Scope to THIS MATCH ONLY in Stadium Live (overall season totals are shown in Club Profile Modal)
        match.clock.goals.forEach((ev) => {
            if (ev.team !== side) return;
            if (ev.scorer) {
                const k = ev.scorer.trim().toLowerCase();
                if (!stats.has(k)) stats.set(k, { g: 0, a: 0 });
                stats.get(k).g++;
            }
            if (ev.assist) {
                const k = ev.assist.trim().toLowerCase();
                if (!stats.has(k)) stats.set(k, { g: 0, a: 0 });
                stats.get(k).a++;
            }
        });
        return stats;
    }

    function handleFormationSlotClick(area, index) {
        const match = getActiveMatch();
        if (!match) return;
        const lineups = ensureMatchLineups(match);
        const lin = lineups[ui.formationSide];
        if (!lin) return;

        const sel = ui.formationSelected;
        if (!sel) {
            ui.formationSelected = { area, index };
            renderInlineFormation(match);
            return;
        }
        if (sel.area === area && sel.index === index) {
            ui.formationSelected = null;
            renderInlineFormation(match);
            return;
        }

        if (sel.area === 'starter' && area === 'starter') {
            const p1 = lin.starters[sel.index];
            const p2 = lin.starters[index];
            const slot1 = p1.slotPos;
            const slot2 = p2.slotPos;
            lin.starters[sel.index] = { ...p2, slotPos: slot1 };
            lin.starters[index] = { ...p1, slotPos: slot2 };
        } else if (sel.area === 'starter' && area === 'bench') {
            const st = lin.starters[sel.index];
            const bn = lin.bench[index];
            lin.starters[sel.index] = { ...bn, slotPos: st.slotPos };
            lin.bench[index] = { ...st };
        } else if (sel.area === 'bench' && area === 'starter') {
            const bn = lin.bench[sel.index];
            const st = lin.starters[index];
            lin.starters[index] = { ...bn, slotPos: st.slotPos };
            lin.bench[sel.index] = { ...st };
        } else {
            const tmp = lin.bench[sel.index];
            lin.bench[sel.index] = lin.bench[index];
            lin.bench[index] = tmp;
        }

        ui.formationSelected = null;
        BE.saveTournament(tournament);
        renderInlineFormation(match);
    }

    function renderInlineFormation(match) {
        if (!match || !CDB || !el.tacticalPitchRows) return;
        const lineups = ensureMatchLineups(match);
        const side = ui.formationSide;
        const team = side === 'A' ? match.teamA : match.teamB;
        const lin = lineups[side];
        if (!team || !lin) return;

        const isUCL = tournament.theme === 'ucl';
        const activeCls = isUCL ? ' active-ucl' : ' active-liga1';
        el.btnFormTeamA.textContent = match.teamA.abbr;
        el.btnFormTeamB.textContent = match.teamB.abbr;
        el.btnFormTeamA.className = 'seg-btn' + (side === 'A' ? activeCls : '');
        el.btnFormTeamB.className = 'seg-btn' + (side === 'B' ? activeCls : '');

        el.selectFormationShape.value = lin.formation || '4-3-3';
        el.historyCount.textContent = `${lin.formation} // ${team.abbr}`;
        const fmt = CDB.FORMATIONS[lin.formation] || CDB.FORMATIONS['4-3-3'];
        const statMap = getMatchPlayerStatMap(match, side);

        // Render 11 interactive starters on the green pitch WITH FotMob-style Boot (Assist) & Ball (Goal) badges!
        el.tacticalPitchRows.innerHTML = '';
        let cursor = 0;
        fmt.rows.forEach(([rowPos, count]) => {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'pitch-row';
            for (let k = 0; k < count && cursor < lin.starters.length; k++) {
                const idx = cursor++;
                const p = lin.starters[idx];
                const st = statMap.get((p.name || '').trim().toLowerCase());
                const aBadge = st && st.a > 0 ? `<span class="pitch-badge-assist" title="${st.a} Assist">${ICON_BOOT_SVG}${st.a}</span>` : '';
                const gBadge = st && st.g > 0 ? `<span class="pitch-badge-goal" title="${st.g} Gol">${ICON_BALL_SVG}${st.g}</span>` : '';
                const capInline = p.cap ? `<span class="pitch-cap-inline" title="Kapten">C</span>` : '';
                const numSub = (p.no !== null && p.no !== undefined && p.no !== '') ? `<span class="pitch-num-sub">${p.no}</span>` : '';
                const isSel = ui.formationSelected && ui.formationSelected.area === 'starter' && ui.formationSelected.index === idx;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'pitch-player-node' + (isSel ? ' is-selected' : '');
                btn.title = `${p.name} (${p.pos || rowPos}${p.nat ? ' • ' + p.nat : ''})${st ? ` — ${st.g} Gol, ${st.a} Assist` : ''} — klik untuk tukar`;
                const jerseyBg = rowPos === 'GK' ? '#d97706' : (team.color || '#1e40af');
                btn.innerHTML = `
                    <span class="pitch-jersey" style="background:${jerseyBg};">
                        ${p.no ?? '•'}
                        ${aBadge}
                        ${gBadge}
                    </span>
                    <span class="pitch-name-line">${capInline}${numSub}<span class="pitch-name-text">${shortLastName(p.name)}</span></span>
                `;
                btn.addEventListener('click', () => handleFormationSlotClick('starter', idx));
                rowDiv.appendChild(btn);
            }
            el.tacticalPitchRows.appendChild(rowDiv);
        });

        if (ui.formationSelected) {
            const picked = ui.formationSelected.area === 'starter'
                ? lin.starters[ui.formationSelected.index]
                : lin.bench[ui.formationSelected.index];
            el.formationSelectionHint.textContent = picked ? `TUKAR: ${shortLastName(picked.name).toUpperCase()}` : 'PILIH';
        } else {
            el.formationSelectionHint.textContent = `${lin.bench.length} SUB`;
        }

        // Render Bench list with live FotMob-style Boot (Assist) & Ball (Goal) icon badges
        el.formationBenchList.innerHTML = '';
        if (!lin.bench.length) {
            el.formationBenchList.innerHTML = `<div class="ledger-empty" style="padding:14px;">KOSONG</div>`;
        } else {
            lin.bench.forEach((p, idx) => {
                const st = statMap.get((p.name || '').trim().toLowerCase());
                const aBadge = st && st.a > 0 ? `<span class="bench-icon-pill" title="${st.a} Assist">${ICON_BOOT_SVG}${st.a}</span>` : '';
                const gBadge = st && st.g > 0 ? `<span class="bench-icon-pill" title="${st.g} Gol">${ICON_BALL_SVG}${st.g}</span>` : '';
                const isSel = ui.formationSelected && ui.formationSelected.area === 'bench' && ui.formationSelected.index === idx;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'bench-player-row' + (isSel ? ' is-selected' : '');
                const posCls = ['FW', 'MF', 'DF', 'GK'].includes(p.pos) ? p.pos : 'MF';
                btn.innerHTML = `
                    <span class="bench-pos-pill ${posCls}">${p.pos || '—'}</span>
                    <span class="bench-num">${p.no ?? '—'}</span>
                    <span class="bench-name">${p.name}</span>
                    <span class="bench-stat-wrap">${aBadge}${gBadge}</span>
                `;
                btn.addEventListener('click', () => handleFormationSlotClick('bench', idx));
                el.formationBenchList.appendChild(btn);
            });
        }
    }

    if (el.btnFormTeamA) el.btnFormTeamA.addEventListener('click', () => { ui.formationSide = 'A'; ui.formationSelected = null; renderInlineFormation(getActiveMatch()); });
    if (el.btnFormTeamB) el.btnFormTeamB.addEventListener('click', () => { ui.formationSide = 'B'; ui.formationSelected = null; renderInlineFormation(getActiveMatch()); });
    if (el.selectFormationShape) {
        el.selectFormationShape.addEventListener('change', () => {
            const m = getActiveMatch();
            if (!m || !CDB) return;
            const team = ui.formationSide === 'A' ? m.teamA : m.teamB;
            ensureMatchLineups(m);
            m.lineups[ui.formationSide] = CDB.buildDefaultLineup(team, el.selectFormationShape.value);
            ui.formationSelected = null;
            BE.saveTournament(tournament);
            renderInlineFormation(m);
        });
    }
    if (el.btnResetFormation) {
        el.btnResetFormation.addEventListener('click', () => {
            const m = getActiveMatch();
            if (!m || !CDB) return;
            const team = ui.formationSide === 'A' ? m.teamA : m.teamB;
            ensureMatchLineups(m);
            m.lineups[ui.formationSide] = CDB.buildDefaultLineup(team, m.lineups[ui.formationSide]?.formation || '4-3-3');
            ui.formationSelected = null;
            BE.saveTournament(tournament);
            renderInlineFormation(m);
        });
    }
    if (el.formationAddPlayerForm) {
        el.formationAddPlayerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const m = getActiveMatch();
            if (!m) return;
            const name = (el.inputCustomPlayerName.value || '').trim();
            if (!name) return;
            const pos = el.selectCustomPlayerPos.value || 'FW';
            const lin = ensureMatchLineups(m)[ui.formationSide];
            lin.bench.unshift({ name, no: null, nat: '', pos, cap: false, loan: false });
            el.inputCustomPlayerName.value = '';
            BE.saveTournament(tournament);
            renderInlineFormation(m);
        });
    }

    /* ==========================================================================
       CLUB PROFILE MODAL (SEASON FORMATION, SQUAD, MATCH HISTORY, TOP PLAYERS)
       ========================================================================== */
    let activeClubProfile = { name: '', tab: 'formation', data: null, scorersPage: 1, assistsPage: 1 };

    function openClubProfile(clubName) {
        if (!clubName || !el.clubProfileModal) return;
        const data = BE.computeClubProfile(tournament, clubName);
        if (!data) return;
        activeClubProfile = { name: data.team.name, tab: 'formation', data, scorersPage: 1, assistsPage: 1 };

        el.clubProfileColorBar.style.background = data.team.color || '#1e40af';
        if (data.team.badge) {
            el.clubProfileBadge.src = data.team.badge;
            el.clubProfileBadge.classList.remove('hidden');
        } else {
            el.clubProfileBadge.classList.add('hidden');
        }
        el.clubProfileName.textContent = data.team.name;
        const formHtml = data.record.form.length
            ? data.record.form.map((f) => `<span class="form-pip ${f}" style="display:inline-flex;width:16px;height:16px;font-size:9px;margin-left:2px;">${f}</span>`).join('')
            : 'BELUM ADA LAGA';
        el.clubProfileSub.innerHTML = `${data.team.abbr || ''} // ${tournament.name} &nbsp; ${formHtml}`;

        const r = data.record;
        const gdStr = r.gd > 0 ? `+${r.gd}` : `${r.gd}`;
        el.clubProfileKpis.innerHTML = `
            <div class="cp-kpi"><span class="cp-kpi-label">MAIN</span><span class="cp-kpi-val">${r.played}</span></div>
            <div class="cp-kpi"><span class="cp-kpi-label">M-S-K</span><span class="cp-kpi-val">${r.won}-${r.drawn}-${r.lost}</span></div>
            <div class="cp-kpi"><span class="cp-kpi-label">GOL (GM-GK)</span><span class="cp-kpi-val">${r.gf}-${r.ga}</span></div>
            <div class="cp-kpi"><span class="cp-kpi-label">SELISIH</span><span class="cp-kpi-val">${gdStr}</span></div>
            <div class="cp-kpi"><span class="cp-kpi-label">CLEAN SHEET</span><span class="cp-kpi-val is-green">${r.cs}</span></div>
            <div class="cp-kpi"><span class="cp-kpi-label">POIN</span><span class="cp-kpi-val is-gold">${r.pts}</span></div>
        `;

        renderClubProfileBody();
        openModal(el.clubProfileModal);
    }

    function renderClubProfileBody() {
        const { data, tab } = activeClubProfile;
        if (!data || !el.clubProfileBody) return;

        el.clubProfileTabs.querySelectorAll('.picker-tab').forEach((b) => {
            b.classList.toggle('active', b.dataset.cptab === tab);
        });

        const getFlagHtml = (playerName) => {
            const fi = CDB && CDB.getPlayerFlagInfo ? CDB.getPlayerFlagInfo(playerName, data.team.name) : null;
            return fi && fi.flagUrl
                ? `<img class="player-flag-img" src="${fi.flagUrl}" alt="${fi.nat || ''}" title="${fi.nat || ''}" loading="lazy" onerror="this.style.display='none'">`
                : '';
        };

        const lin = data.savedLineup || (CDB ? CDB.buildDefaultLineup(data.team, '4-3-3') : { formation: '4-3-3', starters: [], bench: [] });

        if (tab === 'formation') {
            const fmt = (CDB && CDB.FORMATIONS[lin.formation]) || { rows: [['FW', 3], ['MF', 3], ['DF', 4], ['GK', 1]] };

            let cursor = 0;
            const pitchRowsHtml = fmt.rows.map(([rowPos, count]) => {
                let rowInner = '';
                for (let k = 0; k < count && cursor < lin.starters.length; k++) {
                    const p = lin.starters[cursor++];
                    const st = data.playerMap.get((p.name || '').trim().toLowerCase());
                    const aBadge = st && st.assists > 0 ? `<span class="pitch-badge-assist" title="${st.assists} Assist">${ICON_BOOT_SVG}${st.assists}</span>` : '';
                    const gBadge = st && st.goals > 0 ? `<span class="pitch-badge-goal" title="${st.goals} Gol">${ICON_BALL_SVG}${st.goals}</span>` : '';
                    const capInline = p.cap ? `<span class="pitch-cap-inline" title="Kapten">C</span>` : '';
                    const numSub = (p.no !== null && p.no !== undefined && p.no !== '') ? `<span class="pitch-num-sub">${p.no}</span>` : '';
                    const jerseyBg = rowPos === 'GK' ? '#d97706' : (data.team.color || '#1e40af');
                    rowInner += `
                        <div class="pitch-player-node" style="cursor:default;" title="${p.name}${st ? ` — ${st.goals} Gol, ${st.assists} Assist` : ''}">
                            <span class="pitch-jersey" style="background:${jerseyBg};">
                                ${p.no ?? '•'}
                                ${aBadge}
                                ${gBadge}
                            </span>
                            <span class="pitch-name-line">${capInline}${numSub}<span class="pitch-name-text">${shortLastName(p.name)}</span></span>
                        </div>
                    `;
                }
                return `<div class="pitch-row">${rowInner}</div>`;
            }).join('');

            el.clubProfileBody.innerHTML = `
                <div class="cp-formation-only">
                    <div class="cp-pitch-caption">
                        <span>STARTING XI (${lin.formation || '4-3-3'})</span>
                        <span>STATISTIK TOTAL MUSIM</span>
                    </div>
                    <div class="tactical-pitch cp-pitch-solo">
                        <div class="pitch-markings" aria-hidden="true">
                            <div class="pitch-box-top"></div>
                            <div class="pitch-midline"></div>
                            <div class="pitch-circle"></div>
                            <div class="pitch-box-bottom"></div>
                        </div>
                        <div class="tactical-pitch-rows">${pitchRowsHtml}</div>
                    </div>
                </div>
            `;
            return;
        }

        if (tab === 'squad') {
            const allSquad = [
                ...lin.starters.map((p) => ({ ...p, isStarter: true })),
                ...lin.bench.map((p) => ({ ...p, isStarter: false })),
            ];

            const POS_GROUPS = [
                { key: 'GK', label: 'PENJAGA GAWANG (GK)' },
                { key: 'DF', label: 'BEK (DF)' },
                { key: 'MF', label: 'GELANDANG (MF)' },
                { key: 'FW', label: 'PENYERANG (FW)' },
            ];

            const byPos = { GK: [], DF: [], MF: [], FW: [] };
            allSquad.forEach((p) => {
                const pos = ['GK', 'DF', 'MF', 'FW'].includes(p.pos) ? p.pos : 'MF';
                byPos[pos].push(p);
            });

            const sortPlayers = (arr) => arr.sort((a, b) => {
                const na = (a.no !== null && a.no !== undefined && a.no !== '') ? Number(a.no) : 999;
                const nb = (b.no !== null && b.no !== undefined && b.no !== '') ? Number(b.no) : 999;
                return (na - nb) || (a.name || '').localeCompare(b.name || '');
            });

            const groupsHtml = POS_GROUPS.map(({ key, label }) => {
                const list = sortPlayers(byPos[key]);
                if (!list.length) return '';
                const rows = list.map((p) => {
                    const st = data.playerMap.get((p.name || '').trim().toLowerCase());
                    const aPill = st && st.assists > 0 ? `<span class="bench-icon-pill" title="${st.assists} Assist">${ICON_BOOT_SVG}${st.assists}</span>` : '';
                    const gPill = st && st.goals > 0 ? `<span class="bench-icon-pill" title="${st.goals} Gol">${ICON_BALL_SVG}${st.goals}</span>` : '';
                    const capTag = p.cap ? `<span class="pitch-cap-inline" style="margin-right:2px;" title="Kapten">C</span>` : '';
                    const starterTag = p.isStarter ? `<span class="cp-starter-tag">XI</span>` : '';
                    return `
                        <div class="cp-squad-row ${p.isStarter ? 'is-starter' : ''}">
                            <span class="bench-pos-pill ${key}">${key}</span>
                            <span class="bench-num">${p.no ?? '—'}</span>
                            ${getFlagHtml(p.name)}
                            <span class="bench-name">${capTag}${p.name}</span>
                            ${starterTag}
                            <span class="bench-stat-wrap">${aPill}${gPill}</span>
                        </div>
                    `;
                }).join('');
                return `
                    <div class="cp-pos-section">
                        <div class="cp-pos-head">
                            <span class="bench-pos-pill ${key}">${key}</span>
                            <span>${label}</span>
                            <span class="cp-pos-count">${list.length} PEMAIN</span>
                        </div>
                        <div class="cp-pos-grid">${rows}</div>
                    </div>
                `;
            }).join('');

            el.clubProfileBody.innerHTML = groupsHtml || `<div class="ledger-empty">TIDAK ADA DATA SKUAD</div>`;
            return;
        }

        if (tab === 'matches') {
            if (!data.matches.length) {
                el.clubProfileBody.innerHTML = `<div class="ledger-empty">BELUM ADA JADWAL PERTANDINGAN UNTUK KLUB INI.</div>`;
                return;
            }
            const completed = data.matches.filter((m) => m.completed).reverse();
            const upcoming = data.matches.filter((m) => !m.completed);
            const ordered = [...completed, ...upcoming];

            el.clubProfileBody.innerHTML = `
                <div class="cp-match-list">
                    ${ordered.map((m) => {
                        const oppBadge = m.opponent.badge
                            ? `<img class="standings-badge" src="${m.opponent.badge}" alt="" loading="lazy" onerror="this.style.display='none'">`
                            : '';
                        const scoreStr = m.completed ? `${m.myScore} - ${m.oppScore}` : 'VS';
                        const resLabel = m.completed ? m.result : 'JADWAL';
                        const scorersStr = m.clubGoalEvents.length
                            ? m.clubGoalEvents.map((e) => `${e.scorer || 'Gol'}${e.min ? ` ${e.min}'` : ''}`).join(', ')
                            : '';
                        return `
                            <div class="cp-match-row">
                                <span class="cp-match-stage">${m.stage}</span>
                                <span class="cp-match-ha">${m.isHome ? 'H' : 'A'}</span>
                                <div class="cp-match-opp">
                                    <div class="cp-match-opp-main">
                                        <span class="standings-color" style="background:${m.opponent.color || '#475569'};"></span>
                                        ${oppBadge}
                                        <span>${m.opponent.name}</span>
                                    </div>
                                    ${scorersStr ? `<span class="cp-match-scorers">⚽ ${scorersStr}</span>` : ''}
                                </div>
                                <div class="cp-match-score-wrap">
                                    <span class="cp-match-score">${scoreStr}</span>
                                    <span class="cp-res-pill ${m.result}">${resLabel}</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
            return;
        }

        if (tab === 'leaders') {
            const perPage = 8;
            const buildMiniPager = (pagerKey, curPage, totalItems) => {
                const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
                if (totalPages <= 1) return '';
                return `
                    <div class="pager-bar is-compact">
                        <button type="button" class="pager-btn" data-pager="${pagerKey}" data-page="${curPage - 1}" ${curPage <= 1 ? 'disabled' : ''}>&lt;</button>
                        <span class="pager-page">${curPage} / ${totalPages}</span>
                        <button type="button" class="pager-btn" data-pager="${pagerKey}" data-page="${curPage + 1}" ${curPage >= totalPages ? 'disabled' : ''}>&gt;</button>
                    </div>
                `;
            };

            const sTotalPages = Math.max(1, Math.ceil(data.topScorers.length / perPage));
            activeClubProfile.scorersPage = Math.min(Math.max(1, activeClubProfile.scorersPage || 1), sTotalPages);
            const sStart = (activeClubProfile.scorersPage - 1) * perPage;
            const sSlice = data.topScorers.slice(sStart, sStart + perPage);

            const scorerRows = sSlice.length
                ? sSlice.map((p, i) => `
                    <div class="cp-leader-row">
                        <div class="stats-player-cell" style="padding-left:0;">
                            <span style="font-family:var(--font-mono);color:var(--ink-muted);width:20px;">${sStart + i + 1}.</span>
                            ${getFlagHtml(p.name)}
                            <span class="stats-player-name">${p.name}</span>
                        </div>
                        <span class="cp-leader-val">${p.goals} <span style="font-size:10px;color:var(--ink-muted);font-weight:500;">(${p.assists}A)</span></span>
                    </div>
                `).join('')
                : `<div class="ledger-empty" style="padding:18px;">BELUM ADA GOL</div>`;

            const aTotalPages = Math.max(1, Math.ceil(data.topAssists.length / perPage));
            activeClubProfile.assistsPage = Math.min(Math.max(1, activeClubProfile.assistsPage || 1), aTotalPages);
            const aStart = (activeClubProfile.assistsPage - 1) * perPage;
            const aSlice = data.topAssists.slice(aStart, aStart + perPage);

            const assistRows = aSlice.length
                ? aSlice.map((p, i) => `
                    <div class="cp-leader-row">
                        <div class="stats-player-cell" style="padding-left:0;">
                            <span style="font-family:var(--font-mono);color:var(--ink-muted);width:20px;">${aStart + i + 1}.</span>
                            ${getFlagHtml(p.name)}
                            <span class="stats-player-name">${p.name}</span>
                        </div>
                        <span class="cp-leader-val">${p.assists} <span style="font-size:10px;color:var(--ink-muted);font-weight:500;">(${p.goals}G)</span></span>
                    </div>
                `).join('')
                : `<div class="ledger-empty" style="padding:18px;">BELUM ADA ASSIST</div>`;

            el.clubProfileBody.innerHTML = `
                <div class="cp-leaders-grid">
                    <div class="cp-leader-card">
                        <div class="cp-leader-title">${ICON_BALL_SVG} TOP SKOR KLUB <span style="margin-left:auto;color:var(--ink-muted);font-weight:600;">${data.topScorers.length}</span></div>
                        ${scorerRows}
                        ${buildMiniPager('cp_scorers', activeClubProfile.scorersPage, data.topScorers.length)}
                    </div>
                    <div class="cp-leader-card">
                        <div class="cp-leader-title">${ICON_BOOT_SVG} TOP ASSIST KLUB <span style="margin-left:auto;color:var(--ink-muted);font-weight:600;">${data.topAssists.length}</span></div>
                        ${assistRows}
                        ${buildMiniPager('cp_assists', activeClubProfile.assistsPage, data.topAssists.length)}
                    </div>
                </div>
            `;
        }
    }

    if (el.clubProfileTabs) {
        el.clubProfileTabs.querySelectorAll('.picker-tab').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeClubProfile.tab = btn.dataset.cptab || 'squad';
                renderClubProfileBody();
            });
        });
    }
    if (el.btnCloseClubProfile) el.btnCloseClubProfile.addEventListener('click', () => closeModal(el.clubProfileModal));
    if (el.btnCloseClubProfileFoot) el.btnCloseClubProfileFoot.addEventListener('click', () => closeModal(el.clubProfileModal));

    // Delegated click handler: Club Profile triggers + Pagination buttons
    document.addEventListener('click', (e) => {
        const pagerBtn = e.target.closest('.pager-btn[data-pager]');
        if (pagerBtn && !pagerBtn.disabled) {
            const key = pagerBtn.getAttribute('data-pager');
            const nextPage = parseInt(pagerBtn.getAttribute('data-page'), 10) || 1;
            if (key === 'stats_scorers') { ui.statsScorersPage = nextPage; renderStatsView(); return; }
            if (key === 'stats_assists') { ui.statsAssistsPage = nextPage; renderStatsView(); return; }
            if (key === 'cp_scorers') { activeClubProfile.scorersPage = nextPage; renderClubProfileBody(); return; }
            if (key === 'cp_assists') { activeClubProfile.assistsPage = nextPage; renderClubProfileBody(); return; }
        }
        const trigger = e.target.closest('[data-club-profile]');
        if (!trigger) return;
        const clubName = trigger.getAttribute('data-club-profile');
        if (clubName) openClubProfile(clubName);
    });

    [el.tournamentModal, el.teamSettingsModal, el.confirmModal, el.teamPickerModal, el.editRulesModal, el.quickScoreModal, el.topScorersModal, el.libraryModal, el.clubProfileModal].forEach((m) => {
        m.addEventListener('click', (e) => { if (e.target === m) closeModal(m); });
    });

    /* ==========================================================================
       BRACKET DRAG-TO-PAN + KEYBOARD SHORTCUTS
       ========================================================================== */
    const pan = { pointerDown: false, hasDragged: false, suppressClick: false, spaceHeld: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 };

    el.bracketCanvasWrap.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        if (!pan.spaceHeld && e.target.closest('button, input')) return;
        pan.pointerDown = true;
        pan.hasDragged = false;
        pan.startX = e.clientX;
        pan.startY = e.clientY;
        pan.scrollLeft = el.bracketCanvasWrap.scrollLeft;
        pan.scrollTop = el.bracketCanvasWrap.scrollTop;
        if (pan.spaceHeld) { e.preventDefault(); el.bracketCanvasWrap.classList.add('is-grabbing'); }
    });

    window.addEventListener('mousemove', (e) => {
        if (!pan.pointerDown) return;
        const dx = e.clientX - pan.startX;
        const dy = e.clientY - pan.startY;
        if (!pan.hasDragged && (pan.spaceHeld || Math.hypot(dx, dy) > 5)) {
            pan.hasDragged = true;
            el.bracketCanvasWrap.classList.add('is-grabbing');
        }
        if (pan.hasDragged) {
            e.preventDefault();
            el.bracketCanvasWrap.scrollLeft = pan.scrollLeft - dx;
            el.bracketCanvasWrap.scrollTop = pan.scrollTop - dy;
        }
    });

    function endPan() {
        if (!pan.pointerDown) return;
        if (pan.hasDragged) { pan.suppressClick = true; setTimeout(() => { pan.suppressClick = false; }, 60); }
        pan.pointerDown = false;
        pan.hasDragged = false;
        el.bracketCanvasWrap.classList.remove('is-grabbing');
    }

    window.addEventListener('mouseup', endPan);
    el.bracketCanvasWrap.addEventListener('mouseleave', () => { if (!pan.hasDragged) endPan(); });
    el.bracketCanvasWrap.addEventListener('click', (e) => {
        if (pan.suppressClick || pan.spaceHeld) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    window.addEventListener('resize', () => { if (ui.view === 'bracket') requestAnimationFrame(drawBracketConnectors); });

    window.addEventListener('keydown', (e) => {
        const allModals = [el.quickMatchModal, el.tournamentModal, el.teamSettingsModal, el.confirmModal, el.teamPickerModal, el.editRulesModal, el.quickScoreModal, el.topScorersModal, el.libraryModal, el.clubProfileModal].filter(Boolean);
        const anyModal = allModals.some((m) => m.classList.contains('open'));
        if (anyModal) {
            if (e.key === 'Escape') {
                allModals.forEach(closeModal);
            }
            return;
        }
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        if (e.key === 'Escape' && ui.cleanBroadcast) {
            setCleanBroadcast(false);
            return;
        }

        if (e.code === 'Space') {
            if (ui.view === 'bracket') {
                e.preventDefault();
                if (!pan.spaceHeld) { pan.spaceHeld = true; el.bracketCanvasWrap.classList.add('space-pan-ready'); }
                return;
            }
            if (ui.view === 'stadium' && !isPenaltyPhaseActive(getActiveMatch())) {
                e.preventDefault();
                el.btnToggleClock.click();
                return;
            }
        }

        const key = e.key.toLowerCase();
        if (key === 'f' && ui.view === 'stadium') { setCleanBroadcast(!ui.cleanBroadcast); return; }
        if (key === 'm') el.btnAudioToggle.click();
        else if (key === 't') setTheme(tournament.theme === 'ucl' ? 'liga1' : 'ucl');
        else if (ui.view === 'stadium') {
            const inPen = isPenaltyPhaseActive(getActiveMatch());
            if (inPen) {
                if (key === 'g' || key === 'o') recordPenaltyKick(true);
                else if (key === 'x') recordPenaltyKick(false);
                else if (key === 'z') undoLastAction();
            } else {
                if (key === 'a') recordMatchGoal('A');
                else if (key === 'd') recordMatchGoal('B');
                else if (key === 'z') undoLastAction();
            }
        }
    });

    window.addEventListener('keyup', (e) => {
        if (e.code === 'Space') {
            pan.spaceHeld = false;
            el.bracketCanvasWrap.classList.remove('space-pan-ready');
            if (!pan.pointerDown) el.bracketCanvasWrap.classList.remove('is-grabbing');
        }
    });

    // Boot
    renderAll();
})();
