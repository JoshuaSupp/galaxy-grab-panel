import { BetButtons } from "../BetPanel/BetButtons";
import { InputComponent } from "../BetPanel/InputComponent";
import { OddsSelector } from "../BetPanel/OddSelector";
import { PreFixedButtons } from "../BetPanel/PreFixedButtons";
import { ModeSelector } from "../BetPanel/ModeSelector";
import { WheelSegmentSelector } from "../BetPanel/Wheel/WheelSegmentSelector";
import { WheelRiskSelector } from "../BetPanel/Wheel/WheelRiskSelector";
import { NumberOfBets } from "../BetPanel/NumberOfBets";
import { AutoplayOnWinLoss } from "../BetPanel/AutoplayOnWinLoss";
import { TowerRiskSelector } from "../BetPanel/Tower/TowerRiskSelector";
import { gameIdG } from "../../../index";
import { getGameTypeFromId } from "../../../helpers/helper";
import { MineSelector } from "../BetPanel/Mine/MineSlider";
import { AutoGenerateBlocksToggle } from "../BetPanel/Tower/AutoSelectBlockToggle";
import { AutoSelectMineToggle } from "../BetPanel/Mine/AutoSelectMineToggle";
import { AutoSelectNumberToggle } from "../BetPanel/Keno/AutoSelectNumberToggle";
import { TargetSelector } from "../BetPanel/Limbo/TargetSelector";
import { AutoGenerateMultiplierToggle } from "../BetPanel/Limbo/AutoGenerateMultiplierToggle";
import { AutoGenerateTargetToggle } from "../BetPanel/Dice/AutoGenerateTargetNumberToggle";
import { RouletteSelector } from "../BetPanel/Roulette/RouletteSelector";
import { PlinkoRowsSelector } from "../BetPanel/Plinko/PlinkoRowsSelector";
import { PlinkoNoOfBallsSlider } from "../BetPanel/Plinko/PlinkoNoOfBallsSlider";
import { PlinkoRiskSelector } from "../BetPanel/Plinko/PlinkoRiskSelector";
import { DiceInputSelector } from "../BetPanel/Dice/DiceInputSelector";
import { gamePlayComponent } from "../index";
import {
  updatePanelHeight,
  resetPanelHeight,
} from "../BetPanel/panelHeightManager";
import { BillionaireSelector } from "../BetPanel/Billionaire/BuyandSellbtn";
import { LiveUpdateTable } from "../BetPanel/Billionaire/LiveUpdateTable";
import { storeClass } from "../../../classes/GamePlay";
import { CrashTargetSelector } from "../BetPanel/Crash/CrashTargetSelector";
import { AutoCashoutSlider } from "../BetPanel/Crash/AutoCashout";
import { AutoCashoutBet1 } from "../BetPanel/Crash/AutoCashoutBet1";
import { LiveUpdateTableCrash } from "../BetPanel/Crash/LiveCrashUpdateTable";
import { AutoPlayButton } from "../BetPanel/Crash/AutoPlaybutton";
import { gameSDKV2 } from "../../../websocket";
import { CRASH_GAME_IDS } from "../../../utils/constants";

export class BetPanel {
  buttons: BetButtons;
  input: InputComponent;
  oddSelector: OddsSelector;
  preFixedButtons: PreFixedButtons;
  modeSelector: ModeSelector;
  wheelSegmentSelector: WheelSegmentSelector;
  wheelRiskSelector: WheelRiskSelector;
  numberOfBets: NumberOfBets;
  autoplayOnWinLoss: AutoplayOnWinLoss;
  towerRiskSelector: TowerRiskSelector;
  currentMode: string = "bet";
  gameId: string;
  mineSelector: MineSelector;
  targetSelector: TargetSelector;
  autoGenerateBlocksToggle: AutoGenerateBlocksToggle;
  autoGenerateTilesToggle: AutoSelectMineToggle;
  autoSelectNumberToggle: AutoSelectNumberToggle;
  autogenerateMultiplierToggle: AutoGenerateMultiplierToggle;
  autoGenerateTargetToggle: AutoGenerateTargetToggle;
  rouletteSelector: RouletteSelector;
  plinkoRowsSelector: PlinkoRowsSelector;
  plinkoNoOfBallsSlider: PlinkoNoOfBallsSlider;
  plinkoRiskSelector: PlinkoRiskSelector;
  diceInputSelector: DiceInputSelector;
  billionaireSelector: BillionaireSelector;
  liveUpdateTable: LiveUpdateTable;
  crashTargetSelector: CrashTargetSelector;
  autoCashoutSlider: AutoCashoutSlider;
  autoCashoutBet1: AutoCashoutBet1;
  liveUpdateTableCrash: LiveUpdateTableCrash;
  autoPlayButton: AutoPlayButton;
  private isAutoBetting: boolean = false;

  private startButtonHandler?: (e: Event) => void;
  private cancelButtonHandler?: (e: Event) => void;

