import { storeClass } from "../../../classes/GamePlay";
import { getTranslation } from "../../../helpers/helper";
import { gameIdG } from "../../../index";
import { initializeTranslation, getTranslatedText } from "../../../helpers/translationHelper";
import { SoundService } from "../../../services/soundService";


export class ModeSelector2 {
  currentMode: string = "bet";
  onModeChange: ((mode: string) => void) | null = null;
  private mutationObserver: MutationObserver | null = null;
  private gameId: string;
  private isAutoBettingActive: boolean = false;
  private autoBetModeState: {
    originalMode: string;
    switchedForAutoBet: boolean;
  } = {
    originalMode: 'bet',
    switchedForAutoBet: false
  };

  constructor() {
    initializeTranslation();
    this.gameId = gameIdG;
    if (!storeClass) {
      console.error("[ModeSelector2] Store not available!");
      return;
    }
    
    // Initialize with bet mode for this instance
    this.currentMode = 'bet';
    
    setTimeout(() => {
      this.setupCashoutButtonObserver();
      this.setupStopButtonObserver();
      this.setupPlaceBetButtonObserver();
      this.setupAutoBetModeListener();
      this.setupCancelBetButtonObserver();
    }, 1);
  }


  // Set up observer for cashout button presence
  private setupCashoutButtonObserver() {
    setInterval(() => {
      const cashoutButton = document.querySelector(".cashout-last-child-panel2");
      const modeAutoButton = document.getElementById("modeAuto-panel2");
      const isCurrentlyRestricted = !!cashoutButton;
      
      // if (modeAutoButton) {
      //   if (isCurrentlyRestricted) {
      //     modeAutoButton.style.opacity = "0.5";
      //     modeAutoButton.style.pointerEvents = "none";
      //     modeAutoButton.style.cursor = "not-allowed";
      //   } else {
      //     modeAutoButton.style.opacity = "1";
      //     modeAutoButton.style.pointerEvents = "auto";
      //     modeAutoButton.style.cursor = "pointer";
      //   }
      // }
      
      // Handle mode switching for this instance only
      // if (isCurrentlyRestricted && this.currentMode === "auto") {
      //   this.currentMode = "bet";
      //   this.updateUI();
      //   if (this.onModeChange) {
      //     this.onModeChange(this.currentMode);
      //   }
      // }
    }, 1);
  }

  private setupStopButtonObserver() {
    setInterval(() => {
        const stopButton = document.querySelector(".start-button.stop-mode");
        const modeBetButton = document.getElementById("modeBet-panel2");
        const isStopButtonActive = !!stopButton;
        
        if (modeBetButton) {
            if (isStopButtonActive) {
                modeBetButton.style.opacity = "0.5";
                modeBetButton.style.pointerEvents = "none";
                modeBetButton.style.cursor = "not-allowed";
            } else {
                modeBetButton.style.opacity = "1";
                modeBetButton.style.pointerEvents = "auto";
                modeBetButton.style.cursor = "pointer";
            }
        }
    }, 1);
}

  private setupPlaceBetButtonObserver() {
    setInterval(() => {
      const placeBetButton = document.querySelector(".place-bet-button");
      const modeAutoButton = document.getElementById("modeAuto-panel2");
      const isPlaceBetDisabled = placeBetButton?.classList.contains("disabled") || false;
      
      if (modeAutoButton) {
        if (isPlaceBetDisabled) {
          modeAutoButton.style.opacity = "0.5";
          modeAutoButton.style.pointerEvents = "none";
          modeAutoButton.style.cursor = "not-allowed";
        } else {
          modeAutoButton.style.opacity = "1";
          modeAutoButton.style.pointerEvents = "auto";
          modeAutoButton.style.cursor = "pointer";
        }
      }
      
      // Handle mode switching for this instance only
      // if (isPlaceBetDisabled && this.currentMode === "auto") {
      //   this.currentMode = "bet";
      //   this.updateUI();
      //   if (this.onModeChange) {
      //     this.onModeChange(this.currentMode);
      //   }
      // }
    }, 1);
  }

private setupCancelBetButtonObserver() {
  setInterval(() => {
    const cancelBetButton = document.querySelector(".cancel-last-child-panel2");
    const cancelNextRoundButton = document.querySelector(".cancel-next-round-last-child-panel2");
    const modeAutoButton = document.getElementById("modeAuto-panel2");
    const isCancelBetRestricted = !!(cancelBetButton || cancelNextRoundButton);
    
    if (modeAutoButton) {
      if (isCancelBetRestricted) {
        // modeAutoButton.style.opacity = "0.5";
        // modeAutoButton.style.pointerEvents = "none";
        // modeAutoButton.style.cursor = "not-allowed";
      } else {
        modeAutoButton.style.opacity = "1";
        modeAutoButton.style.pointerEvents = "auto";
        modeAutoButton.style.cursor = "pointer";
      }
    }
    
    // Handle mode switching for this instance only
    // if (isCancelBetRestricted && this.currentMode === "auto") {
    //   this.currentMode = "bet";
    //   this.updateUI();
    //   if (this.onModeChange) {
    //     this.onModeChange(this.currentMode);
    //   }
    // }
  }, 1);
}

