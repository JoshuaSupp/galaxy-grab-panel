import { getTranslation } from "../../../helpers/helper";
import { gameSDKV2 } from "../../../websocket";
import { CRASH_GAME_IDS } from "../../../utils/constants";
import { gameIdG } from "../../../index";
import { storeClass } from "../../../classes/GamePlay";
import {getTranslatedText, initializeTranslation} from "../../../helpers/translationHelper";
import { SoundService } from "../../../services/soundService";

export interface BetData {
    player: string;
    betAmount: number;
    multiplier: number;
    winAmount: number;
    status: 'win' | 'loss' | 'active';
    betId?: string;
    roundId?: string;
    avatar?: string;
    userCode?: string;
}

export interface LiveBetData {
    userId: string;
    userCode: string;
    operatorId: string;
    betAmount: number;
    winningAmount: number;
    escapeRate: number;
    username: string;
    avatar: string;
}

export class PanelTable {
    private currentTab: 'all' | 'previous' | 'top' = 'all';
    private betData: BetData[] = [];
    private topBetsData: BetData[] = [];
    private myBetsData: BetData[] = [];
    private crashService: any;
    private userCodeToUsernameMap: Map<string, string> = new Map();
    private roundStats: { totalCashedOutAmount: number; connectedUserCount: number ; totalBets: number} = { totalCashedOutAmount: 0, connectedUserCount: 0, totalBets: 0 };
    private crashRate: string = "";
    private loadingStates: { [key: string]: boolean } = { all: false, previous: false, top: false };
    private timeoutIds: Set<number> = new Set();


    constructor() {
        this.betData = [];
        initializeTranslation();
        
        // this.betData = [
        //     {
        //         player: "Player1",
        //         betAmount: 10.00,
        //         multiplier: 2.5,
        //         winAmount: 25.00,
        //         status: 'win'
        //     },
        //     {
        //         player: "Player2", 
        //         betAmount: 5.00,
        //         multiplier: 1.8,
        //         winAmount: 9.00,
        //         status: 'win'
        //     },
        //     {
        //         player: "Player3",
        //         betAmount: 15.00,
        //         multiplier: 1.01,
        //         winAmount: 0,
        //         status: 'loss'
        //     }
        // ];
        
        this.setupCrashServiceIntegration();
        this.currencyCode;
        this.setTimeout(() => this.updateContainerBackground(), 100);

        let lastAvatar = storeClass.getPlayer()?.avatar;
        storeClass.onPlayerChange((player) => {
            if (player && player.avatar !== lastAvatar) {
                lastAvatar = player.avatar;
                this.refreshTable();
            }
        });
    }

    private get currencyCode(): string {
        const config = this.crashService.getConfig();
        return config?.gameSettings.currencySettings.currencyCode || '';
    }

    private getCurrency(): string {
        // Priority 1: Get from URL parameters (case-insensitive key match)
        const urlParams = new URLSearchParams(window.location.search);
        let urlCurrency: string | null = null;
        urlParams.forEach((value, key) => {
        if (urlCurrency) {
            return;
        }
        const normalizedKey = key.toLowerCase();
        if (normalizedKey === 'currency' || normalizedKey === 'currencycode') {
            urlCurrency = value;
        }
        });
        const config = storeClass.getConfig?.() || {};
        const configCurrency =
        config.currencyCode ||
        config.currency?.code ||
        config.currency?.symbol ||
        config.defaultCurrency;

        // Priority 3: Fallback to any globally exposed currency (if present)
        const globalCurrency = (window as any)?.currencyCode || (window as any)?.Currency || (window as any)?.currency;

        const resolved = (urlCurrency || configCurrency || globalCurrency || 'USD').toString().trim();
        return resolved.toUpperCase();
    }

    private setTimeout(callback: () => void, delay: number): number {
        const timeoutId = window.setTimeout(() => {
            this.timeoutIds.delete(timeoutId);
            callback();
        }, delay);
        this.timeoutIds.add(timeoutId);
        return timeoutId;
    }