  constructor() {
    this.gameId = gameIdG;
    this.modeSelector = new ModeSelector();
    this.preFixedButtons = new PreFixedButtons();
    this.input = new InputComponent();
    this.oddSelector = new OddsSelector();
    this.wheelSegmentSelector = new WheelSegmentSelector();
    this.wheelRiskSelector = new WheelRiskSelector();
    this.numberOfBets = new NumberOfBets();
    this.autoplayOnWinLoss = new AutoplayOnWinLoss();
    this.rouletteSelector = new RouletteSelector();
    this.plinkoRowsSelector = new PlinkoRowsSelector();
    this.plinkoNoOfBallsSlider = new PlinkoNoOfBallsSlider();
    this.plinkoRiskSelector = new PlinkoRiskSelector();
    this.diceInputSelector = new DiceInputSelector();
    this.billionaireSelector = new BillionaireSelector();
    this.liveUpdateTable = new LiveUpdateTable();
    this.crashTargetSelector = new CrashTargetSelector();
    this.autoCashoutSlider = new AutoCashoutSlider();
    this.autoCashoutBet1 = new AutoCashoutBet1();
    this.liveUpdateTableCrash = new LiveUpdateTableCrash();
    this.autoPlayButton = new AutoPlayButton();
    this.buttons = new BetButtons(this.modeSelector, this.autoPlayButton, this.autoCashoutBet1);

    this.autoCashoutBet1.setOnStateChange((isEnabled) => {
      this.autoPlayButton.setAutoCashoutEnabled(isEnabled);
    });
    
    this.autoPlayButton.setAutoCashoutEnabled(this.autoCashoutBet1.isEnabled);

    this.autoGenerateBlocksToggle = new AutoGenerateBlocksToggle({
      checked: true,
    });
    this.autoGenerateTilesToggle = new AutoSelectMineToggle({
      checked: true,
    });
    this.autoSelectNumberToggle = new AutoSelectNumberToggle({
      checked: true,
    });
    this.autogenerateMultiplierToggle = new AutoGenerateMultiplierToggle({
      checked: true,
    });
    this.autoGenerateTargetToggle = new AutoGenerateTargetToggle({
      checked: true,
    });

    // Initialize game-specific components
    this.initializeGameSpecificComponents();

    this.modeSelector.onModeChange = (mode: string) => {
      this.currentMode = mode;
      this.setMode(mode);
    };

    // Set up auto-bet state management
    this.setupAutoBetStateManagement();
  }

  // Helper method to determine game type
  private getGameType(): string {
    return getGameTypeFromId(this.gameId);
  }

  private get currencyCode(): string {
    const config = storeClass.getConfig();
    return config?.currencyCode || "USD";
  }

  // Helper method to check game
  private isTowerGame(): boolean {
    return this.gameId === "55";
  }
  private isMinesGame(): boolean {
    return this.gameId === "32";
  }
  private isKenoGame(): boolean {
    return this.gameId === "58";
  }
  private isLimboGame(): boolean {
    return this.gameId === "56";
  }
  private isDiceGame(): boolean {
    return this.gameId === "57";
  }
  private isWheelGame(): boolean {
    return this.gameId === "34";
  }
  private isRouletteGame(): boolean {
    return this.gameId === "71";
  }
  private isPlinkoGame(): boolean {
    return this.gameId === "30";
  }
  private isCrash(): boolean {
    return CRASH_GAME_IDS.includes(this.gameId);
  }
  private isBillionaireGame(): boolean {
    return this.gameId === "76";
  }

  private savedMineCount: number = 1;
  private savedWheelSegmentPosition: number = 1;
  private savedWheelRiskLevel: number = 1;
  public savedPlinkoRows: number = 1;
  public savedPlinkoNumberOfBalls: number = 1;
  public savedPlinkoRiskLevel: number = 1;
  private savedDiceValues: {
    multiplier: string;
    roll: string;
    winChance: string;
    rollMode: "over" | "under";
  } = {
    multiplier: "2.020",
    roll: "50",
    winChance: "49",
    rollMode: "over",
  };
  private savedRouletteButtonData: Record<
    "RED" | "GREEN" | "BLACK",
    { userCount: number; betAmount: string }
  > = {
    RED: { userCount: 0, betAmount: "0.00" },
    GREEN: { userCount: 0, betAmount: "0.00" },
    BLACK: { userCount: 0, betAmount: "0.00" },
  };
  private savedCrashTarget: number = 3.0;
  private savedAutoCashout: number = 1.01;

  private setupAutoBetStateManagement(): void {
    window.addEventListener("autoBetStateChanged", (event: any) => {
      const { isAutoBetting } = event.detail;
      this.isAutoBetting = isAutoBetting;
      // this.updateAutoBetLayout();
    });
    this.buttons.setOnAutoBetStateChange((isAutoBetting: boolean) => {
      this.isAutoBetting = isAutoBetting;
      // this.updateAutoBetLayout();
    });
    if (this.isCrash()) {
      this.setupCrashAutoBetMonitoring();
    }
  }

  private setupCrashAutoBetMonitoring(): void {
    if (gameSDKV2) {
      gameSDKV2.onRoundStateUpdated().subscribe((roundData: any) => {
        if (this.isAutoBetting) {
          this.updateCrashAutoBetUI(roundData.roundState);
        }
      });
    }
  }

  private updateCrashAutoBetUI(roundState: number): void {
    const autoBetContainer = document.querySelector(".auto-betting-active");
    if (autoBetContainer) {
      autoBetContainer.classList.remove(
        "round-waiting",
        "round-active",
        "round-ended"
      );
      if (roundState == 1) {
        autoBetContainer.classList.add("round-waiting");
      } else if (roundState == 2) {
        autoBetContainer.classList.add("round-active");
      } else {
        autoBetContainer.classList.add("round-ended");
      }
    }
  }

  // private updateAutoBetLayout(): void {
  //   if (this.currentMode === "auto") {
  //     const container = document.querySelector(".bottom-bet-panel2");
  //     if (container) {
  //       container.innerHTML = this.render();
  //       this.attachEventListeners();
  //     }
  //   }
  // }

