import { gameSDKV2 } from "../../../../websocket/index";
import { BetType } from "exagaming-integration-sdk/dist/games/fast/originalRoulette/enums/original-roulette.enum";
import { gamePlayComponent } from "../../index";

export interface RouletteButtonData {
  type: "RED" | "GREEN" | "BLACK";
  multiplier: string;
  userCount: number;
  betAmount: string;
  potentialWin: string;
  isActive: boolean;
  isDisabled: boolean;
  hasBet: boolean;
}

export type RouletteGameStats = {
  red: { amount: number; uniquePlayersCount: number };
  black: { amount: number; uniquePlayersCount: number };
  green: { amount: number; uniquePlayersCount: number };
};

export class RouletteSelector {
  private selectedButton: "RED" | "GREEN" | "BLACK" | null = null;
  private roundStatus: string = "finished";
  private canBet: boolean = false;
  private hasBetThisRound: boolean = false;

  // Auto-bet state management
  private isAutoBetting: boolean = false;
  private autoBetSubscription: any = null;
  private readonly AUTO_BET_STORAGE_KEY = "roulette_auto_bet_state";

  private buttonData: Record<"RED" | "GREEN" | "BLACK", RouletteButtonData> = {
    RED: {
      type: "RED",
      multiplier: "X2",
      userCount: 0,
      betAmount: "0.00",
      potentialWin: "0.00",
      isActive: false,
      isDisabled: true,
      hasBet: false,
    },
    GREEN: {
      type: "GREEN",
      multiplier: "X14",
      userCount: 0,
      betAmount: "0.00",
      potentialWin: "0.00",
      isActive: false,
      isDisabled: true,
      hasBet: false,
    },
    BLACK: {
      type: "BLACK",
      multiplier: "X2",
      userCount: 0,
      betAmount: "0.00",
      potentialWin: "0.00",
      isActive: false,
      isDisabled: true,
      hasBet: false,
    },
  };
  private gameStatsSubscription: any = null;
  private gameConfigSubscription: any = null;
  private roundStatusSubscription: any = null;
  private roundResultsSubscription: any = null;

  constructor() {
    this.initializeRoundStatusListener();
    this.initializeGameStats();
    this.initializeGameConfig();
    this.initializeAutoBetListeners();
    this.addEventListeners();
    this.initializeBetAmountListener();
  }

  /**
   * Initialize bet amount change listener
   */
  private initializeBetAmountListener(): void {
    document.addEventListener("betAmountChanged", (event: any) => {
      this.updatePotentialWinFromInput();
    });
  }

  /**
   * Initialize round status listener to track betting availability
   */
  private initializeRoundStatusListener(): void {
    if (gameSDKV2) {
      try {
        this.roundStatusSubscription = gameSDKV2
          .onRoundStatusUpdate()
          .subscribe((statusData: any) => {
            this.handleRoundStatusUpdate(statusData);
          });
        this.roundResultsSubscription = gameSDKV2
          .onRoundResults()
          .subscribe((resultData: any) => {
            this.handleRoundResults(resultData);
          });
      } catch (error) {
        // console.error(
        //   "[RouletteSelector] Failed to initialize round status listeners:",
        //   error
        // );
      }
    } else {
      // console.warn(
      //   "[RouletteSelector] gameSDKV2 not available for round status listeners"
      // );
    }
  }

  /**
   * Handle round status updates
   */
  private handleRoundStatusUpdate(statusData: any): void {
    if (statusData && statusData.roundBettingStatus) {
      const newStatus = statusData.roundBettingStatus;
      this.roundStatus = newStatus;
      
      if (newStatus === "betting") {
        this.canBet = true;
        this.hasBetThisRound = false; 
        this.sendWheelSpinToIframe(statusData, this.hasBetThisRound);
        if (!this.isAutoBetting) {
          this.enableAllButtons();
        } else {
        }
      } else if (newStatus === "finished") {
        this.sendWheelSpinToIframe(statusData, this.hasBetThisRound);
        this.canBet = false;
        this.disableAllButtons();
      } else {
        this.sendWheelSpinToIframe(statusData, this.hasBetThisRound);
        this.canBet = false;
        this.disableAllButtons();
      }
      this.updateButtonDisplay();
    }
  }