    private clearAllTimeouts(): void {
        this.timeoutIds.forEach(timeoutId => {
            window.clearTimeout(timeoutId);
        });
        this.timeoutIds.clear();
    }

    private getCurrencySymbol(currency?: string): string {
    const currencyCode = currency || this.getCurrency();
    
    const currencySymbols: Record<string, string> = {
      'USD': '$',
      'EUR': '€',
      'TRY': '₺',
      'INR': '₹',
      'BRL': 'R$',
      'KGS': 'лв',
      'AZN': '₼',
      'MXN': 'MX$',
      'CLP': '$',
      'CAD': 'C$',
      'ARS': '$',
      'KES': 'KSh'
    };
    
    return currencySymbols[currencyCode] || currencyCode;
    }

    private formatUsername(username: string): string {
        if (!username || username.length <= 2) {
            return username;
        }
        const firstChar = username.charAt(0);
        const lastChar = username.charAt(username.length - 1);
        const middleLength = username.length - 2;
        const asterisks = '*'.repeat(Math.min(middleLength, 5));
        return `${firstChar}${asterisks}${lastChar}`;
    }

    private getAvatarSrc(id?: string): string {
        const s = String(id ?? "0").trim();
        const n = Number(s);
        if (Number.isInteger(n) && n >= 0 && n <= 10) {
            return `./assets/icons/avatars/${n}.webp`;
        }
        return s || `./assets/icons/avatars/0.webp`;
    }

    private getTopAvatarsHtml(): string {
        const avatars = this.computeTopThreeAvatars();
        // if (avatars.length === 0) {
        //     return `<img class="tableuser" src="./assets/icons/tableuser-icon.svg" alt="tableuser-icon" />`;
        // }
        return `
            <div class="top-avatars" style="display:flex; justify-content:flex-start; align-items:center; width:100%; min-height: 28px;">
                ${avatars.map((a, idx) => {
                    const ml = idx === 0 ? 0 : -8;
                    //console.log("map", a);
                    return `<img src="${a.src}" data-avatar-id="${a.id}" alt="top-user-avatar" style="width:30px;height:30px;border-radius:50%;border:2px solid #339a0bff;margin-left:${ml}px; flex-shrink:0;" />`;
                }).join('')}
            </div>
        `;
    }

    private computeTopThreeAvatars(): { id: string; src: string }[] {
        const seen = new Set<string>();
        const result: { id: string; src: string }[] = [];
        for (const bet of this.betData) {
            const key = bet.userCode || bet.player; 
            if (!key) continue;
            if (seen.has(key)) continue;
            seen.add(key);
            let avatar = bet.avatar;
            const player = storeClass.getPlayer();
            const currentUserId = player?.playerId;
            if (player && bet.userCode && currentUserId && String(bet.userCode) === String(currentUserId)) {
                if (player && player.avatar) {
                    avatar = player.avatar;
                }
            }

            const id = avatar ? String(avatar) : "0";
            const src = this.getAvatarSrc(id);
            result.push({ id, src });
            if (result.length === 3) break;
        }
        return result;
    }

    private formatWinAmountForTopTab(winAmount: number): string {
        const amountStr = winAmount.toFixed(2);
        const [beforeDecimal, afterDecimal] = amountStr.split('.');
        return `<span style="color: var(--Teal-400, var(--Colors-Teal-400, #EE46BC));">${beforeDecimal}</span><span style="color: var(--Teal-400, var(--Colors-Teal-400, #EE46BC));">.${afterDecimal}</span>`;
    }

