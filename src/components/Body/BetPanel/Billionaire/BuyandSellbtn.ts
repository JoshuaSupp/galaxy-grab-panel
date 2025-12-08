import { gameSDKV2 } from "../../../../websocket/index";
import { gamePlayComponent } from "../../index";
import {SimpleIframeService, SimpleIframeConfig} from "../../../../services/IframeService";
import { getGameConfig } from "../../../../helpers/gameConfigHelper";
import { gameIdG } from "../../../../index";

export class BillionaireSelector {
  private isInitialized: boolean = false;
  private container: HTMLElement;
  private buyButton: HTMLButtonElement;
  private sellButton: HTMLButtonElement;
  private isProcessing: boolean = false;
  private betResultsSubscription: any = null;
  private simpleIframeService: SimpleIframeService;
  private gameCanStartPending: boolean = false;
  
  // These are declared but never initialized
  private boundHandleBuyClick: () => void;
  private boundHandleSellClick: () => void;
  
  constructor(parentElement?: HTMLElement) {
    this.boundHandleBuyClick = this.handleBuyClick.bind(this);
    this.boundHandleSellClick = this.handleSellClick.bind(this);
    const gameConfig = getGameConfig(gameIdG);
    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: gameConfig.iframeConfig.allowedOrigins,
    };
    this.simpleIframeService = SimpleIframeService.getInstance(defaultConfig);
    this.container = this.createButtonContainer();
    this.buyButton = this.createBuyButton();
    this.sellButton = this.createSellButton();
    this.setupButtons();
    if (parentElement) {
      parentElement.appendChild(this.container);
    }

