
import { gameSDKV2 } from "../../../../websocket/index";

export interface LiveBetCrashUpdate {
  gameId: string;
  userId: string;
  betId: string;
  username: string;
  betAmount: number;
  winningAmount: number;
  result: "on_hold" | "won" | "lost" | "cancelled" | "pending";
  timestamp: number;
  autoRate: number;
  escapeRate?: number;
  userCode: string;
  roundID?: string | null; 
}

export class LiveUpdateTableCrash {
  private container: HTMLElement | null = null;
  private tableBody: HTMLElement | null = null;
  private liveBetsSubscription: any = null;
  private roundStatsSubscription: any = null;
  private maxDisplayedBets: number = 10;
  private isInitialized: boolean = false;
  private removalTimeouts: Map<string, NodeJS.Timeout> = new Map();

  constructor(maxBets: number = 10) {
    this.maxDisplayedBets = maxBets;
  }

  public initialize(): void {
    this.isInitialized = false;
    this.removalTimeouts.forEach(timeout => clearTimeout(timeout));
    this.removalTimeouts.clear();
    if (this.liveBetsSubscription) {
      this.liveBetsSubscription.unsubscribe();
      this.liveBetsSubscription = null;
    }
    if (this.roundStatsSubscription) {
      this.roundStatsSubscription.unsubscribe();
      this.roundStatsSubscription = null;
    }
    this.container = document.querySelector('.live-update-table-container-crash');
    // if (!this.container) {
    //   console.warn('[LiveUpdateTableCrash] Container not found in DOM');
    //   return;
    // }

    this.setupTableStructure();
    //this.addDummyData(); 
    this.initializeLiveBetsListener();
    this.initializeRoundStatsListener();
    this.isInitialized = true;
  }