    private renderTableRows(): string {
        const filteredData = this.getFilteredData();
        if (this.isTabLoading(this.currentTab)) {
            return this.getLoaderHtml();
        }
        if (filteredData.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-message">${getTranslatedText("No bets to display")}</div>
                </div>
            `;
        }

        return filteredData.map(bet => {
            const isCurrentUser = this.isCurrentUserBet(bet);
            const isTopTab = this.currentTab === 'top';
            const isMyBetsTab = this.currentTab === 'previous';
            const avatarBorderStyle = isCurrentUser && isTopTab ? 'border: 2px solid #ff8c00;' : '';
            let avatarSrc = this.getAvatarSrc(bet.avatar);
            if (isCurrentUser) {
                const player = storeClass.getPlayer();
                if (player && player.avatar) {
                    avatarSrc = this.getAvatarSrc(player.avatar);
                }
            }
            
            return `
            <div class="table-row-container">
                <div class="table-row-new ${bet.status} ${isMyBetsTab ? 'my-bets-row' : ''}" style="${(this.currentTab === 'all' || this.currentTab === 'previous') && bet.status === 'win' ? 'background-color: rgba(35 178 89 / 0.30); border-radius: 24px;margin-bottom: 6px;' : ''}">
                    <div class="row-item player-cell" style=" display: flex; align-items: center; gap: 3px;">
                        <img
                        class="player-avatar"
                        src="${avatarSrc}"
                        alt="player-avatar"
                        style="width: 25px; height: 25px; border-radius: 50%; padding: 1px;min-width: 25px ${avatarBorderStyle}"
                        />
                        <span class="player-name">${this.formatUsername(bet.player)}</span>
                    </div>
                    <div class="row-item bet-amount-table" style="width: 25%;">
                        ${this.getCurrencySymbol()}${bet.betAmount.toFixed(2)}
                    </div>
                    <div class="row-item multiplier" style="width: 20%;">
                        ${bet.status === 'active' ? '' : bet.multiplier >= 0 ?  bet.multiplier.toFixed(2) + 'x' : ''}
                    </div>
                    <div class="row-item win-amount ${bet.status}" style="width: 25%;">
                        ${bet.status === 'win'
                            ? `${this.getCurrencySymbol()}${isTopTab ? this.formatWinAmountForTopTab(bet.winAmount) : bet.winAmount.toFixed(2)}`
                            : bet.status === 'loss'
                                ? `${this.getCurrencySymbol()}0.00`
                                : ''
                        }
                    </div>
                </div>
            </div>
        `;
        }).join('');
    }

    private getFilteredData(): BetData[] {
        switch (this.currentTab) {
            case 'previous':
                return this.myBetsData;
            case 'top':
                return this.topBetsData;
            default:
                return this.betData;
        }
    }

    private calculateTotalWin(): number {
        const currentData = this.getFilteredData();
        return currentData
            .filter(bet => bet.status === 'win')
            .reduce((total, bet) => total + bet.winAmount, 0);
    }

    private getCurrentTabBetCount(): number {
        return this.getFilteredData().length;
    }

    switchTab(tab: 'all' | 'previous' | 'top'): void {
        this.currentTab = tab;
        if (tab === 'previous') {
            this.setLoadingState('previous', true);
            this.fetchMyBetsHistory();
        }
        if (tab === 'top' && this.topBetsData.length === 0) {
            this.setLoadingState('top', true);
        }    
        this.refreshTable();
    }

    private updateContainerBackground(): void {
        const container = document.querySelector('.panel-table-container');
        if (container) {
            container.classList.remove('panel-table-container-all', 'panel-table-container-previous', 'panel-table-container-top');
            container.classList.add(`panel-table-container-${this.currentTab}`);
        }
    }

    private refreshTable(): void {
        const container = document.querySelector('.panel-table-container');
        if (container) {
            (container as HTMLElement).outerHTML = this.render();
            this.attachEventListeners();
        }
    }

    attachEventListeners(): void {
        const tabButtons = document.querySelectorAll('.panel-tab');
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const target = e.target as HTMLButtonElement;
                const tab = target.getAttribute('data-tab') as 'all' | 'previous' | 'top';
                if (tab) {
                    SoundService.getInstance().playTabSwitchSound();
                    this.switchTab(tab);
                }
            });
        });
    }

    private setLoadingState(tab: string, isLoading: boolean): void {
        this.loadingStates[tab] = isLoading;
        this.refreshTable();
    }

    private isTabLoading(tab: string): boolean {
        return this.loadingStates[tab] || false;
    }

    private getLoaderHtml(): string {
        return `
            <div class="panel-table-loader">
                <div class="panel-table-loader-spinner"></div>
            </div>
        `;
    }

    private setupCrashServiceIntegration(): void {
        if (CRASH_GAME_IDS.includes(gameIdG) && gameSDKV2) {
            this.crashService = gameSDKV2;
            
            // Setup Top Bets Updates
            if (typeof this.crashService.onTopBetsUpdates === "function") {
                this.crashService.onTopBetsUpdates().subscribe((data: LiveBetData[]) => {
                    //console.log("CRASH_TOP_BETS_UPDATED", data);
                    if (Array.isArray(data) && data.length > 0) {
                        this.updateTopBetsData(data);
                    }
                    this.setLoadingState('top', false);
                });
            } else {
                // console.warn("onTopBetsUpdates method not available in crash service");
            }

            // Setup Live Bets Updates for All Bets tab
            if (typeof this.crashService.onLiveBetsUpdates === "function") {
                this.crashService.onLiveBetsUpdates().subscribe((data: any) => {
                    //console.log("LIVE_BETS_UPDATED", data);
                    if (data) {
                        const dataArray = Array.isArray(data) ? data : [data];
                        if (dataArray.length > 0) {
                            this.updateLiveBetData(dataArray);
                        }
                    }
                });
            } else {
                // console.warn("onLiveBetsUpdates method not available in crash service");
            }

            // Setup Bet History Listener
            if (typeof this.crashService.onBetHistory === "function") {
                this.crashService.onBetHistory().subscribe((data: any) => {
                    //console.log("BET_HISTORY_RECEIVED", data);
                    if (data && data.bets && Array.isArray(data.bets)) {
                        this.updateMyBetsData(data.bets, data.avatar, data.username);
                        //console.log("BET_HISTORY_RECEIVED_AVATAR", data.username);
                    }
                    this.setLoadingState('previous', false);
                });
            } else {
                // console.warn("onBetHistory method not available in crash service");
            }

            // Setup Round Stats Listener
            if (typeof this.crashService.onRoundStats === "function") {
                this.crashService.onRoundStatsUpdate().subscribe((data: any) => {
                    //console.log("CRASH_ROUND_STATS", data);
                    if (data) {
                        this.updateRoundStats(data);
                    }
                });
            } else {
                // console.warn("onRoundStats method not available in crash service");
            }

            // Setup Round State Updated Listener
            if (typeof this.crashService.onRoundStateUpdated === "function") {
                this.crashService.onRoundStateUpdated().subscribe((data: any) => {
                    //console.log("CRASH_ROUND_STATE_UPDATED", data);
                    if (data.roundState == "0"){
                        //console.log("CRASH_ROUND_STATE_UPDATED", data);
                        this.crashRate = data.crashRate;
                        
                    }
                    if (data.roundState == "1") {
                        //this.crashRate = data.crashRate;
                        this.betData = this.betData.filter(bet => bet.roundId == data.roundId);
                        if (this.currentTab === 'previous' || this.currentTab === 'all') {
                            this.refreshTable();
                        }
                    }
                });
            } else {
                // console.warn("onRoundStateUpdated method not available in crash service");
            }
        }
    }

    private updateTopBetsData(liveData: LiveBetData[]): void {
        liveData.forEach(bet => {
            if (bet.userCode && bet.username) {
                this.userCodeToUsernameMap.set(bet.userCode, bet.username);
            }
        });
        this.topBetsData = liveData.map(bet => ({
            player: this.formatUsername(bet.username),
            betAmount: bet.betAmount,
            multiplier: bet.escapeRate,
            winAmount: bet.winningAmount,
            status: bet.winningAmount > 0 ? 'win' as const : 'loss' as const,
            avatar: bet.avatar,
            userCode: bet.userCode 
        }));
        this.refreshTable();
    }

    private isCurrentUserBet(bet: BetData): boolean {
        const currentPlayer = storeClass.getPlayer();
        if (!currentPlayer) return false;
        if (bet.userCode && currentPlayer.userId && bet.userCode === currentPlayer.userId) {
            return true;
        }
        if (bet.player && currentPlayer.username) {
            const formattedCurrentUsername = this.formatUsername(currentPlayer.username);
            return bet.player === formattedCurrentUsername;
        }
        return false;
    }

    private updateLiveBetData(liveData: any[]): void {
        liveData.forEach(bet => {
            if (bet.userCode && bet.username) {
                this.userCodeToUsernameMap.set(bet.userCode, bet.username);
            }
        });
        liveData.forEach(bet => {
            const existingBetIndex = this.betData.findIndex(
                existingBet => existingBet.betId === bet.betId
            );
            const mappedBet: BetData = {
                player: this.formatUsername(bet.username),
                betAmount: bet.betAmount,
                multiplier: bet.escapeRate,
                winAmount: bet.winningAmount,
                status: bet.result === 'won' ? 'win' as const : 
                        bet.result === 'lost' ? 'loss' as const : 
                        bet.result === 'cancelled' ? 'loss' as const : 'active' as const,
                betId: bet.betId,
                roundId: bet.roundId,
                avatar: bet.avatar,
                userCode: bet.userCode 
            };      
            const wasExistingBet = existingBetIndex !== -1;
            const previousStatus = wasExistingBet ? this.betData[existingBetIndex].status : null;         
            if (existingBetIndex !== -1) {
                this.betData[existingBetIndex] = mappedBet;
            } else {
                this.betData.unshift(mappedBet);
            }
            // const isFinished = bet.result === 'won' || bet.result === 'lost' || bet.result === 'cancelled';
            // const shouldRemove = (wasExistingBet && previousStatus === 'active' && isFinished) || 
            //                    (!wasExistingBet && isFinished);

            // if (shouldRemove) {
            //     const timeout = (bet.result === 'cancelled') ? 5000 : 6000;
            //     this.setTimeout(() => {
            //         this.removeBetById(bet.betId);
            //     }, timeout);
            // }
        });
        if (this.betData.length > 500) {
            this.betData = this.betData.slice(0, 500);
        }
        if (this.currentTab === 'all') {
            this.refreshTable();
        }
    }

    addLiveBet(liveBet: LiveBetData): void {
        const mappedBet: BetData = {
            player: this.formatUsername(liveBet.username),
            betAmount: liveBet.betAmount,
            multiplier: liveBet.escapeRate,
            winAmount: liveBet.winningAmount,
            status: liveBet.winningAmount > 0 ? 'win' : 'loss'
        };
        this.betData.unshift(mappedBet); 
        if (this.betData.length > 500) {
            this.betData = this.betData.slice(0, 500); 
        }
        this.refreshTable();
    }

    private fetchMyBetsHistory(): void {
        if (this.crashService && typeof this.crashService.getBetHistory === "function") {
            this.crashService.getBetHistory();
        } else {
            //console.warn("getBetHistory method not available in crash service");
        }
    }

    private updateMyBetsData(data: any[], avatar?: string, username?: string): void {
        this.myBetsData = data.map((bet: any) => {
            const baseUsername =  username;
            const displayName = this.formatUsername(baseUsername);

            return {
                player: displayName,
                betAmount: bet.betAmount || 0,
                multiplier: bet.escapeRate || 0,
                winAmount: bet.winningAmount || 0,
                status: bet.result === 'won' ? 'win' : 'loss',
                avatar: avatar
            };
        });
        if (this.currentTab === 'previous') {
            this.refreshTable();
        }
    }

    private updateRoundStats(data: any): void {
        this.roundStats = {
            totalCashedOutAmount: Math.max(0, data.totalCashedOutAmount || 0),
            connectedUserCount: Math.max(0, data.connectedUserCount || 0), 
            totalBets: Math.max(0, data.totalBetsPlacedForRound || 0),
        };
        if (this.currentTab === 'all') {
            this.refreshTable();
        }
    } 

    // Render the Round Result card only when we have a crashRate
    private getRoundResultHtml(): string {
        const rateNum = Number(this.crashRate);
        if (!Number.isFinite(rateNum) || rateNum < 0) return "";
        const displayRate = rateNum.toFixed(2);
        return `
            <div class="round-result-card"
                 style="
                    padding: 5px 5px;
                    background: var(--Colors-Teal-700, #4711BB);
                    border-radius: 12px;
                    color: var(--Teal-50, var(--Colors-Teal-50, #EEE8FD));;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    margin-top: 5px;
                    margin-right: 8px;
                    margin-left: 8px;
                    max-height: 72px;
                 ">
                <div style="font-size: 10px; font-weight: 400;"> ${getTranslatedText("Round Result")}</div>
                <div style="font-size: 32px; font-weight: 600; color: var(--Colors-Warning-25, var(--Colors-Warning-25, #EEE8FD));">${displayRate}x</div>
            </div>
        `;
    }


    render(): string {
        const totalWinTRY = this.currentTab === 'all' ? this.roundStats.totalCashedOutAmount : this.calculateTotalWin();
        const connectedUserCount = this.currentTab === 'all' ? this.roundStats.connectedUserCount : this.getCurrentTabBetCount();
        const totalBets = this.currentTab === 'all' ? this.roundStats.totalBets : this.getCurrentTabBetCount();
        const showHeaderAndProgress = this.currentTab === 'all'; 
        const hasBets = this.getFilteredData().length > 0;

        return `
            <div class="panel-table-container panel-table-container-${this.currentTab}">
                <div class="panel-tabs">
                    <button class="panel-tab ${this.currentTab === 'all' ? 'active' : ''}" data-tab="all">
                        ${getTranslatedText("All Bets")}
                    </button>
                    <button class="panel-tab ${this.currentTab === 'previous' ? 'active' : ''}" data-tab="previous">
                        ${getTranslatedText("My Bets")}
                    </button>
                    <button class="panel-tab ${this.currentTab === 'top' ? 'active' : ''}" data-tab="top">
                        ${getTranslatedText("Top Bets")}
                    </button>
                </div>
                ${this.currentTab === 'previous' ? this.getRoundResultHtml() : ''}

                ${showHeaderAndProgress ? `
                <div class="panel-table-header">
                    <div class="panel-stats">
                        <div class="bet-count">
                            ${this.getTopAvatarsHtml()}
                            <span class="bet-count-total">${totalBets}/${connectedUserCount}<span class="bet-count-text"> ${getTranslatedText("Bets")}</span></span>
                        </div>
                        <div class="total-win">
                            ${totalWinTRY.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            <div class="total-win-label">${getTranslatedText("Total Win")} ${this.currencyCode}</div>
                        </div>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min((totalBets / connectedUserCount) * 100, 99)}%"></div>
                    </div>
                </div>
                ` : ''}

                <div class="table-headers">
                    <div class="header-item" style="width: 30%;">${getTranslatedText("Player")}</div>
                    <div class="header-item" style="width: 28%;">${getTranslatedText("Bet")} ${this.currencyCode}</div>
                    <div class="header-item" style="width: 19%;">X</div>
                    <div class="header-item" style="width: 25%;">${getTranslatedText("Win")} ${this.currencyCode}</div>
                </div>

                <div class="table-content ${hasBets ? 'has-bets' : ''}">
                    ${this.renderTableRows()}
                </div>
            </div>
        `;
    }

    public destroy(): void {
        this.clearAllTimeouts();
    }
}