    // Listen for BILLIONAIRE_GAME_CAN_START message
    this.simpleIframeService.onMessage(
      "BILLIONAIRE_GAME_CAN_START",
      (data: any, origin: string) => {
        if (data.data.gameCanStart === true) {
          this.gameCanStartPending = true;
          this.enableButtons();
        } else {
          this.gameCanStartPending = false;
          this.disableButtons();
        }
      }
    );
    this.disableButtons();
  }

  public addEventListeners(): void {
    this.initialize();
  }

  public initialize(): void {
    if (this.isInitialized) {
      return;
    }

    // Find the buttons in the actual DOM instead of using constructor-created ones
    this.buyButton = document.querySelector('.buy-button') as HTMLButtonElement;
    this.sellButton = document.querySelector('.sell-button') as HTMLButtonElement;
    this.container = document.querySelector('.button-container') as HTMLElement;
  
    // Ensure buttons are found in the DOM
    if (!this.buyButton || !this.sellButton) {
      console.warn(
        "[BillionaireSelector] Buttons not found in DOM during initialization"
      );
      return;
    }
  
    this.attachAllEventListeners();
    this.initializeBetResultsListener();
    this.isInitialized = true;
  }

  private initializeBetResultsListener(): void {
    if (gameSDKV2) {
      try {
        this.betResultsSubscription = gameSDKV2.onBetResults().subscribe((result: any) => {
          const isPending = result.result === 'pending'          
          if (isPending) {
            this.disableButtons();
            this.isProcessing = true;
          } else {
            const won = result.won || result.isWin || result.result === 'win';
            const betType = result.betType || (this.isProcessing ? 'unknown' : 'unknown');
            this.handleGameResult(betType, won);
          }
        });
      } catch (error) {
        console.error("[BillionaireSelector] Failed to initialize bet results listener:", error);
      }
    } else {
      console.warn("[BillionaireSelector] gameSDKV2 not available for bet results listener");
    }
  }

  public cleanup(): void {
    this.removeEventListeners();
    this.isInitialized = false;
    this.isProcessing = false;
  }

  private attachAllEventListeners(): void {
    if (!this.buyButton || !this.sellButton) return;

    this.removeEventListeners();

    this.buyButton.addEventListener("click", this.boundHandleBuyClick);
    this.sellButton.addEventListener("click", this.boundHandleSellClick);
  }

  private removeEventListeners(): void {
    if (this.buyButton) {
      this.buyButton.removeEventListener("click", this.boundHandleBuyClick);
    }
    if (this.sellButton) {
      this.sellButton.removeEventListener("click", this.boundHandleSellClick);
    }
  }

  private setupButtons(): void {

    const buyButtonBorder = this.buyButton.closest(".button-border");
    const sellButtonBorder = this.sellButton.closest(".button-border");

    if (buyButtonBorder && sellButtonBorder) {
      this.container.appendChild(buyButtonBorder);
      this.container.appendChild(sellButtonBorder);
    }

    this.buyButton.addEventListener("click", this.boundHandleBuyClick);
    this.sellButton.addEventListener("click", this.boundHandleSellClick);
  }

  private createButtonContainer(): HTMLElement {
    const container = document.createElement("div");
    container.className = "button-container";
    container.style.cssText = `
      display: flex;
      width: 95%;
      justify-content: center;
      align-items: center;
      gap: 10px;
      font-family: Poppins;
    `;
    return container;
  }

  private createBuyButton(): HTMLButtonElement {
    const buttonBorder = document.createElement("div");
    buttonBorder.className = "button-border";
    buttonBorder.style.cssText = `
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      width: 100%;
      font-family: Poppins;
    `;

    const afterBorder = document.createElement("div");
    afterBorder.className = "after-border";
    afterBorder.style.cssText = `
      display: flex;
      justify-content: center;
      align-items: center;
      align-self: stretch;
    `;

    const buttonWrapper = document.createElement("div");
    buttonWrapper.className = "button-wrapper";
    buttonWrapper.style.cssText = `
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      flex: 1 0 0;
      border-radius: 12px;
      border: 3px solid #000;
      font-family: Poppins;
    `;

    const button = document.createElement("button");
    button.className = "buy-button";
    button.textContent = "BUY";
    button.style.cssText = `
      display: flex;
      height: 40px;
      justify-content: center;
      align-items: center;
      align-self: stretch;
      border-radius: 10px;
      background:radial-gradient(179.32% 52.16% at 52.16% 87.07%, rgb(146, 204, 242) 0%, rgb(31, 142, 213) 100%);
      color: black;
      font-family: Poppins;
      font-size: 16px;
      font-style: normal;
      font-weight: 900;
      cursor: pointer;
      border: none;
      outline: none;
      text-align: center;
      line-height: 1;
      padding: 0;
      margin: 0;
      -webkit-appearance: none;
      -moz-appearance: none;
      appearance: none;
    `;

    buttonWrapper.appendChild(button);
    afterBorder.appendChild(buttonWrapper);
    buttonBorder.appendChild(afterBorder);

    return button;
  }

  private createSellButton(): HTMLButtonElement {
    const buttonBorder = document.createElement("div");
    buttonBorder.className = "button-border";
    buttonBorder.style.cssText = `
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      width: 100%;
    `;

    const afterBorder = document.createElement("div");
    afterBorder.className = "after-border";
    afterBorder.style.cssText = `
      display: flex;
      justify-content: center;
      align-items: center;
      align-self: stretch;
    `;

    const buttonWrapper = document.createElement("div");
    buttonWrapper.className = "button-wrapper";
    buttonWrapper.style.cssText = `
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      flex: 1 0 0;
      border-radius: 12px;
      border: 3px solid #000;
    `;

    const button = document.createElement("button");
    button.className = "sell-button";
    button.textContent = "SELL";
    button.style.cssText = `
      display: flex;
      height: 40px;
      justify-content: center;
      align-items: center;
      align-self: stretch;
      border-radius: 10px;
      background: radial-gradient(179.32% 52.16% at 52.16% 87.07%, rgb(255, 132, 130) 0%, rgb(204, 0, 0) 100%);
      color: black;
      font-family: Poppins;
      font-size: 16px;
      font-style: normal;
      font-weight: 900;
      cursor: pointer;
      border: none;
      outline: none;
      text-align: center;
      line-height: 1;
      padding: 0;
      margin: 0;
      -webkit-appearance: none;
      -moz-appearance: none;
      appearance: none;
    `;

    buttonWrapper.appendChild(button);
    afterBorder.appendChild(buttonWrapper);
    buttonBorder.appendChild(afterBorder);

    return button;
  }

  /**
   * Get current bet amount from the input component with fallback logic
   */
  private getCurrentBetAmount(): string {
    const betAmountDisplay = document.getElementById(
      "betAmountDisplay"
    ) as HTMLInputElement;

    if (betAmountDisplay && betAmountDisplay.value) {
      const betAmount = parseFloat(betAmountDisplay.value);
      if (!isNaN(betAmount) && betAmount > 0) {
        return betAmount.toFixed(2);
      }
    }

    const storeClass = (window as any).storeClass;
    if (storeClass) {
      const config = storeClass.getConfig();
      const bets = storeClass.getBets();
      const activeModeBet = bets.find((b: any) => b.mode === "manual");

      if (activeModeBet && parseFloat(activeModeBet.betAmount) > 0) {
        return parseFloat(activeModeBet.betAmount).toFixed(2);
      }

      if (config && config.minBetAmount > 0) {
        return config.minBetAmount.toFixed(2);
      }
    }

    return "1.00";
  }


  /**
   * Place bet and update UI state
   */
  private placeBetAndUpdateUI(betType: "buy" | "sell"): void {
    try {
      const betAmountString = this.getCurrentBetAmount();
      const betAmount = parseFloat(betAmountString);
      if (isNaN(betAmount) || betAmount <= 0) {
        console.error("[BillionaireSelector] Invalid bet amount:", betAmount);
        this.enableButtons();
        this.isProcessing = false;
        return;
      }
      if (!gameSDKV2) {
        console.error("[BillionaireSelector] gameSDKV2 not available");
        this.enableButtons();
        this.isProcessing = false;
        return;
      }
      const payload = {
        betAmount,
        betType,
      };

      gameSDKV2.placeBet(payload);

    } catch (error) {
      console.error("[BillionaireSelector] Error placing bet:", error);
      this.enableButtons();
      this.isProcessing = false;
    }
  }

  private handleBuyClick(): void {
    if (this.isProcessing) {
      return;
    }
    this.disableButtons();
    this.isProcessing = true;
    this.placeBetAndUpdateUI("buy");
  }

  private handleSellClick(): void {
    if (this.isProcessing) {
      return;
    }
    this.disableButtons();
    this.isProcessing = true;
  
    // Place bet with 'sell' type
    this.placeBetAndUpdateUI("sell");
  }

  private disableButtons(): void {
    this.buyButton.disabled = true;
    this.sellButton.disabled = true;

    // Add visual disabled state
    this.buyButton.style.opacity = "0.5";
    this.buyButton.style.cursor = "not-allowed";
    this.sellButton.style.opacity = "0.5";
    this.sellButton.style.cursor = "not-allowed";
  }

  private enableButtons(): void {  
    this.buyButton.disabled = false;
    this.sellButton.disabled = false;
    // Remove visual disabled state
    this.buyButton.style.opacity = "1";
    this.buyButton.style.cursor = "pointer";
    this.sellButton.style.opacity = "1";
    this.sellButton.style.cursor = "pointer";
    this.sellButton.style.fontFamily = "Poppins";
  }


  // Handle the game result and re-enable buttons
  public handleGameResult(action: "buy" | "sell", won: boolean): void {
    this.isProcessing = false;
    if (this.gameCanStartPending) {
      this.enableButtons();
    }
  }

  // Public method to manually trigger game result (for integration with actual game service)
  public onGameResult(action: "buy" | "sell", won: boolean): void {
    this.handleGameResult(action, won);
  }

  public getBuyButton(): HTMLButtonElement {
    return this.buyButton;
  }

  public getSellButton(): HTMLButtonElement {
    return this.sellButton;
  }

  public getContainer(): HTMLElement {
    return this.container;
  }

  public render(): string {
    return this.container.outerHTML;
  }

  public destroy(): void {
    this.buyButton.removeEventListener("click", this.handleBuyClick.bind(this));
    this.sellButton.removeEventListener(
      "click",
      this.handleSellClick.bind(this)
    );
    this.container.remove();
  }
}
