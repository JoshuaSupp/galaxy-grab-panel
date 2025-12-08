import { gameSDKV2 } from "../../../../websocket/index";

export interface LiveBetUpdate {
  betAmount: number;
  betType: "buy" | "sell";
  timestamp: number;
  userId: string;
  result: "pending" | "win" | "loss";
  userName: string;
  winningAmount: number;
}

export class LiveUpdateTable {
  private container: HTMLElement | null = null;
  private liveBetsSubscription: any = null;
  private liveBets: LiveBetUpdate[] = [];
  private maxDisplayedBets: number = 10;
  private isInitialized: boolean = false;
  private removalTimeouts: Map<string, NodeJS.Timeout> = new Map();

  constructor(maxBets: number = 10) {
    this.maxDisplayedBets = maxBets;
  }

  public initialize(): void {
    if (this.isInitialized) {
      return;
    }

    this.container = document.querySelector('.live-update-table-container');
    if (!this.container) {
      console.warn('[LiveUpdateTable] Container not found in DOM');
      return;
    }

    this.initializeLiveBetsListener();
    this.isInitialized = true;
  }

  private initializeLiveBetsListener(): void {
    if (gameSDKV2 && gameSDKV2.onLiveBetsUpdates) {
      try {
        this.liveBetsSubscription = gameSDKV2.onLiveBetsUpdates().subscribe((data: LiveBetUpdate) => {
          this.addLiveBet(data);
          this.updateDisplay();
        });
      } catch (error) {
        console.error('[LiveUpdateTable] Failed to initialize live bets listener:', error);
      }
    } else {
      console.warn('[LiveUpdateTable] gameSDKV2 or onLiveBetsUpdates not available');
    }
  }

  private addLiveBet(bet: LiveBetUpdate): void {
    const existingBetIndex = this.liveBets.findIndex(
      existingBet => existingBet.userId === bet.userId && existingBet.result === 'pending'
    );
    if (existingBetIndex !== -1) {
      this.liveBets[existingBetIndex] = {
        ...this.liveBets[existingBetIndex],
        result: bet.result,
        winningAmount: bet.winningAmount,
        timestamp: bet.timestamp
      };
      if (bet.result === 'win' || bet.result === 'loss') {
        this.scheduleRemoval(bet.userId);
      }
    } else {
      this.liveBets.unshift(bet);
      if (this.liveBets.length > this.maxDisplayedBets) {
        this.liveBets = this.liveBets.slice(0, this.maxDisplayedBets);
      }
    }
  }

  private scheduleRemoval(userId: string): void {
    const existingTimeout = this.removalTimeouts.get(userId);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }
    const timeoutId = setTimeout(() => {
      this.removeBetByUserId(userId);
      this.removalTimeouts.delete(userId);
      this.updateDisplay();
    }, 10000);
    this.removalTimeouts.set(userId, timeoutId);
  }

  private removeBetByUserId(userId: string): void {
  this.liveBets = this.liveBets.filter(bet => 
    bet.userId !== userId || bet.result === 'pending'
  );
}

  private formatUserName(userName: string): string {
    if (userName.length > 12) {
      return userName.substring(0, 9) + '...';
    }
    return userName;
  }

  private getResultClass(result: string): string {
    switch (result) {
      case 'pending': return 'result-pending';
      case 'win': return 'result-won';
      case 'loss': return 'result-lost';
      default: return 'result-unknown';
    }
  }

  private getBetTypeClass(betType: string): string {
    return betType === 'buy' ? 'bet-type-buy' : 'bet-type-sell';
  }

  private updateDisplay(): void {
    if (!this.container) {
      return;
    }
    this.container.innerHTML = this.render();
  }

  public addEventListeners(): void {
    this.initialize();
  }

  public render(): string {
    if (this.liveBets.length === 0) {
      return `
        <div class="live-update-table">
          <div class="table-body">
            <div class="no-bets-message">
              <p>No live bets</p>
            </div>
          </div>
        </div>
      `;
    }

    const tableRows = this.liveBets.map(bet => `
      <div class="table-row ${this.getResultClass(bet.result)}">
        <div class="cell user-cell">${this.formatUserName(bet.userName)}</div>
        <div class="cell bet-type-cell ${this.getBetTypeClass(bet.betType)}">
          ${bet.betType.toUpperCase()}
        </div>
        <div class="cell amount-cell">$${bet.winningAmount.toFixed(2)}</div>
        <div class="cell result-cell">
          <span class="result-badge ${this.getResultClass(bet.result)}">
            ${bet.result.toUpperCase()}
          </span>
        </div>
      </div>
    `).join('');

    return `
      <div class="live-update-table">
        <div class="table-header-row">
          <div class="header-cell user-header">Username</div>
          <div class="header-cell type-header">Type</div>
          <div class="header-cell amount-header">Win Amount</div>
          <div class="header-cell result-header">Result</div>
        </div>
        <div class="table-body">
          ${tableRows}
        </div>
      </div>
    `;
  }

  public destroy(): void {
    // Clear all pending timeouts
    this.removalTimeouts.forEach(timeout => clearTimeout(timeout));
    this.removalTimeouts.clear();
    if (this.liveBetsSubscription) {
      this.liveBetsSubscription.unsubscribe();
      this.liveBetsSubscription = null;
    }
    this.isInitialized = false;
    this.liveBets = [];
  }

  public clearBets(): void {
    this.removalTimeouts.forEach(timeout => clearTimeout(timeout));
    this.removalTimeouts.clear();
    this.liveBets = [];
    this.updateDisplay();
  }
}