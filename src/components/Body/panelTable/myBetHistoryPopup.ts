import { gameSDKV2 } from "../../../websocket";
import { ClientServerSeedPopup, SeedPopupData } from "./clientServerSeedPopup";
import { initializeTranslation, getTranslatedText } from "../../../helpers/translationHelper";

export class MyBetHistoryPopup {
  private backdropEl: HTMLElement | null = null;
  private closeBtnEl: HTMLElement | null = null;
  private betHistorySub: any = null;
  private betHistoryData: any[] = [];
  private displayedBets: any[] = [];
  private itemsPerPage: number = 10;
  private currentPage: number = 1;
  private seedPopup = new ClientServerSeedPopup();

  private get currencyCode(): string {
    const queryParams = new URLSearchParams(window.location.search);
    return queryParams.get('Currency') || queryParams.get('currency') || 'USD';
  }

  constructor () {
    initializeTranslation();
  }

  mount() {
    const modalRoot = document.body;
    if (!document.getElementById("bet-history-backdrop")) {
      modalRoot.insertAdjacentHTML("beforeend", this.template());
    }
    this.backdropEl = document.getElementById("bet-history-backdrop");
    this.closeBtnEl = document.getElementById("bet-history-close-btn");

    this.backdropEl?.addEventListener("click", (e: MouseEvent) => {
      if (e.target === this.backdropEl) this.close();
    });
    this.closeBtnEl?.addEventListener("click", () => this.close());
    document.addEventListener("keydown", (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        this.backdropEl &&
        !this.backdropEl.classList.contains("hide")
      ) {
        this.close();
      }
    });
  }

  open() {
    if (!this.backdropEl && !document.getElementById("bet-history-backdrop")) {
      this.mount();
      this.backdropEl = document.getElementById("bet-history-backdrop");
    }
    if (this.backdropEl) {
      this.backdropEl.classList.remove("hide");
      document.body.style.overflow = "hidden";
      this.loadBetHistory();
    }
  }

  close() {
    if (this.backdropEl) {
      this.backdropEl.classList.add("hide");
      document.body.style.overflow = "";
    }
  }

  private ensureBetHistoryListener() {
    if (!this.betHistorySub && gameSDKV2 && typeof gameSDKV2.onBetHistory === "function") {
      this.betHistorySub = gameSDKV2.onBetHistory().subscribe((data: any) => {
        //console.log("[MyBetHistoryPopup] BET_HISTORY_RECEIVED", data);
        if (data && data.bets && Array.isArray(data.bets)) {
          this.betHistoryData = data.bets;
          this.currentPage = 1; // Reset pagination when new data arrives
          this.renderBetHistory(this.mapToPopupBets(data.bets));
        }
      });
    }
  }

  private requestBetHistory() {
    if (gameSDKV2 && typeof gameSDKV2.getBetHistory === "function") {
      gameSDKV2.getBetHistory();
    }
  }

  private mapToPopupBets(rawBets: any[]): Array<{
    id: number;
    betAmount: number;
    multiplier: number;
    cashoutAmount: number;
    result: "win" | "loss";
    timestamp: string;
    serverSeed?: string;
    clientSeed?: string;
  }> {
    return rawBets.map((bet, idx) => {
      const won = bet.result === "won" || bet.result === "won";
      return {
        id: idx + 1,
        betAmount: bet.betAmount || 0,
        multiplier: bet.autoRate || bet.escapeRate || 0,
        cashoutAmount: won ? (bet.winningAmount || 0) : 0,
        result: won ? "win" : "loss",
        timestamp: bet.createdAt || new Date().toISOString(),
        serverSeed: bet.roundData && bet.roundData.serverSeed ? bet.roundData.serverSeed : "",
        clientSeed: bet.roundData && bet.roundData.clientSeed ? bet.roundData.clientSeed : "",
      };
    });
  }

  private loadBetHistory() {
    const contentArea = document.getElementById("bet-history-content");
    if (!contentArea) return;

    contentArea.innerHTML = `
      <div class="bet-history-loading">
        <div class="bet-history-loading-spinner"></div>
        <div class="bet-history-loading-text">Loading bet history...</div>
      </div>
    `;

    this.ensureBetHistoryListener();
    this.requestBetHistory();
  }

  private getMockBetHistory(): Array<{
    id: number;
    betAmount: number;
    multiplier: number;
    cashoutAmount: number;
    result: "win" | "loss";
    timestamp: string;
  }> {
    return [
      {
        id: 1,
        betAmount: 1.0,
        multiplier: 1.09,
        cashoutAmount: 1.09,
        result: "win",
        timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      },
      {
        id: 2,
        betAmount: 1.63,
        multiplier: 2.79,
        cashoutAmount: 0,
        result: "loss",
        timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      },
      {
        id: 3,
        betAmount: 1.63,
        multiplier: 2.14,
        cashoutAmount: 3.5,
        result: "win",
        timestamp: new Date(Date.now() - 1000 * 60 * 11).toISOString(),
      },
      {
        id: 4,
        betAmount: 4.09,
        multiplier: 1.83,
        cashoutAmount: 0,
        result: "loss",
        timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      },
      {
        id: 5,
        betAmount: 4.09,
        multiplier: 2.37,
        cashoutAmount: 9.69,
        result: "win",
        timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
      },
    ];
  }

  private renderBetHistory(
    bets: Array<{
      id: number;
      betAmount: number;
      multiplier: number;
      cashoutAmount: number;
      result: "win" | "loss";
      timestamp: string;
      serverSeed?: string;
      clientSeed?: string;
    }>
  ) {
    const contentArea = document.getElementById("bet-history-content");
    if (!contentArea) return;

    if (bets.length === 0) {
      contentArea.innerHTML = `
        <div class="bet-history-empty">
          <div class="bet-history-empty-text">${getTranslatedText("No bet history available")}</div>
        </div>
      `;
      return;
    }

    const sorted = [...bets].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    // Calculate pagination
    const startIndex = 0;
    const endIndex = this.currentPage * this.itemsPerPage;
    const displayedBets = sorted.slice(startIndex, endIndex);
    const hasMore = endIndex < sorted.length;
    this.displayedBets = displayedBets;
    contentArea.innerHTML = `
      <div class="bet-history-table">
        <div class="bet-history-table-header">
          <div class="bet-history-col bet-history-col-date">${getTranslatedText("Date")}</div>
          <div class="bet-history-col bet-history-col-bet">${getTranslatedText("Bet")} ${this.currencyCode}</div>
          <div class="bet-history-col bet-history-col-x">${getTranslatedText("X")}</div>
          <div class="bet-history-col bet-history-col-cashout">${getTranslatedText("Cash Out")} ${this.currencyCode}</div>
          <div class="bet-history-col bet-history-col-actions"></div>
        </div>
        <div class="bet-history-table-body">
          ${displayedBets.map((bet) => this.renderRow(bet)).join("")}
        </div>
      </div>
      ${hasMore ? `
        <div class="bet-history-load-more-container">
          <button class="bet-history-load-more-btn" type="button">
            ${getTranslatedText("Load More")}
          </button>
        </div>
      ` : ''}
    `;
    const loadMoreBtn = contentArea.querySelector('.bet-history-load-more-btn');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => this.loadMore());
    }
    this.attachChatButtonListeners(displayedBets);
  }


  private attachChatButtonListeners(
  bets: Array<{
    id: number;
    betAmount: number;
    multiplier: number;
    cashoutAmount: number;
    result: "win" | "loss";
    timestamp: string;
    serverSeed?: string;
    clientSeed?: string;
  }>
) {
  const contentArea = document.getElementById("bet-history-content");
  if (!contentArea) return;

  const rows = Array.from(
    contentArea.querySelectorAll(".bet-history-row")
  ) as HTMLElement[];

  rows.forEach((row) => {
    const betIdAttr = row.getAttribute("data-bet-id");
    if (!betIdAttr) return;
    const betId = Number(betIdAttr);
    const bet = bets.find((b) => b.id === betId);
    if (!bet) return;

    const shieldIcon = row.querySelector(".bet-history-icon-shield") as HTMLElement | null;
    if (!shieldIcon) return;
    const shieldButton = shieldIcon.closest("button") as HTMLButtonElement | null;
    if (!shieldButton) return;

    shieldButton.addEventListener("click", () => {
      const popupData = this.mapBetToSeedPopupData(bet);
      this.seedPopup.open(popupData);
    });
  });
}

  private mapBetToSeedPopupData(bet: {
  id: number;
  betAmount: number;
  multiplier: number;
  cashoutAmount: number;
  result: "win" | "loss";
  timestamp: string;
  serverSeed?: string;
  clientSeed?: string;
}): SeedPopupData {
  const date = new Date(bet.timestamp);
  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  return {
    roundId: String(bet.id),
    multiplier: Number(bet.multiplier.toFixed(2)),
    time,
    serverSeed: bet.serverSeed || "",
    clientSeed: bet.clientSeed || "",
    // players: [
    //   {
    //     label: "Player N1",
    //     maskedName: "c***9",
    //     seed: bet.clientSeed || "",
    //   },
    // ],
    // combinedHash: "Combined SHA512 hash goes here",
    // hex: "30866bc3171f8",
    // decimal: "853662267175416",
    result: bet.multiplier.toFixed(2),
  };
}

  private renderRow(bet: {
    id: number;
    betAmount: number;
    multiplier: number;
    cashoutAmount: number;
    result: "win" | "loss";
    timestamp: string;
  }): string {
    const date = new Date(bet.timestamp);
    const timeText = this.formatTime(date);
    const dateText = this.formatDate(date);
    const multiplierText = `${bet.multiplier.toFixed(2)}x`;
    const multiplierClass = this.getMultiplierClass(bet.multiplier);
    const cashoutText = bet.result === "win" ? bet.cashoutAmount.toFixed(2) : "0.00";

    return `
      <div class="bet-history-row ${bet.result}" data-bet-id="${bet.id}">
        <div class="bet-history-cell bet-history-cell-date">
          <div class="bet-history-time">${timeText}</div>
          <div class="bet-history-date">${dateText}</div>
        </div>
        <div class="bet-history-cell bet-history-cell-bet">${bet.betAmount.toFixed(2)}</div>
        <div class="bet-history-cell bet-history-cell-x">
          <span class="bet-history-multiplier ${multiplierClass}">${multiplierText}</span>
        </div>
        <div class="bet-history-cell bet-history-cell-cashout">${cashoutText}</div>
        <div class="bet-history-cell bet-history-cell-actions">
          <button class="bet-history-icon-btn" type="button" aria-label="Provably fair">
            <img class="bet-history-icon bet-history-icon-shield" src="./assets/icons/insurance-active.svg" alt="" />
          </button>
          <button class="bet-history-icon-btn" type="button" aria-label="Chat">
            <img class="bet-history-icon bet-history-icon-chat" src="./assets/icons/chat-icon.svg" alt="" />
          </button>
        </div>
      </div>
    `;
  }

  private getMultiplierClass(multiplier: number): string {
    if (multiplier >= 2) return "purple";
    return "blue";
  }

  private formatTime(date: Date): string {
    return date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }

  private formatDate(date: Date): string {
    const d = date.toLocaleDateString("en-GB").split("/").join("-");
    return d;
  }

  private loadMore() {
    this.currentPage++;
    if (this.betHistoryData.length > 0) {
      this.renderBetHistory(this.mapToPopupBets(this.betHistoryData));
    }
  }

  private template(): string {
    return `
      <div id="bet-history-backdrop" class="bet-history-backdrop hide">
        <div class="bet-history-panel" role="dialog" aria-modal="true" aria-label="My Bet History">
          <button id="bet-history-close-btn" class="bet-history-close" aria-label="Close">
            <img src="./assets/icons/hamburger-close-icon.svg" style="width: 16px; height: 16px;" alt="Close"/>
          </button>
          <div class="bet-history-header">
            <h2 class="bet-history-title">${getTranslatedText("My Bet History")}</h2>
          </div>
          <div class="bet-history-content" id="bet-history-content">
            <div class="bet-history-loading">
              <div class="bet-history-loading-spinner"></div>
              <div class="bet-history-loading-text">${getTranslatedText("Loading bet history...")}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