  private cleanupGameSpecificComponents(): void {
    if (this.rouletteSelector) {
      const buttonTypes: ("RED" | "GREEN" | "BLACK")[] = [
        "RED",
        "GREEN",
        "BLACK",
      ];
      buttonTypes.forEach((type) => {
        const buttonData = this.rouletteSelector.getButtonData(type);
        if (buttonData) {
          this.savedRouletteButtonData[type] = {
            userCount: buttonData.userCount,
            betAmount: buttonData.betAmount,
          };
        }
      });
      this.rouletteSelector.destroy();
      this.rouletteSelector = null;
    }
  }

  private initializeGameSpecificComponents(): void {
    this.cleanupGameSpecificComponents();
    if (this.isTowerGame()) {
      this.towerRiskSelector = new TowerRiskSelector();
      this.towerRiskSelector.setOnRiskLevelChange((riskLevel: number) => {});
    } else if (this.isMinesGame()) {
      this.mineSelector = new MineSelector(this.savedMineCount);
      this.mineSelector.setOnMineCountChange((mineCount: number) => {
        this.savedMineCount = mineCount;
      });
    } else if (this.isDiceGame()) {
      this.diceInputSelector = new DiceInputSelector();
      this.diceInputSelector.setOnValuesChange((values) => {
        this.savedDiceValues = values;
      });
      setTimeout(() => {
        this.diceInputSelector.setValues(this.savedDiceValues);
      }, 100);
    } else if (this.isKenoGame()) {
    } else if (this.isLimboGame()) {
      this.targetSelector = new TargetSelector();
      this.targetSelector.setOnTargetChange((target: number) => {});
    } else if (this.isPlinkoGame()) {
      this.plinkoRowsSelector = new PlinkoRowsSelector();
      this.plinkoRowsSelector.setSliderPosition(this.savedPlinkoRows);
      this.plinkoRowsSelector.setOnRowsChange((rows: number) => {
        this.savedPlinkoRows = this.plinkoRowsSelector.sliderPosition;
      });
      this.plinkoNoOfBallsSlider = new PlinkoNoOfBallsSlider();
      this.plinkoNoOfBallsSlider.setSliderPosition(
        this.savedPlinkoNumberOfBalls
      );
      this.plinkoNoOfBallsSlider.setOnNoOfBallsChange((noOfBalls: number) => {
        this.savedPlinkoNumberOfBalls = noOfBalls;
      });
      this.plinkoRiskSelector.setSelectedRiskLevelByNumber(
        this.savedPlinkoRiskLevel
      );
      this.plinkoRiskSelector.setOnRiskLevelChange((riskLevel: number) => {
        this.savedPlinkoRiskLevel = riskLevel;
      });
    } else if (this.isWheelGame()) {
      this.wheelSegmentSelector = new WheelSegmentSelector();
      this.wheelSegmentSelector.setSliderPosition(
        this.savedWheelSegmentPosition
      );
      this.wheelRiskSelector = new WheelRiskSelector();
      this.wheelRiskSelector.setSelectedRiskLevelByNumber(
        this.savedWheelRiskLevel
      );
    } else if (this.isRouletteGame()) {
      this.rouletteSelector = new RouletteSelector();
      setTimeout(() => {
        const buttonTypes: ("RED" | "GREEN" | "BLACK")[] = [
          "RED",
          "GREEN",
          "BLACK",
        ];
        buttonTypes.forEach((type) => {
          const savedData = this.savedRouletteButtonData[type];
          if (savedData.userCount > 0 || parseFloat(savedData.betAmount) > 0) {
            this.rouletteSelector.updateButtonData(type, {
              userCount: savedData.userCount,
              betAmount: savedData.betAmount,
            });
          }
        });
      }, 100);
    } else if (this.isBillionaireGame()) {
      this.billionaireSelector = new BillionaireSelector();
      this.liveUpdateTable = new LiveUpdateTable();
    } else if (this.isCrash()) {
      this.crashTargetSelector.setOnTargetChange((target: number) => {
        this.savedCrashTarget = target;
      });

      if (this.savedAutoCashout) {
        this.autoCashoutSlider.setCashoutValue(this.savedAutoCashout);
      }
      if (this.savedCrashTarget) {
        this.crashTargetSelector.setTarget(this.savedCrashTarget);
      }
    }
  }

  setMode(mode: string) {
    if (this.mineSelector) {
      this.savedMineCount = this.mineSelector.getMineCount();
    }
    if (this.wheelSegmentSelector) {
      this.savedWheelSegmentPosition = this.wheelSegmentSelector.sliderPosition;
    }
    if (this.wheelRiskSelector) {
      this.savedWheelRiskLevel = this.wheelRiskSelector.getCurrentRiskLevel();
    }
    if (this.plinkoRowsSelector) {
      this.savedPlinkoRows = this.plinkoRowsSelector.sliderPosition;
    }
    if (this.plinkoNoOfBallsSlider) {
      this.savedPlinkoNumberOfBalls = this.plinkoNoOfBallsSlider.getNoOfBalls();
    }
    if (this.plinkoRiskSelector) {
      this.savedPlinkoRiskLevel = this.plinkoRiskSelector.getCurrentRiskLevel();
    }
    if (this.diceInputSelector) {
      this.savedDiceValues = this.diceInputSelector.getValues();
    }
    if (this.crashTargetSelector) {
      this.savedCrashTarget = this.crashTargetSelector.getTarget();
    }
    if (this.autoCashoutSlider) {
      this.savedAutoCashout = this.autoCashoutSlider.getCashoutValue();
    }
    // if (this.billionaireSelector) {
    //   this.savedBillionaireAmount = this.billionaireSelector.getBillionaireAmount();
    // }
    this.currentMode = mode;
    if (mode === "auto") {
      this.autoGenerateBlocksToggle?.setChecked(true);
      this.autoGenerateTilesToggle?.setChecked(true);
      this.autoSelectNumberToggle?.setChecked(true);
      this.autogenerateMultiplierToggle?.setChecked(true);
      this.autoGenerateTargetToggle?.setChecked(true);
      this.buttons.setAutoGenerateBlocks(true);
      this.buttons.setAutoGenerateTiles(true);
      this.buttons.setAutoSelectNumber(true);
      this.buttons.setAutoGenerateMultiplier(true);
      this.buttons.setAutoGenerateTarget(true);

      // Set up auto-bet state management for crash games
      if (this.isCrash()) {
        this.setupCrashAutoBetStateManagement();
      }
    } else {
      resetPanelHeight();
    }

    this.sendModeChangeMessageToIframe(mode);
    this.updateLayout();
    this.handleDrawerAnimation(mode);
    if (mode === "auto") {
      setTimeout(() => {
        updatePanelHeight();
      }, 100);
    }
  }