  /**
   * Handle round results
   */
  private handleRoundResults(resultData: any): void {
    if (this.hasBetThisRound) {
      this.sendRoundResultsToIframe(resultData);
    }
    
    this.reset();
  }

  /**
   * Enable all buttons for betting
   */
  private enableAllButtons(): void {
    Object.keys(this.buttonData).forEach((buttonType) => {
      this.buttonData[buttonType as keyof typeof this.buttonData].isDisabled =
        false;
    });
    this.updateButtonStates();
  }

  /**
   * Disable all buttons
   */
  private disableAllButtons(): void {
    Object.keys(this.buttonData).forEach((buttonType) => {
      this.buttonData[buttonType as keyof typeof this.buttonData].isDisabled =
        true;
    });
    this.updateButtonStates();
  }

  /**
   * Disable other buttons when one is selected for betting
   */
  private disableOtherButtons(
    selectedButtonType: "RED" | "GREEN" | "BLACK"
  ): void {
    Object.keys(this.buttonData).forEach((buttonType) => {
      if (buttonType !== selectedButtonType) {
        this.buttonData[buttonType as keyof typeof this.buttonData].isDisabled =
          true;
      }
    });
    this.updateButtonStates();
  }

  /**
   * Initialize game stats subscription from RouletteService
   */
  private initializeGameStats(): void {
    if (gameSDKV2) {
      try {

        this.gameStatsSubscription = gameSDKV2.onGameStats().subscribe({
          next: (rawData: any) => {
            let gameStats: RouletteGameStats;
            if (
              Array.isArray(rawData) &&
              rawData.length >= 2 &&
              rawData[0] === "game-stats"
            ) {
              gameStats = rawData[1] as RouletteGameStats;
            } else if (
              rawData &&
              typeof rawData === "object" &&
              !Array.isArray(rawData)
            ) {
              gameStats = rawData as RouletteGameStats;
            } else {
              // console.warn(
              //   "⚠️ [RouletteSelector] Unexpected game stats format:",
              //   rawData
              // );
              return;
            }
            this.updateGameStats(gameStats);
          },
          error: (error: any) => {
          },
          complete: () => {
          },
        });
      } catch (error) {
      }
    } else {
    }
  }

  /**
   * Initialize game config subscription to get multipliers
   */
  private initializeGameConfig(): void {
    if (gameSDKV2) {
      try {
        this.gameConfigSubscription = gameSDKV2
          .onConfig()
          .subscribe((configData: any) => {
            if (
              configData.gameSpecificConfig &&
              configData.gameSpecificConfig.payoutMultipliers
            ) {
              this.setMultipliersFromConfig(
                configData.gameSpecificConfig.payoutMultipliers
              );
            }
            // Fallback to legacy format
            else if (configData.payoutMultipliers) {
              this.setMultipliersFromConfig(configData.payoutMultipliers);
            }
          });
      } catch (error) {
      }
    } else {
    }
  }