  private setupTableStructure(): void {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="live-update-table crash-style">
        <div class="table-header-crash">
          <img width="20px" height="20px" src="./assets/icons/user-iconnew.svg" />
          <div class="header-info">
            <span class="player-count">0</span>
            <span class="total-amount">$0.00</span>
          </div>
        </div>
        <div class="table-content-crash">
          <div class="table-header-row-crash">
            <div class="header-cell user-header">Player</div>
            <div class="header-cell auto-rate-header">Cashout</div>
            <div class="header-cell amount-header">Amount</div>
          </div>
          <div class="table-body-crash">
            <div class="no-bets-message"><p>No live bets</p></div>
          </div>
        </div>
      </div>
    `;

    this.tableBody = this.container.querySelector('.table-body-crash');
  }

  private initializeLiveBetsListener(): void {
    if (gameSDKV2 && gameSDKV2.onLiveBetsUpdates) {
      try {
        this.liveBetsSubscription = gameSDKV2.onLiveBetsUpdates().subscribe((data: LiveBetCrashUpdate) => {
          this.handleBetUpdate(data);
        });
      } catch (error) {
        console.error('[LiveUpdateTableCrash] Failed to initialize live bets listener:', error);
      }
    } else {
      console.warn('[LiveUpdateTableCrash] gameSDKV2 or onLiveBetsUpdates not available');
    }
  }

  private initializeRoundStatsListener(): void {
    if (gameSDKV2) {
      try {
        this.roundStatsSubscription = gameSDKV2.onRoundStats().subscribe((data: any) => {
          const playerCountElement = this.container?.querySelector('.player-count');
          if (playerCountElement) {
            playerCountElement.textContent = data.totalPlayersBet.toString();
          }
          const totalAmountElement = this.container?.querySelector('.total-amount');
          if (totalAmountElement) {
            totalAmountElement.textContent = `$${data.totalBetAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
          }
        });
      } catch (error) {
        console.error('[LiveUpdateTableCrash] Failed to initialize round stats listener:', error);
      }
    } else {
      console.warn('[LiveUpdateTableCrash] crashService or onRoundStats not available');
    }
  }

  private handleBetUpdate(bet: LiveBetCrashUpdate): void {
    const betKey = `${bet.userId}_${bet.betId}`;
    const existingRow = this.container?.querySelector(`[data-bet-key="${betKey}"]`) as HTMLElement;

    if (existingRow) {
      // Update existing row
      this.updateExistingRow(existingRow, bet);
    } else {
      // Create new row
      this.createNewRow(bet);
    }

    if (bet.result === 'won' || bet.result === 'lost') {
      this.scheduleRowRemoval(betKey, 15000);
    } else if (bet.result === 'cancelled') {
      this.scheduleRowRemoval(betKey, 3000); 
    }

  }

  private getDisplayAmount(bet: LiveBetCrashUpdate): number {
    if (bet.result == 'on_hold' || bet.result == 'pending') {
      return bet.betAmount;
    } else {
      return bet.winningAmount;
    }
  }

  private createNewRow(bet: LiveBetCrashUpdate): void {
    if (!this.tableBody) return;

    // Remove "no bets" message if it exists
    const noBetsMessage = this.tableBody.querySelector('.no-bets-message');
    if (noBetsMessage) {
      noBetsMessage.remove();
    }
    const existingRows = this.tableBody.querySelectorAll('.table-row-crash');
    if (existingRows.length >= this.maxDisplayedBets) {
      const oldestRow = existingRows[existingRows.length - 1];
      oldestRow.remove();
    }
    const betKey = `${bet.userId}_${bet.betId}`;
    const rowElement = document.createElement('div');
    rowElement.className = `table-row-crash ${this.getResultClass(bet.result)}`;
    rowElement.setAttribute('data-bet-key', betKey);
    rowElement.setAttribute('data-user-id', bet.userId);
    const displayAmount = this.getDisplayAmount(bet);
    
    // Use winningAmount/betAmount as escape rate for won/lost, otherwise use autoRate
    const displayRate = (bet.result === 'won' || bet.result === 'lost') 
      ? (bet.winningAmount / bet.betAmount) 
      : bet.autoRate;
    
    rowElement.innerHTML = `
      <div class="cell user-cell">${this.formatUserName(bet.username)}</div>
      <div class="cell auto-rate-cell"><span class="xmultiple">X</span>${displayRate.toFixed(2)}</div>
      <div class="cell amount-cell">
        <span class="amount-value">$${displayAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <span class="bitcoin-icon"><img width="20px" height="20px" src="./assets/icons/btc_icon.svg"/></span>
      </div>
    `;
    this.tableBody.insertBefore(rowElement, this.tableBody.firstChild);
  }

  private updateExistingRow(rowElement: HTMLElement, bet: LiveBetCrashUpdate): void {
    rowElement.className = `table-row-crash ${this.getResultClass(bet.result)}`;
    const autoRateCell = rowElement.querySelector('.auto-rate-cell');
    const amountCell = rowElement.querySelector('.amount-cell');

    if (autoRateCell) {
      // Use winningAmount/betAmount as escape rate for won/lost, otherwise use autoRate
      const displayRate = (bet.result === 'won' || bet.result === 'lost') 
        ? (bet.winningAmount / bet.betAmount) 
        : bet.autoRate;
      autoRateCell.innerHTML = `<span class="xmultiple">X</span>${displayRate.toFixed(2)}`;
    }

    if (amountCell) {
      const displayAmount = this.getDisplayAmount(bet);
      amountCell.innerHTML = `
        <span class="amount-value">$${displayAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <span class="bitcoin-icon"><img width="20px" height="20px" src="./assets/icons/btc_icon.svg"/></span>
      `;
    }
  }

  private scheduleRowRemoval(betKey: string, delay: number = 15000): void {
    const existingTimeout = this.removalTimeouts.get(betKey);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }
    const timeoutId = setTimeout(() => {
      this.removeRowByBetKey(betKey);
      this.removalTimeouts.delete(betKey);
      this.updateHeaderInfo();
    }, delay);
    this.removalTimeouts.set(betKey, timeoutId);
  }

  private removeRowByBetKey(betKey: string): void {
    if (!this.container) return;
    const rowElement = this.container.querySelector(`[data-bet-key="${betKey}"]`);
    if (rowElement) {
      rowElement.remove();
    }
    const remainingRows = this.tableBody?.querySelectorAll('.table-row-crash');
    if (!remainingRows || remainingRows.length === 0) {
      if (this.tableBody) {
        this.tableBody.innerHTML = '<div class="no-bets-message"><p>No live bets</p></div>';
      }
    }
  }

  private updateHeaderInfo(): void {
    const remainingRows = this.tableBody?.querySelectorAll('.table-row-crash');
    if (!remainingRows || remainingRows.length === 0) {
      if (this.tableBody) {
        this.tableBody.innerHTML = '<div class="no-bets-message"><p>No live bets</p></div>';
      }
    }
  
    if (!this.container) return;
    const playerCountElement = this.container.querySelector('.player-count');
    const totalAmountElement = this.container.querySelector('.total-amount');
    const rows = this.container.querySelectorAll('.table-row-crash');
    if (playerCountElement) {
      playerCountElement.textContent = rows.length.toString();
    }
    if (totalAmountElement) {
      let totalAmount = 0;
      rows.forEach(row => {
        const amountValue = row.querySelector('.amount-value')?.textContent;
        if (amountValue) {
          const amount = parseFloat(amountValue.replace('$', ''));
          if (!isNaN(amount)) {
            totalAmount += amount;
          }
        }
      });
      totalAmountElement.textContent = `$${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  }

  private formatUserName(userName: string): string {
    if (userName.length > 12) {
      return userName.substring(0, 9) + '...';
    }
    return userName;
  }

  private getResultClass(result: string): string {
    switch (result) {
      case 'on_hold': return 'result-pending';
      case 'pending': return 'result-pending';
      case 'won': return 'result-won';
      case 'lost': return 'result-lost';
      case 'cancelled': return 'result-cancelled';
      default: return 'result-pending';
    }
  }

  public addEventListeners(): void {
    this.initialize();
  }

  public render(): string {
    return '';
  }

  public destroy(): void {
    this.removalTimeouts.forEach(timeout => clearTimeout(timeout));
    this.removalTimeouts.clear();
    if (this.liveBetsSubscription) {
      this.liveBetsSubscription.unsubscribe();
      this.liveBetsSubscription = null;
    }
    if (this.roundStatsSubscription) {
      this.roundStatsSubscription.unsubscribe();
      this.roundStatsSubscription = null;
    }
    this.isInitialized = false;
  }

  public clearBets(): void {
    this.removalTimeouts.forEach(timeout => clearTimeout(timeout));
    this.removalTimeouts.clear();
    if (this.tableBody) {
      this.tableBody.innerHTML = '<div class="no-bets-message"><p>No live bets</p></div>';
    }
  }

  private addDummyData(): void {
    const dummyBets: LiveBetCrashUpdate[] = [
      {
        gameId: "game_001",
        userId: "user_001",
        betId: "bet_001",
        username: "Player1",
        betAmount: 50.00,
        winningAmount: 125.00,
        result: "won",
        timestamp: Date.now(),
        autoRate: 2.50,
        escapeRate: 2.50,
        userCode: "P1",
        roundID: "round_001"
      },
      {
        gameId: "game_002",
        userId: "user_002",
        betId: "bet_002",
        username: "CryptoKing",
        betAmount: 1400.00,
        winningAmount: 0,
        result: "lost",
        timestamp: Date.now(),
        autoRate: 3.00,
        userCode: "CK",
        roundID: "round_002"
      },
      {
        gameId: "game_003",
        userId: "user_003",
        betId: "bet_003",
        username: "LuckyPlayer",
        betAmount: 2500.00,
        winningAmount: 2500.00,
        result: "on_hold",
        timestamp: Date.now(),
        autoRate: 1.50,
        userCode: "LP",
        roundID: "round_003"
      },
      {
        gameId: "game_004",
        userId: "user_004",
        betId: "bet_004",
        username: "HighRoller",
        betAmount: 5000.00,
        winningAmount: 30000.00,
        result: "won",
        timestamp: Date.now(),
        autoRate: 6.00,
        escapeRate: 6.00,
        userCode: "HR",
        roundID: "round_004"
      },
      {
        gameId: "game_005",
        userId: "user_005",
        betId: "bet_005",
        username: "SafeBetter",
        betAmount: 75.00,
        winningAmount: 75.00,
        result: "pending",
        timestamp: Date.now(),
        autoRate: 1.25,
        userCode: "SB",
        roundID: "round_005"
      }
    ];

    // Add each dummy bet to the table
    dummyBets.forEach(bet => {
      this.createNewRow(bet);
    });

    // Update header info with dummy stats
    this.updateDummyHeaderInfo();
  }

  private updateDummyHeaderInfo(): void {
    if (!this.container) return;
    
    const playerCountElement = this.container.querySelector('.player-count');
    const totalAmountElement = this.container.querySelector('.total-amount');
    
    if (playerCountElement) {
      playerCountElement.textContent = "5"; // Number of dummy players
    }
    
    if (totalAmountElement) {
      // Calculate the actual total from dummy data for demonstration
      const totalAmount = 50.00 + 25.00 + 100.00 + 200.00 + 75.00; // 450.00
      totalAmountElement.textContent = `$${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  }
}