  private setupCrashAutoBetStateManagement(): void {
    if (this.crashTargetSelector) {
      this.crashTargetSelector.setOnTargetChange((target: number) => {
        this.savedCrashTarget = target;
      });
    }
  }

  handleDrawerAnimation(mode: string) {
    const panelWrapper = document.getElementById("panelBody");
    const isMobile = window.innerWidth < 768;

    if (panelWrapper && isMobile) {
      if (mode === "auto") {
        // Add drawer expansion class for auto mode
        panelWrapper.classList.add("auto-mode-expanded");
        // Add responsive class for better mobile handling
        panelWrapper.classList.add("mobile-responsive");
        // Smooth transition for drawer animation
        panelWrapper.style.transition = "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)";
      } else {
        // Remove drawer expansion class for bet mode
        panelWrapper.classList.remove("auto-mode-expanded");
        panelWrapper.classList.add("mobile-responsive");
        // Maintain smooth transition
        panelWrapper.style.transition = "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)";
      }
    }

    // Handle resize listener for dynamic responsiveness
    this.addResizeListener();
  }

  addResizeListener() {
    const resizeHandler = () => {
      const panelWrapper = document.getElementById("panelBody");
      const isMobile = window.innerWidth < 768;

      if (panelWrapper) {
        if (isMobile) {
          panelWrapper.classList.add("mobile-responsive");
        } else {
          panelWrapper.classList.remove(
            "mobile-responsive",
            "auto-mode-expanded"
          );
        }
      }
    };
    // Remove existing listener to prevent duplicates
    window.removeEventListener("resize", resizeHandler);
    // Add new listener
    window.addEventListener("resize", resizeHandler);
  }

  updateLayout() {
    const panelWrapper = document.getElementById("bottom-bet-panel");
    if (panelWrapper) {
      panelWrapper.innerHTML = this.render();
      requestAnimationFrame(() => {
        setTimeout(() => {
          this.initializeGameSpecificComponents();
          this.attachEventListeners();
          this.input.updateInputValue();
          if (this.isCrash() && this.liveUpdateTableCrash) {
            this.liveUpdateTableCrash.initialize();
          }
          try {
            const event = new CustomEvent('bet-panels-content-updated', {
              detail: { panelId: 'bottom-bet-panel' }
            });
            window.dispatchEvent(event);
          } catch (e) {
          }
        }, 50);
      });
    } else {
      console.log("[BetPanel] ERROR: bottom-bet-panel element not found!");
    }
  }