  /**
   * Calculate potential win based on bet amount and multiplier
   */
  private calculatePotentialWin(betAmount: string, multiplier: string): string {
    const betAmountNum = parseFloat(betAmount) || 0;
    const multiplierNum = parseFloat(multiplier.replace("X", "")) || 1;
    const potentialWin = betAmountNum * multiplierNum;
    return potentialWin.toFixed(2);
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

    // Fallback to store bet amount or minimum bet amount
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
   * Update game stats from RouletteService onGameStats observable
   */
  private updateGameStats(gameStats: RouletteGameStats): void {
    Object.keys(gameStats).forEach((betType) => {
      const stats = gameStats[betType as keyof RouletteGameStats];
      const buttonKey = betType.toUpperCase() as "RED" | "GREEN" | "BLACK";
      if (this.buttonData[buttonKey]) {
        this.buttonData[buttonKey].userCount = stats.uniquePlayersCount;

        // Update bet amount to show total betting amount for this color from all players
        this.buttonData[buttonKey].betAmount = stats.amount.toFixed(2);

        // Recalculate potential win based on user's current bet (not total amount)
        const currentBetAmount = this.getCurrentBetAmount();
        const buttonData = this.buttonData[buttonKey];
        buttonData.potentialWin = this.calculatePotentialWin(
          currentBetAmount,
          buttonData.multiplier
        );
      } else {
      }
    });

    this.updateButtonDisplay();
  }

  /**
   * Update potential win when bet amount changes in input field
   */
  public updatePotentialWinFromInput(): void {
    const currentBetAmount = this.getCurrentBetAmount();

    Object.keys(this.buttonData).forEach((buttonType) => {
      const buttonData =
        this.buttonData[buttonType as keyof typeof this.buttonData];

      buttonData.potentialWin = this.calculatePotentialWin(
        currentBetAmount,
        buttonData.multiplier
      );
    });
    this.updateButtonDisplay();
  }

  /**
   * Set multipliers from game configuration
   */
  private setMultipliersFromConfig(gameSpecificConfig: any): void {

    if (!gameSpecificConfig) {
      return;
    }

    // Handle new payoutMultipliers format: { "GREEN": 14, "RED": 2, "BLACK": 2 }
    if (
      typeof gameSpecificConfig === "object" &&
      !Array.isArray(gameSpecificConfig)
    ) {
      if (
        gameSpecificConfig.GREEN &&
        typeof gameSpecificConfig.GREEN === "number"
      ) {
        this.buttonData.GREEN.multiplier = `X${gameSpecificConfig.GREEN}`;
        this.buttonData.GREEN.potentialWin = this.calculatePotentialWin(
          this.buttonData.GREEN.betAmount,
          this.buttonData.GREEN.multiplier
        );
      }

      if (
        gameSpecificConfig.RED &&
        typeof gameSpecificConfig.RED === "number"
      ) {
        this.buttonData.RED.multiplier = `X${gameSpecificConfig.RED}`;
        this.buttonData.RED.potentialWin = this.calculatePotentialWin(
          this.buttonData.RED.betAmount,
          this.buttonData.RED.multiplier
        );
      }

      if (
        gameSpecificConfig.BLACK &&
        typeof gameSpecificConfig.BLACK === "number"
      ) {
        this.buttonData.BLACK.multiplier = `X${gameSpecificConfig.BLACK}`;
        this.buttonData.BLACK.potentialWin = this.calculatePotentialWin(
          this.buttonData.BLACK.betAmount,
          this.buttonData.BLACK.multiplier
        );
      }

      this.updateButtonDisplay();
    }
  }

  /**
   * Get the currently selected button type
   */
  getSelectedButton(): "RED" | "GREEN" | "BLACK" | null {
    return this.selectedButton;
  }

  /**
   * Set the selected button and update UI
   */
  setSelectedButton(buttonType: "RED" | "GREEN" | "BLACK"): void {
    // Check if betting is allowed
    if (!this.canBet) {
      console.warn(
        "[RouletteSelector] Betting not allowed - round status:",
        this.roundStatus
      );
      return;
    }

    // Check if user has already bet this round
    if (this.hasBetThisRound) {
      console.warn("[RouletteSelector] Already bet this round");
      return;
    }

    // Reset all buttons
    Object.keys(this.buttonData).forEach((key) => {
      this.buttonData[key as keyof typeof this.buttonData].isActive = false;
    });

    // Set the selected button as active
    this.buttonData[buttonType].isActive = true;
    this.selectedButton = buttonType;

    // Mark that user has bet this round and disable other buttons
    this.hasBetThisRound = true;
    this.disableOtherButtons(buttonType);
    this.updateButtonStates();
  }

  /**
   * Update button data (for real-time updates from game state)
   */
  updateButtonData(
    buttonType: "RED" | "GREEN" | "BLACK",
    data: Partial<RouletteButtonData>
  ): void {
    this.buttonData[buttonType] = { ...this.buttonData[buttonType], ...data };
    this.updateButtonDisplay();
  }

  /**
   * Initialize auto-bet event listeners
   */
  private initializeAutoBetListeners(): void {
    if (gameSDKV2) {
      // Listen for auto-bet initialization
      if (typeof gameSDKV2.onAutoBetInit === "function") {
        gameSDKV2.onAutoBetInit().subscribe((data: any) => {
          this.setAutoBettingState(true);
        });
      }

      // Listen for auto-bet stopped
      if (typeof gameSDKV2.onAutoBetStopped === "function") {
        gameSDKV2.onAutoBetStopped().subscribe((data: any) => {
          this.setAutoBettingState(false);
        });
      }

      // Listen for auto-bet results
      if (typeof gameSDKV2.onAutoPlayResults === "function") {
        gameSDKV2.onAutoPlayResults().subscribe((result: any) => {
          // Handle individual auto-bet results if needed
        });
      }
    }
  }

  /**
   * Set auto-betting state and manage button states accordingly
   */
  public setAutoBettingState(isAutoBetting: boolean): void {
    const wasAutoBetting = this.isAutoBetting;
    this.isAutoBetting = isAutoBetting;

    // Persist state to localStorage
    this.saveAutoBetState();

    if (isAutoBetting) {
      // Disable all buttons during auto-betting
      this.disableAllButtonsForAutoBet();
    } else {
      // Re-enable buttons based on round status
      if (this.canBet && this.roundStatus === "betting") {
        this.enableAllButtons();
      } else {
        this.disableAllButtons();
      }
    }

    this.updateButtonStates();

    // Notify other components about auto-bet state change
    this.notifyAutoBetStateChange(isAutoBetting, wasAutoBetting);
  }

  /**
   * Disable all buttons specifically for auto-betting (different from round-based disabling)
   */
  private disableAllButtonsForAutoBet(): void {
    Object.keys(this.buttonData).forEach((buttonType) => {
      this.buttonData[buttonType as keyof typeof this.buttonData].isDisabled =
        true;
    });
  }

  /**
   * Check if auto-betting is currently active
   */
  public isCurrentlyAutoBetting(): boolean {
    return this.isAutoBetting;
  }

  /**
   * Save auto-bet state to localStorage
   */
  private saveAutoBetState(): void {
    const autoBetState = {
      isAutoBetting: this.isAutoBetting,
      selectedButton: this.selectedButton,
    };

    try {
      localStorage.setItem(
        this.AUTO_BET_STORAGE_KEY,
        JSON.stringify(autoBetState)
      );
    } catch (error) {
      console.warn(
        "[RouletteSelector] Failed to save auto-bet state to localStorage:",
        error
      );
    }
  }

  /**
   * Notify other components about auto-bet state changes
   */
  private notifyAutoBetStateChange(
    isAutoBetting: boolean,
    wasAutoBetting: boolean
  ): void {
    if (isAutoBetting !== wasAutoBetting) {
      const event = new CustomEvent("rouletteAutoBetStateChanged", {
        detail: {
          isAutoBetting,
          wasAutoBetting,
          selectedButton: this.selectedButton,
        },
      });
      document.dispatchEvent(event);
    }
  }

  /**
   * Update visual states of buttons
   */
  private updateButtonStates(): void {
    const buttons = document.querySelectorAll(".roulette-button");
    buttons.forEach((button) => {
      const buttonElement = button as HTMLElement;
      const buttonType = buttonElement.dataset.type as
        | "RED"
        | "GREEN"
        | "BLACK";
      const buttonData = this.buttonData[buttonType];
      const colorName = buttonType.toLowerCase();
      const potentialWinSection = document.querySelector(
        `.roulette-${colorName}-potential-win`
      ) as HTMLElement;
      buttonElement.classList.remove(
        "active",
        "disabled",
        "auto-betting",
        "roulette-red-btn",
        "roulette-black-btn",
        "roulette-green-btn"
      );
      const existingAutoBetIndicator = buttonElement.querySelector(
        ".auto-bet-indicator"
      );
      if (existingAutoBetIndicator && !this.isAutoBetting) {
        existingAutoBetIndicator.remove();
      } 
      if (this.isAutoBetting) {
        buttonElement.classList.add("auto-betting");
        buttonElement.style.pointerEvents = "none";
        buttonElement.style.opacity = "0.6";
        if (buttonType === this.selectedButton && !existingAutoBetIndicator) {
          const autoBetIndicator = document.createElement("div");
          autoBetIndicator.className = "auto-bet-indicator";
          autoBetIndicator.textContent = "AUTO";
          autoBetIndicator.style.cssText = `
            position: absolute;
            top: 40px;
            right: 5px;
            background:rgb(255, 64, 0);
            color: white;
            padding: 2px 3px;
            border-radius: 3px;
            font-size: 8px;
            font-weight: bold;
            z-index: 10;
          `;
          buttonElement.appendChild(autoBetIndicator);
        }
        if (potentialWinSection) {
          potentialWinSection.style.pointerEvents = "none";
          potentialWinSection.style.opacity = "0.6";
        }
      } else {
        if (buttonData.isDisabled) {
          buttonElement.classList.add("disabled");
          buttonElement.style.pointerEvents = "none";
          buttonElement.style.opacity = "0.5";
          if (potentialWinSection) {
            potentialWinSection.style.pointerEvents = "none";
            potentialWinSection.style.opacity = "0.5";
          }
        } else {
          buttonElement.style.pointerEvents = "auto";
          buttonElement.style.opacity = "1";
          if (potentialWinSection) {
            potentialWinSection.style.pointerEvents = "auto";
            potentialWinSection.style.opacity = "1";
          }
        }
      }
      if (
        !this.isAutoBetting &&
        buttonType === this.selectedButton &&
        buttonData.isActive
      ) {
        buttonElement.classList.add(
          "active",
          `roulette-${buttonType.toLowerCase()}-btn`
        );
      }
    });
  }

  /**
   * Update button display with current data
   */
  private updateButtonDisplay(): void {

    Object.keys(this.buttonData).forEach((buttonType) => {
      const data = this.buttonData[buttonType as keyof typeof this.buttonData];
      const colorName = buttonType.toLowerCase();
      const buttonContainer = document.querySelector(
        `.roulette-${colorName}-container`
      );
      if (buttonContainer) {
        const userCountElement = buttonContainer.querySelector(
          ".roulette-user-count"
        );
        const betAmountElement = buttonContainer.querySelector(
          ".roulette-bet-amount"
        );
        const potentialWinElement = buttonContainer.querySelector(
          ".roulette-potential-win"
        );
        if (userCountElement) {
          const newValue = data.userCount.toString();
          userCountElement.textContent = newValue;
        } else {
          console.warn(`⚠️ userCountElement not found for ${buttonType}`);
        }
        if (betAmountElement) {
          betAmountElement.textContent = data.betAmount;
        } else {
          console.warn(`⚠️ betAmountElement not found for ${buttonType}`);
        }
        if (potentialWinElement) {
          const newValue = `Potential Win : ${data.potentialWin}`;
          potentialWinElement.textContent = newValue;
        } else {
          console.warn(`⚠️ potentialWinElement not found for ${buttonType}`);
        }
      } else {
        //console.error(`❌ Button container not found for ${buttonType}`);
      }
    });
  }

  /**
   * Set multipliers from game configuration (legacy method - kept for backward compatibility)
   */
  public setMultipliers(
    multiplierConfig: Array<{ name: string; payout: number }>
  ): void {
    this.setMultipliersFromConfig(multiplierConfig);
  }

  /**
   * Render the roulette selector component with red, black, and green bet types
   */
  render(): string {
    return `
      <div class="roulette-selector-container">
        <div class="roulette-buttons-wrapper">
          ${this.renderButton("RED")}
          ${this.renderButton("GREEN")}
          ${this.renderButton("BLACK")}
        </div>
      </div>
    `;
  }

  /**
   * Render individual roulette button
   */
  private renderButton(buttonType: "RED" | "GREEN" | "BLACK"): string {
    const data = this.buttonData[buttonType];
    const isActive = data.isActive ? "active" : "";
    const hasBet = data.hasBet ? "has-bet" : "";
    const isDisabled = data.isDisabled ? "disabled" : "";
    const colorName = buttonType.toLowerCase();
    const buttonClass = `roulette-button roulette-${colorName}-button ${isActive} ${hasBet} ${isDisabled}`;



    return `
      <div class="roulette-button-container roulette-${colorName}-container ${hasBet}">
        <!-- Potential Win Section -->
        <div class="roulette-potential-win-section roulette-${colorName}-potential-win">
          <div class="roulette-potential-win-content">
            <span class="roulette-potential-win">Potential Win : ${
              data.potentialWin
            }</span>
          </div>
        </div>
        
        <!-- Main Button Section -->
        <div class="${buttonClass}" data-type="${buttonType}">
          <div class="roulette-button-background roulette-${colorName}-background">
            <!-- Header with Color Name and Multiplier -->
            <div class="roulette-button-header">
              <span class="roulette-color-label">${buttonType.toUpperCase()}</span>
              <span class="roulette-multiplier-label">${data.multiplier}</span>
            </div>
            
            <!-- Divider Lines -->
            <div class="roulette-divider-lines">
              <div class="roulette-divider-line roulette-divider-line-1"></div>
              <div class="roulette-divider-line roulette-divider-line-2"></div>
            </div>
            
            <!-- Stats Section with SVG Icons -->
            <div class="roulette-stats-section">
              <div class="roulette-user-stats">
                <img src="./assets/icons/user-icon.svg" alt="Users" class="roulette-icon roulette-user-icon" />
                <span class="roulette-user-count">${data.userCount}</span>
              </div>
              <div class="roulette-bet-stats">
                <img src="./assets/icons/dollar-icon.svg" alt="Bet Amount" class="roulette-icon roulette-bet-icon" />
                <span class="roulette-bet-amount">${data.betAmount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Add event listeners to roulette buttons
   */
  addEventListeners(): void {
    const buttons = document.querySelectorAll(".roulette-button");

    buttons.forEach((button) => {
      button.addEventListener("click", (event) => {
        const buttonElement = event.currentTarget as HTMLElement;
        const buttonType = buttonElement.dataset.type as
          | "RED"
          | "GREEN"
          | "BLACK";

        if (buttonType) {
          this.onButtonClick(buttonType);
        }
      });
    });
  }

  /**
   * Handle button click events - place bet immediately on single click
   */
  private onButtonClick(buttonType: "RED" | "GREEN" | "BLACK"): void {
    if (this.isAutoBetting) {
      this.setSelectedButtonForAutoBet(buttonType);
      return;
    }


    if (!this.canBet) {
      // console.warn(
      //   "[RouletteSelector] Cannot bet - round status:",
      //   this.roundStatus
      // );
      return;
    }

    if (this.buttonData[buttonType].isDisabled) {
      // console.warn("[RouletteSelector] Button is disabled:", buttonType);
      return;
    }
    if (this.hasBetThisRound) {
      // console.warn("[RouletteSelector] Already bet this round");
      return;
    }

    this.placeBetAndUpdateUI(buttonType);

    const customEvent = new CustomEvent("rouletteButtonSelected", {
      detail: {
        buttonType,
        buttonData: this.buttonData[buttonType],
        canBet: this.canBet,
        roundStatus: this.roundStatus,
        isAutoBetting: this.isAutoBetting,
      },
    });
    document.dispatchEvent(customEvent);
  }

  /**
   * Set selected button during auto-bet mode (selection only, no betting)
   */
  private setSelectedButtonForAutoBet(
    buttonType: "RED" | "GREEN" | "BLACK"
  ): void {
    Object.keys(this.buttonData).forEach((key) => {
      this.buttonData[key as keyof typeof this.buttonData].isActive = false;
    });
    this.buttonData[buttonType].isActive = true;
    this.selectedButton = buttonType;
    this.updateButtonStates();
    const customEvent = new CustomEvent("rouletteButtonSelected", {
      detail: {
        buttonType,
        buttonData: this.buttonData[buttonType],
        canBet: this.canBet,
        roundStatus: this.roundStatus,
        isAutoBetting: this.isAutoBetting,
        selectionOnly: true,
      },
    });

    document.dispatchEvent(customEvent);
  }


  /**
   * Reset button selection and re-enable all buttons
   */
  public resetSelection(): void {
    if (this.hasBetThisRound) {
      console.warn("[RouletteSelector] Cannot reset selection after bet is placed");
      return;
    }

    // Reset all buttons
    Object.keys(this.buttonData).forEach((key) => {
      const button = this.buttonData[key as keyof typeof this.buttonData];
      button.isActive = false;
      button.isDisabled = false;
    });

    this.selectedButton = null;
    this.updateButtonStates();
  }

  /**
   * Send bet placement data to iframe using RouletteGameAdapter
   */
  private sendBetPlacedToIframe(betData: {
    betAmount: number;
    betType: string;
    buttonType: "RED" | "GREEN" | "BLACK";
  }): void {
    // try {
    //   const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
    //   if (currentAdapter && 'sendToIframe' in currentAdapter) {
    //     const rouletteBetData = {
    //       betAmount: betData.betAmount,
    //       betType: betData.betType,
    //       buttonType: betData.buttonType,
    //       timestamp: Date.now(),
    //       buttonData: this.buttonData[betData.buttonType]
    //     };
    //     (currentAdapter as any).sendToIframe('ROULETTE_BET_PLACED', rouletteBetData);
    //   } else {
    //     console.warn('[RouletteSelector] No current game adapter available or sendToIframe method not found');
    //   }
    // } catch (error) {
    //   console.error('[RouletteSelector] Error sending bet placement data to iframe:', error);
    // }
  }

  /**
   * Send wheel spin notification to iframe (for both bet and no-bet scenarios)
   */
  private sendWheelSpinToIframe(statusData: any, userHasBet: boolean): void {
    try {
      const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && 'sendToIframe' in currentAdapter) {
        const wheelSpinData = {
          roundStatus: statusData.roundBettingStatus,
          winningNumber: statusData.winningNumber,
        };
        (currentAdapter as any).sendToIframe('ROULETTE_WHEEL_SPIN', wheelSpinData);
      } else {
      }
    } catch (error) {
    }
  }

  /**
   * Send round results to iframe when user has bet
   */
  private sendRoundResultsToIframe(resultData: any): void {
    // try {
    //   const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
    //   if (currentAdapter && 'sendToIframe' in currentAdapter) {
    //     const rouletteResultData = {
    //       resultData: resultData,
    //       timestamp: Date.now(),
    //       userBet: true,
    //       selectedButton: this.selectedButton,
    //       buttonData: this.selectedButton ? this.buttonData[this.selectedButton] : null
    //     };
    //     (currentAdapter as any).sendToIframe('ROULETTE_ROUND_RESULTS', rouletteResultData);
    //     console.log('[RouletteSelector] Round results sent to iframe - user had bet');
    //   } else {
    //     console.warn('[RouletteSelector] No current game adapter available for round results');
    //   }
    // } catch (error) {
    //   console.error('[RouletteSelector] Error sending round results to iframe:', error);
    // }
  }

  /**
   * Place bet and update UI state
   */
  private placeBetAndUpdateUI(buttonType: "RED" | "GREEN" | "BLACK"): void {
    try {
      // Prevent double betting - check if already bet this round
      if (this.hasBetThisRound) {
        // console.warn("[RouletteSelector] Already placed bet this round, ignoring duplicate bet attempt");
        return;
      }

      // Additional safety check for auto-betting
      if (this.isAutoBetting && this.hasBetThisRound) {
        // console.warn("[RouletteSelector] Auto-bet: Already bet this round, skipping");
        return;
      }

      const betAmountString = this.getCurrentBetAmount();
      const betAmount = parseFloat(betAmountString);

      if (isNaN(betAmount) || betAmount <= 0) {
        return;
      }

      if (!gameSDKV2) {
        return;
      }

      // Set hasBetThisRound BEFORE placing bet to prevent race conditions
      this.hasBetThisRound = true;

      let betType: BetType;
      switch (buttonType) {
        case "RED":
          betType = BetType.RED;
          break;
        case "BLACK":
          betType = BetType.BLACK;
          break;
        case "GREEN":
          betType = BetType.GREEN;
          break;
        default:
          // console.error("[RouletteSelector] Invalid button type:", buttonType);
          this.hasBetThisRound = false; // Reset on error
          return;
      }

      const payload = {
        betAmount,
        betType,
      };

      // Place the bet
      gameSDKV2.placeBet(payload);
      this.sendBetPlacedToIframe({
        betAmount,
        betType: buttonType, 
        buttonType
      });

      // Update UI state immediately after successful bet
      this.updateUIAfterBet(buttonType);
    } catch (error) {
      // console.error("[RouletteSelector] Error placing bet:", error);
      // Reset hasBetThisRound on error to allow retry
      this.hasBetThisRound = false;
      // alert("Failed to place bet. Please try again.");
    }
  }

  /**
   * Update UI state after placing a bet
   */
  private updateUIAfterBet(buttonType: "RED" | "GREEN" | "BLACK"): void {
    // Reset all buttons
    Object.keys(this.buttonData).forEach((key) => {
      this.buttonData[key as keyof typeof this.buttonData].isActive = false;
      this.buttonData[key as keyof typeof this.buttonData].hasBet = false; // Reset bet status
    });

    this.buttonData[buttonType].isActive = true;
    this.buttonData[buttonType].hasBet = true; 
    
    // IMPORTANT: Disable all buttons immediately after placing bet
    this.disableAllButtons();
    
    // Mark that user has bet this round
    this.hasBetThisRound = true;
    this.selectedButton = buttonType;
    
    this.updateButtonStates();
  }

  /**
   * Remove event listeners (cleanup)
   */
  removeEventListeners(): void {
    const buttons = document.querySelectorAll(".roulette-button");
    buttons.forEach((button) => {
      button.replaceWith(button.cloneNode(true));
    });
  }

  /**
   * Reset all selections
   */
  reset(): void {
    if (!this.isAutoBetting) {
      this.selectedButton = null;
    }
    this.hasBetThisRound = false;
    Object.keys(this.buttonData).forEach((buttonType) => {
      this.buttonData[buttonType as keyof typeof this.buttonData].isActive = false;
      this.buttonData[buttonType as keyof typeof this.buttonData].hasBet = false; // NEW: Reset bet status
    });
    
    // Re-enable buttons if betting is allowed and not auto-betting
    if (this.canBet && this.roundStatus === "betting" && !this.isAutoBetting) {
      this.enableAllButtons();
    }
    
    this.updateButtonStates();
  }

  /**
   * Get selected button data for bet placement
   */
  getSelectedButtonData(): RouletteButtonData | null {
    if (!this.selectedButton) return null;
    return this.buttonData[this.selectedButton];
  }

  /**
   * Get button data for a specific button type
   */
  public getButtonData(buttonType: "RED" | "GREEN" | "BLACK"): RouletteButtonData {
    return this.buttonData[buttonType];
  }

  /**
   * Cleanup subscriptions
   */
  public destroy(): void {
    // Remove event listeners first
    this.removeEventListeners();

    // Unsubscribe from all subscriptions
    if (this.gameStatsSubscription) {
      this.gameStatsSubscription.unsubscribe();
      this.gameStatsSubscription = null;
    }
    if (this.gameConfigSubscription) {
      this.gameConfigSubscription.unsubscribe();
      this.gameConfigSubscription = null;
    }
    if (this.roundStatusSubscription) {
      this.roundStatusSubscription.unsubscribe();
      this.roundStatusSubscription = null;
    }
    if (this.roundResultsSubscription) {
      this.roundResultsSubscription.unsubscribe();
      this.roundResultsSubscription = null;
    }
    if (this.autoBetSubscription) {
      this.autoBetSubscription.unsubscribe();
      this.autoBetSubscription = null;
    }
    this.selectedButton = null;
    this.roundStatus = "finished";
    this.canBet = false;
    this.hasBetThisRound = false;
    this.isAutoBetting = false;
  }
}