  private setupAutoBetModeListener(): void {
    // window.addEventListener('switchToBetModeForAutoBet', (event: any) => {
    //   this.autoBetModeState.originalMode = this.currentMode;
    //   this.autoBetModeState.switchedForAutoBet = true;
    //   this.isAutoBettingActive = true;
    //   this.forceSetMode('bet');
    // });
    // window.addEventListener('restoreAutoMode', (event: any) => {
    //   this.isAutoBettingActive = false;
    //   this.resetAutoBetModeState();
    // });
    // window.addEventListener('autoBetStateChanged', (event: any) => {
    //   const { isAutoBetting } = event.detail;
    //   this.isAutoBettingActive = isAutoBetting;
    //   this.updateModeButtonStates();
    // });
  }

  // private forceSetMode(mode: string): void {
  //   const currentModeState = storeClass.getModeState();
  //   storeClass.setModeState({
  //     ...currentModeState,
  //     currentMode: mode,
  //   }); 
  //   this.currentMode = mode;
  //   this.updateUI(); 
  //   if (this.onModeChange) {
  //     this.onModeChange(mode);
  //   }
  // }

  private resetAutoBetModeState(): void {
    this.autoBetModeState = {
      originalMode: 'bet',
      switchedForAutoBet: false
    };
  }

  private updateModeButtonStates(): void {
    const betButton = document.getElementById("modeBet-panel2");
    const autoButton = document.getElementById("modeAuto-panel2");
    if (this.isAutoBettingActive) {
      if (autoButton) {
        autoButton.style.opacity = "0.5";
        autoButton.style.pointerEvents = "none";
        autoButton.style.cursor = "not-allowed";
      }
      if (betButton && this.autoBetModeState.switchedForAutoBet) {
        betButton.classList.add('auto-betting-active');
      }
    } else {
      if (autoButton) {
        autoButton.style.opacity = "1";
        autoButton.style.pointerEvents = "auto";
        autoButton.style.cursor = "pointer";
      }
      if (betButton) {
        betButton.classList.remove('auto-betting-active');
      }
    }
  }

  setMode(mode: string) {
    // Simple mode switching for this instance only
    this.currentMode = mode;
    this.updateUI();
    if (this.onModeChange) {
      this.onModeChange(mode);
    }
  }

  // Method to set callback for mode changes (for BetPanel compatibility)
  setOnModeChange(callback: (mode: string) => void) {
    this.onModeChange = callback;
  }

  updateUI() {
    const betButton = document.getElementById("modeBet-panel2");
    const autoButton = document.getElementById("modeAuto-panel2");
    const betDot = document.getElementById("modeBetDot-panel2");
    const autoDot = document.getElementById("modeAutoDot-panel2");

    if (this.currentMode === "bet") {
      betButton?.classList.add("active");
      autoButton?.classList.remove("active");
      betDot?.classList.add("active");
      autoDot?.classList.remove("active");
    } else {
      betButton?.classList.remove("active");
      autoButton?.classList.add("active");
      betDot?.classList.remove("active");
      autoDot?.classList.add("active");
    }
    this.updateModeButtonStates();
  }

  // public forceResetToBetMode(): void {
  //   this.currentMode = 'bet';
  //   this.isAutoBettingActive = false;
  //   this.resetAutoBetModeState();
  //   this.updateUI();
  //   if (this.onModeChange) {
  //     this.onModeChange('bet');
  //   }
  // }

  addEventListeners() {
    const betButton = document.getElementById("modeBet-panel2");
    const autoButton = document.getElementById("modeAuto-panel2");

    betButton?.addEventListener("click", () => {
      if (!this.isAutoBettingActive) {
        SoundService.getInstance().playTabSwitchSound();
        this.setMode("bet");
      }
    });

    autoButton?.addEventListener("click", () => {
      if (!this.isAutoBettingActive) {
        SoundService.getInstance().playTabSwitchSound();
        this.setMode("auto");
      }
    });
  }

  destroy() {
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
  }

  render() {
    if (this.gameId === "76") {
      return this.renderBetModeOnly();
    }
    if (this.gameId === "30") {
      return this.renderBetModeOnly();
    }
    
    if (this.currentMode === "bet") {
      return this.betModeRender();
    } else {
      return this.autoModeRender();
    }
  }

  renderBetModeOnly() {
    return `
            <div data-animate class="mode-toggle-panel2">
                <div id="modeBet-panel2" class="mode-option-panel2 active">
                    <div id="modeBetDot-panel2" class="mode-dot-panel2 billactive"></div>
                    <span>${getTranslatedText("Bet")}</span>
                </div>
            </div>
        `;
  }

  betModeRender() {
    return `
            <div data-animate class="mode-toggle-panel2">
                    <div id="modeBet-panel2" class="mode-option-panel2 active">
                        <div id="modeBetDot-panel2" class="mode-dot-panel2 active"></div>
                        <span>${getTranslatedText("Bet")}</span>
                    </div>
                    <div id="modeAuto-panel2" class="mode-option-panel2">
                      
                        <span>${getTranslatedText("Auto")}</span>
                    </div>
                </div>
        `;
  }

  autoModeRender() {
    return `
            <div data-animate class="mode-toggle-panel2">
                <div id="modeBet-panel2" class="mode-option-panel2">
                    <span>${getTranslatedText("Bet")}</span>
                </div>
                <div id="modeAuto-panel2" class="mode-option-panel2 active">
                    <div id="modeAutoDot-panel2" class="mode-dot-panel2 active"></div>
                    <span>${getTranslatedText("Auto")}</span>
                </div>
            </div>
        `;
  }
}