  attachEventListeners() {
    this.modeSelector.addEventListeners();
    this.input.attachEventListeners();
    if (this.currentMode === "bet") {
      this.preFixedButtons.addEventListeners();
      this.buttons.attachEventListeners();
      const betModeListeners: Record<string, () => void> = {
        tower: () => this.towerRiskSelector?.addEventListeners(),
        mine: () => this.mineSelector?.addEventListeners(),
        keno: () => this.mineSelector?.addEventListeners(),
        limbo: () => this.targetSelector?.addEventListeners(),
        wheel: () => {
          this.wheelSegmentSelector?.addEventListeners();
          this.wheelRiskSelector?.addEventListeners();
        },
        crash: () => {
          this.crashTargetSelector?.addEventListeners();
          this.autoCashoutSlider?.addEventListeners();
          this.autoCashoutBet1?.addEventListeners();
          this.liveUpdateTableCrash?.addEventListeners();
        },
        roulette: () => {
          this.rouletteSelector?.addEventListeners();
        },
        plinko: () => {
          this.plinkoRowsSelector?.addEventListeners();
          this.plinkoNoOfBallsSlider?.addEventListeners();
          this.plinkoRiskSelector?.addEventListeners();
        },
        dice: () => {
          this.diceInputSelector?.addEventListeners();
        },
        billionaire: () => {
          this.billionaireSelector?.addEventListeners();
          this.liveUpdateTable?.addEventListeners();
        },
      };
      const gameType = this.getGameType();
      const gameId = this.gameId;
      (betModeListeners[gameType] || betModeListeners[gameId])();
    } else {
      this.preFixedButtons.addEventListeners();
      this.buttons.attachEventListeners();
      const autoModeListeners: Record<string, () => void> = {
        tower: () => this.towerRiskSelector?.addEventListeners(),
        mine: () => this.mineSelector?.addEventListeners(),
        keno: () => this.mineSelector?.addEventListeners(),
        limbo: () => this.targetSelector?.addEventListeners(),
        wheel: () => {
          this.wheelSegmentSelector?.addEventListeners();
          this.wheelRiskSelector?.addEventListeners();
        },
        crash: () => {
          this.crashTargetSelector?.addEventListeners();
          this.autoCashoutSlider?.addEventListeners();
          this.autoCashoutBet1?.addEventListeners();
          this.liveUpdateTableCrash?.addEventListeners();
        },
        roulette: () => {
          this.rouletteSelector?.addEventListeners();
        },
        plinko: () => {
          this.plinkoRowsSelector?.addEventListeners();
          this.plinkoNoOfBallsSlider?.addEventListeners();
          this.plinkoRiskSelector?.addEventListeners();
        },
        dice: () => {
          this.diceInputSelector?.addEventListeners();
        },
        billionaire: () => {
          this.billionaireSelector?.addEventListeners();
          this.liveUpdateTable?.addEventListeners();
        },
      };
      const gameType = this.getGameType();
      (autoModeListeners[gameType] || autoModeListeners.crash)();
      this.numberOfBets.addEventListeners();
      this.autoplayOnWinLoss.addEventListeners();
      this.autoGenerateBlocksToggle.attachEventListeners();
      setTimeout(() => {
        this.autoGenerateBlocksToggle.setOnChange((checked: boolean) => {
          this.buttons.setAutoGenerateBlocks(checked);
        });
      }, 100);
      this.autoGenerateTilesToggle.attachEventListeners();
      setTimeout(() => {
        this.autoGenerateTilesToggle.setOnChange((checked: boolean) => {
          this.buttons.setAutoGenerateTiles(checked);
        });
      }, 100);
      this.autoSelectNumberToggle.attachEventListeners();
      setTimeout(() => {
        this.autoSelectNumberToggle.setOnChange((checked: boolean) => {
          this.buttons.setAutoSelectNumber(checked);
        });
      }, 100);
      this.autogenerateMultiplierToggle.attachEventListeners();
      setTimeout(() => {
        this.autogenerateMultiplierToggle.setOnChange((checked: boolean) => {
          this.buttons.setAutoGenerateMultiplier(checked);
        });
      }, 100);
      if (this.isDiceGame()) {
        this.autoGenerateTargetToggle.attachEventListeners();
        setTimeout(() => {
          this.autoGenerateTargetToggle.setOnChange((checked: boolean) => {
            this.buttons.setAutoGenerateTarget(checked);
          });
        }, 100);
      }

      this.attachAutoModeListeners();
    }
  }

  render() {
    const modeSelectorContent = this.modeSelector.render();
    if (this.currentMode === "auto") {
      // return this.renderAutoMode(modeSelectorContent);
      const betHTML = this.renderBetMode(modeSelectorContent);
      return betHTML;
    } else {
      const betHTML = this.renderBetMode(modeSelectorContent);
      return betHTML;
    }
  }

  renderBetMode(modeSelectorContent: string) {
    const inputContent = this.input.render();
    const preFixedButtonsContent = this.preFixedButtons.render();
    const buttonsContent = this.buttons.render();
    // Game-specific content
    const wheelSegmentSelector = this.wheelSegmentSelector.render();
    const wheelRiskSelectorContent = this.wheelRiskSelector
      ? this.wheelRiskSelector.render()
      : "";
    const towerRiskSelectorContent = this.towerRiskSelector
      ? this.towerRiskSelector.render()
      : "";
    const mineSelectorContent = this.mineSelector
      ? this.mineSelector.render()
      : "";
    const targetSelectorContent = this.targetSelector
      ? this.targetSelector.render()
      : "";
    const plinkoRowsSelectorContent = this.plinkoRowsSelector
      ? this.plinkoRowsSelector.render()
      : "";
    const plinkoNoOfBallsSliderContent = this.plinkoNoOfBallsSlider
      ? this.plinkoNoOfBallsSlider.render()
      : "";
    const plinkoRiskSelectorContent = this.plinkoRiskSelector
      ? this.plinkoRiskSelector.render()
      : "";
    const diceInputSelectorContent = this.diceInputSelector
      ? this.diceInputSelector.render()
      : "";
    const rouletteSelectorContent = this.rouletteSelector
      ? this.rouletteSelector.render()
      : "";
    const billionaireSelectorContent = this.billionaireSelector
      ? this.billionaireSelector.render()
      : "";
    const liveUpdateTableContent = this.liveUpdateTable
      ? this.liveUpdateTable.render()
      : "";
    const crashTargetSelectorContent = this.crashTargetSelector
      ? this.crashTargetSelector.render()
      : "";
    const autoCashoutSliderContent = this.autoCashoutSlider
      ? this.autoCashoutSlider.render()
      : "";
    const liveUpdateTableCrashContent = this.liveUpdateTableCrash
      ? this.liveUpdateTableCrash.render()
      : "";
    const autoCashoutBet1Content = this.autoCashoutBet1
      ? this.autoCashoutBet1.render()
      : "";

    const renderers: Record<string, () => string> = {
      crash: () => `
                    <div class="mode-selector">
                          ${modeSelectorContent}
                    </div>
                      <div class="bet-module-aviator">
                      <div class="bet-module-wrapper">
                            <div class="bet-left-wrapper">
                              <div class="bet-selector-wrapper">
                                  ${inputContent}
                              </div>
                              <div class="prefixed-buttons-wrapper">
                                  ${preFixedButtonsContent}
                              </div>
                            </div>
                            <div id="bet1-buttons-wrapper" class="bet-module-4">
                              ${buttonsContent}
                            </div>
                      </div>
                          <div class="bet-cashout-auto-wrapper">
                          ${
                            this.currentMode === "auto"
                              ? `<div class="bet-module-auto-play">
                                ${this.autoPlayButton.render()}
                                </div>
                                <div class="auto-cashout-bet1-wrapper">
                                ${autoCashoutBet1Content}
                                </div>`
                              : ""
                          }
                          </div>
                        </div>        
                        <div id="contentBlock" class="hide"></div>
            `,
    };
    const gameType = this.getGameType();
    const renderer = renderers[gameType] || renderers[this.gameId];
    return renderer();
  }

  renderAutoMode(modeSelectorContent: string) {
    const inputContent = this.input.render();
    const preFixedButtonsContent = this.preFixedButtons.render();
    const buttonsContent = this.buttons.render();
    const numberOfBetsContent = this.numberOfBets.render();
    const autoplayOnWinLossContent = this.autoplayOnWinLoss.render();
    const stopAutoplayContent = this.renderStopAutoplaySection();
    const wheelSegmentSelector = this.wheelSegmentSelector
      ? this.wheelSegmentSelector.render()
      : "";
    const plinkoRowsSelectorContent = this.plinkoRowsSelector
      ? this.plinkoRowsSelector.render()
      : "";
    const plinkoNoOfBallsSliderContent = this.plinkoNoOfBallsSlider
      ? this.plinkoNoOfBallsSlider.render()
      : "";
    const plinkoRiskSelectorContent = this.plinkoRiskSelector
      ? this.plinkoRiskSelector.render()
      : "";
    const targetSelectorContent = this.targetSelector
      ? this.targetSelector.render()
      : "";
    const mineSelectorContent = this.mineSelector
      ? this.mineSelector.render()
      : "";
    const rowSelectorContent = this.wheelSegmentSelector
      ? this.wheelSegmentSelector.render()
      : "";
    const wheelRiskSelectorContent = this.wheelRiskSelector
      ? this.wheelRiskSelector.render()
      : "";
    const diceInputSelectorContent = this.diceInputSelector
      ? this.diceInputSelector.render()
      : "";
    const rouletteSelectorContent = this.rouletteSelector
      ? this.rouletteSelector.render()
      : "";
    const crashTargetSelectorContent = this.crashTargetSelector
      ? this.crashTargetSelector.render()
      : "";
    const autoCashoutBet1Content = this.autoCashoutBet1
      ? this.autoCashoutBet1.render()
      : "";

    if (this.isTowerGame()) {
      const towerRiskSelectorContent = this.towerRiskSelector.render();
      return `
                <div id="auto-mode-wrapper">
                    <div class="bet-wrapper">
                        <div class="bet-module-1">
                            ${modeSelectorContent}
                            <div class="bet-selector-wrapper">
                                ${inputContent}
                                ${preFixedButtonsContent}
                            </div>
                        </div>
                        <div class="bet-module-2">
                            ${towerRiskSelectorContent}
                        </div>
                        <div class="bet-module-3">
                            ${autoplayOnWinLossContent}
                        </div>
                         <div class="bet-module-2">
                            ${this.autoGenerateBlocksToggle.render()}
                        </div>
                        <div class="bet-module-4">
                            ${this.numberOfBets.render()}
                        </div>
                        <div class="bet-module-5">
                            ${stopAutoplayContent}
                        </div>
                        <div id="contentBlock" class="hide"></div>
                    </div>
                </div>
                ${this.renderAutoButtons()}
            `;
    } else if (this.isMinesGame()) {
      return `
                <div id="auto-mode-wrapper">
                    <div class="bet-wrapper">
                        <div class="bet-module-1">
                            ${modeSelectorContent}
                            <div class="bet-selector-wrapper">
                                ${inputContent} 
                                ${preFixedButtonsContent}
                            </div>
                        </div>
                        <div class="bet-module-2">
                            ${mineSelectorContent}
                        </div>
                        <div class="bet-module-3">
                            ${autoplayOnWinLossContent}
                        </div>
                          <div class="bet-module-2">
                            ${this.autoGenerateTilesToggle.render()}
                        </div>
                        <div class="bet-module-4">
                            ${this.numberOfBets.render()}
                        </div>
                        <div class="bet-module-5">
                            ${stopAutoplayContent}
                        </div>
                        <div id="contentBlock" class="hide"></div>
                    </div>
                </div>
                ${this.renderAutoButtons()}
            `;
    } else if (this.isKenoGame()) {
      return `
                <div id="auto-mode-wrapper">
                    <div class="bet-wrapper">
                        <div class="bet-module-1">
                            ${modeSelectorContent}
                            <div class="bet-selector-wrapper">
                                ${inputContent} 
                                ${preFixedButtonsContent}
                            </div>
                        </div>
                        <div class="bet-module-3">
                            ${autoplayOnWinLossContent}
                        </div>
                         <div class="bet-module-2">
                            ${this.autoSelectNumberToggle.render()}
                        </div>
                        <div class="bet-module-4">
                            ${this.numberOfBets.render()}
                        </div>
                        <div class="bet-module-5">
                            ${stopAutoplayContent}
                        </div>
                        <div id="contentBlock" class="hide"></div>
                    </div>
                </div>
                ${this.renderAutoButtons()}
            `;
    } else if (this.isLimboGame()) {
      return `
                <div id="auto-mode-wrapper">
                    <div class="bet-wrapper">
                        <div class="bet-module-1">
                            ${modeSelectorContent}
                            <div class="bet-selector-wrapper">
                                ${inputContent} 
                                ${preFixedButtonsContent}
                            <div class="target-bet-module-6" >
                                ${targetSelectorContent}
                            </div>
                            </div>
                        </div>
                        <div class="bet-module-3">
                            ${autoplayOnWinLossContent}
                        </div>
                         <div class="bet-module-2">
                            ${this.autogenerateMultiplierToggle.render()}
                        </div>
                        <div class="bet-module-4">
                            ${this.numberOfBets.render()}
                        </div>
                        <div class="bet-module-5">
                            ${stopAutoplayContent}
                        </div>
                        <div id="contentBlock" class="hide"></div>
                    </div>
                </div>
                ${this.renderAutoButtons()}
            `;
    } else if (this.isDiceGame()) {
      return `
                <div id="auto-mode-wrapper">
                    <div class="bet-wrapper">
                        <div class="bet-module-1">
                            ${modeSelectorContent}
                            <div class="bet-selector-wrapper">
                                ${inputContent} 
                                ${preFixedButtonsContent}
                            </div>
                        </div>
                        <div class="bet-module-3">
                            ${autoplayOnWinLossContent}
                        </div>                     
                         <div class="bet-module-3">
                            ${this.autoGenerateTargetToggle.render()}
                        </div>   
                        <div class="bet-module-4">
                            ${this.numberOfBets.render()}
                        </div>
                        <div class="bet-module-5">
                            ${stopAutoplayContent}
                        </div>
                        <div id="contentBlock" class="hide"></div>
                    </div>
                </div>
                ${this.renderAutoButtons()}
            `;
    } else if (this.isWheelGame()) {
      return `
                <div id="auto-mode-wrapper">
                    <div class="bet-wrapper">
                        <div class="bet-module-1">
                            ${modeSelectorContent}
                            <div class="bet-selector-wrapper">
                                ${inputContent} 
                                ${preFixedButtonsContent}
                            </div>
                        </div>
                        <div class="bet-module-6">
                            ${wheelSegmentSelector}
                        </div>
                        <div class="bet-module-3">
                            ${wheelRiskSelectorContent}
                        </div>
                        <div class="bet-module-4">
                            ${this.numberOfBets.render()}
                        </div>
                        <div id="contentBlock" class="hide"></div>
                    </div>
                </div>
                ${this.renderAutoButtons()}
            `;
    } else if (this.isRouletteGame()) {
      return `
                <div id="auto-mode-wrapper">
                    <div class="bet-wrapper">
                        <div class="bet-module-1">
                            ${modeSelectorContent}
                            <div class="bet-selector-wrapper">
                                ${inputContent} 
                                ${preFixedButtonsContent}
                            </div>
                             <div class="bet-module-4">
                                ${rouletteSelectorContent}
                            </div>
                        </div>
                        <div class="bet-module-4">
                            ${this.numberOfBets.render()}
                        </div>
                        <div id="contentBlock" class="hide"></div>
                    </div>
                </div>
                ${this.renderAutoButtons()}
            `;
    }
    // else if (this.isPlinkoGame()) {
    //   return `
    //             <div id="auto-mode-wrapper">
    //                 <div class="bet-wrapper">
    //                     <div class="bet-module-1">
    //                         ${modeSelectorContent}
    //                         <div class="bet-selector-wrapper">
    //                             ${inputContent}
    //                             ${preFixedButtonsContent}
    //                         </div>
    //                     </div>
    //                     <div class="bet-module-2">
    //                         ${plinkoRowsSelectorContent}
    //                     </div>
    //                      <div class="bet-module-3">
    //                         ${plinkoNoOfBallsSliderContent}
    //                     </div>
    //                     <div class="bet-module-4">
    //                         ${this.numberOfBets.render()}
    //                     </div>
    //                     <div id="contentBlock" class="hide"></div>
    //                 </div>
    //             </div>
    //             ${this.renderAutoButtons()}
    //         `;
    // }
    else if (this.isCrash()) {
      return `
                    <div class="mode-selector">
                          ${modeSelectorContent}
                    </div>
                      <div class="bet-module-aviator">
                            <div class="bet-selector-wrapper">
                                ${inputContent}
                            </div>
                            <div class="prefixed-buttons-wrapper">
                                ${preFixedButtonsContent}
                           </div>
                          <div id="bet1-buttons-wrapper" class="bet-module-4">
                            ${buttonsContent}
                          </div>
                        <div>${autoCashoutBet1Content}</div>
                        </div> 
                        <div id="contentBlock" class="hide"></div>
            `;
    }
  }

  renderStopAutoplaySection() {
    return `
            <div class="stop-autoplay-on-win-section">
                <text class="stop-autoplay-section-container-text">Stop On Win</text>
                <div class="stop-autoplay-section-container-h">
                    <div class="stop-autoplay-percentage-dropdown-states">
                        <div class="stop-autoplay-percentage-dropdown">
                            <div class="stop-autoplay-percentage-dropdown-text">
                                <div class="stop-autoplay-percentage-dropdown-state">
                                    <div class="stop-autoplay-percentage-dropdown-content">
                                        <div class="stop-autoplay-percentage-container">
                                            <input type="tel" 
                                                   class="stop-autoplay-percentage-text" 
                                                   placeholder="0"
                                                   inputmode="decimal"
                                                   pattern="[0-9]*\.?[0-9]*"
                                                   onkeypress="return /[0-9.]/.test(event.key) && !(event.key === '.' && event.target.value.includes('.')) && !['(', ')', '/', '*', ',', '+', '-', '=', '#', '@', '!', '$', '%', '^', '&'].includes(event.key)"
                                                   oninput="let val = this.value.replace(/[^0-9.]/g, ''); let parts = val.split('.'); if (parts.length > 2) { val = parts[0] + '.' + parts.slice(1).join(''); } this.value = val;"
                                                   onpaste="return false"
                                            <div class="stop-autoplay-percentage-icon">
                                                <text class="stop-autoplay-percentage-icon-text">$</text>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                  <div class="stop-autoplay-on-loss-section">
                <text class="stop-autoplay-section-container-text">Stop On Loss</text>
                <div class="stop-autoplay-section-container-h">
                    <div class="stop-autoplay-percentage-dropdown-states">
                        <div class="stop-autoplay-percentage-dropdown">
                            <div class="stop-autoplay-percentage-dropdown-text">
                                <div class="stop-autoplay-percentage-dropdown-state">
                                    <div class="stop-autoplay-percentage-dropdown-content">
                                        <div class="stop-autoplay-percentage-container">
                                            <input type="tel" 
                                                   class="stop-autoplay-percentage-text" 
                                                   placeholder="0"
                                                   inputmode="decimal"
                                                   pattern="[0-9]*\.?[0-9]*"
                                                   onkeypress="return /[0-9.]/.test(event.key) && !(event.key === '.' && event.target.value.includes('.')) && !['(', ')', '/', '*', ',', '+', '-', '=', '#', '@', '!', '$', '%', '^', '&'].includes(event.key)"
                                                   oninput="let val = this.value.replace(/[^0-9.]/g, ''); let parts = val.split('.'); if (parts.length > 2) { val = parts[0] + '.' + parts.slice(1).join(''); } this.value = val;"
                                                   onpaste="return false"
                                            <div class="stop-autoplay-percentage-icon">
                                                <text class="stop-autoplay-percentage-icon-text">$</text>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            </div>
          
        `;
  }

  renderAutoButtons() {
    return `
            <div class="autoplay-button-panel autoplay-button-panel-1">
                <div class="autoplay-button-panel-container">
                    <div class="autoplay-button-panel-container-child">
                        <div class="cancel-button-state">
                            <div class="cancel-button">
                                <div class="cancel-button-text-container">
                                    <span class="cancel-text">BACK</span>
                                </div>
                            </div>
                        </div>
                        <div class="start-button-state">
                            <div class="start-button">
                                <span class="bet-text">START</span>
                                <span class="bet-amount">20 ${this.currencyCode || "USD"}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
  }

  attachAutoModeListeners() {
    const cancelButton = document.querySelector(
      ".cancel-button"
    ) as HTMLElement | null;
    const startButton = document.querySelector(
      ".start-button"
    ) as HTMLElement | null;
    if (cancelButton && this.cancelButtonHandler) {
      cancelButton.removeEventListener("click", this.cancelButtonHandler);
    }
    if (startButton && this.startButtonHandler) {
      startButton.removeEventListener("click", this.startButtonHandler);
    }
    this.cancelButtonHandler = () => {
      this.modeSelector.setMode("bet");
      this.updateLayout();
    };
    this.startButtonHandler = (event: Event) => {
      event.stopPropagation();
      event.preventDefault();
    };
    cancelButton?.addEventListener("click", this.cancelButtonHandler);
    startButton?.addEventListener("click", this.startButtonHandler);
  
    if (this.isCrash()) {
      this.autoPlayButton.addEventListeners();
      this.autoCashoutBet1.setOnCashoutChange((cashoutValue: number | null) => {
        const isAutoCashoutEnabled = cashoutValue !== null;
        this.autoPlayButton.setEnabled(false);
        setTimeout(() => {
          const autoPlayButtonElement = document.querySelector(".auto-play-button") as HTMLButtonElement;
          if (autoPlayButtonElement) {
            autoPlayButtonElement.disabled = !isAutoCashoutEnabled;
            autoPlayButtonElement.style.opacity = isAutoCashoutEnabled ? "1" : "0.5";
            autoPlayButtonElement.style.cursor = isAutoCashoutEnabled ? "pointer" : "not-allowed";
          }
        }, 0);
      });
      
      
      setTimeout(() => {
        const currentCashoutValue = this.autoCashoutBet1.getCashoutValue();
        const isAutoCashoutEnabled = currentCashoutValue !== null;
        const autoPlayButtonElement = document.querySelector(".auto-play-button") as HTMLButtonElement;
        if (autoPlayButtonElement) {
          autoPlayButtonElement.disabled = !isAutoCashoutEnabled;
          autoPlayButtonElement.style.opacity = isAutoCashoutEnabled ? "1" : "0.5";
          autoPlayButtonElement.style.cursor = isAutoCashoutEnabled ? "pointer" : "not-allowed";
        }
      }, 0);
      
      window.addEventListener('enableOtherButtons', (event: any) => {
        if (event.detail && event.detail.betIndex == 1) {
          const shouldEnable = event.detail.enable == true;
          this.autoPlayButton.setEnabled(shouldEnable);
          if (shouldEnable) {
            this.autoCashoutBet1.setEnabled(true);
          } else {
            this.autoCashoutBet1.setEnabled(false);
          }
        }
      });
   
    }
  }

  private sendModeChangeMessageToIframe(mode: string): void {
    try {
      // Get the current game adapter through gamePlayComponent
      const currentAdapter =
        gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && "sendToIframe" in currentAdapter) {
        const isAutoMode = mode === "auto";
        const messageData = {
          mode: mode,
          isAutoMode: isAutoMode,
          enableBlockInteraction: !isAutoMode,
        };
        (currentAdapter as any).sendToIframe("MODE_CHANGED", messageData);
      } else {
        console.warn(
          "[BetPanel] No current game adapter available or sendToIframe method not found"
        );
      }
    } catch (error) {
      console.error(
        "[BetPanel] Error sending mode change message to iframe:",
        error
      );
    }
  }
}
