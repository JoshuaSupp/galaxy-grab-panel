import { AmountPreset } from "../../../mocks/tradeblazer-sdk";
import { storeClass } from "../../../classes/GamePlay";
import { IBetStateStatus } from "../../../types";
import {
  updateBetByValue2,
  halfCurrentBet,
  doubleCurrentBet,
  getCurrentBetAmount2,
} from "../../../helpers/helper";
import { gameIdG } from "../../../index";
import { SoundService } from "../../../services/soundService";

export class PreFixedButtons2 {
  presetValues: AmountPreset[] = [];
  lastSelected: string = "";
  eventListenersAdded: boolean = false;
  private gameSettings: any = {};
  private containerClickHandler?: (e: Event) => void;
  private gameId: string;
  private isInitialized: boolean = false;
  private isInitialLoad: boolean = true;
  
  constructor() {
    this.gameId = gameIdG;
    document.addEventListener("presetUpdate", (e: any) => {
      const presets = e.detail.presets;
      if (presets && presets.length > 0) {
        this.updatePresets(presets);
      }
    });
    const config = storeClass.getConfig();
    if (config && config.availablePresets && config.availablePresets.length > 0) {
      this.updatePresets(config.availablePresets);
    }

    storeClass.onBetStatusChange((value) => {
      if (value.status) {
        switch (value.status) {
          case IBetStateStatus.PLAYING:
            break;
          case IBetStateStatus.INSUFFICIENT_FUNDS:
            // storeClass.setButtonStatus('disabled');
            break;

          case IBetStateStatus.LESS_THAN_MIN_AMOUNT:
            break;

          default:
            // storeClass.setButtonStatus('enabled');
            // insufficientFunds = false;
            break;
        }
      }
    });

    storeClass.onConfigChange((config: any) => {
      this.gameSettings = {
        minBet: config.minBetAmount,
        maxBet: config.maxBetAmount,
      };
      this.updateButtonLabels();
      this.updateButtonStates(); 
    });
    storeClass.onSharedBetAmount2((amount: number) => {
      this.updateButtonStates();
    });
    storeClass.onLocalBets((bets: any[]) => {
      this.updateButtonStates();
    });
  }

  private updateButtonLabels() {
    // Update Min and Max button labels with simple text only
    const minBtn = document.querySelector('[data-action="min"]');
    const maxBtn = document.querySelector('[data-action="max"]');

    if (minBtn) {
      minBtn.textContent = "Min";
    }
    if (maxBtn) {
      maxBtn.textContent = "Max";
    }
  }

  private updatePresets(presets: any[]) {    
    if (!presets || presets.length === 0) {
      const prefixWrapper = document.getElementById("prefixWrapper");
      if (prefixWrapper) {
        prefixWrapper.classList.add("disabled");
      }
      return;
    }

    const prefixWrapper = document.getElementById("prefixWrapper");
    if (prefixWrapper) {
      prefixWrapper.classList.remove("disabled");
    }
    this.presetValues = presets.map((preset: any) => ({
      amount: preset.amount,
      title: String(preset.amount), 
      isEnable: !preset.disabled,
    }));

    this.isInitialized = true;    
    if (this.isInitialLoad) {
      this.isInitialLoad = false;
      const betModeButton = document.getElementById("modeBet");
      const bet2ModeButton = document.getElementById("modeBet-panel2");
      const isBetModeActive = betModeButton?.classList.contains("active") || 
                             bet2ModeButton?.classList.contains("active");      
      if (isBetModeActive) {
        this.triggerParentRerender();
      }
    }
    const presetOptionsSlide = document.querySelector(".preset-options-slide-2");
    if (presetOptionsSlide) {
      presetOptionsSlide.innerHTML = this.renderPresetOptions();
    }
    this.updateExistingButtons();
  }

  handleButtonClick(value: number | string) {
    const buttons = document.querySelectorAll(".fixed-value");
    buttons.forEach((button: HTMLElement) => {
      if (button.getAttribute("data-value") !== value) {
        button.classList.remove("fixed-selected");
      }
    });
    const bets = storeClass.getLocalBets();
    updateBetByValue2(String(value), bets);

    // gameSDKOLD.setBetAmountByPreset(String(value));
  }

  handelInsuranceClick() {
    const config = storeClass.getConfig();
    // activateInsurance();
  }

  insuranceChange(status: boolean) {
    const insurance = document.getElementById(
      "insuranceImg"
    ) as HTMLImageElement;
    if (insurance) {
      if (status) {
        insurance.src = "./assets/icons/insurance-active.svg";
      } else {
        insurance.src = "./assets/icons/insurance.svg";
      }
    }
  }

  private shouldDisableDoubleButton(): boolean {
    const config = storeClass.getConfig();
    const currentBetAmount = getCurrentBetAmount2();
    const maxBet = config.maxBetAmount || this.gameSettings.maxBet;
    if (!currentBetAmount || !maxBet) {
      return false;
    }
    return currentBetAmount >= maxBet;
  }

  private shouldDisableMaxButton(): boolean {
    const config = storeClass.getConfig();
    const currentBetAmount = getCurrentBetAmount2();
    const maxBet = config.maxBetAmount || this.gameSettings.maxBet;
    if (!currentBetAmount || !maxBet) {
      return false;
    }
    return currentBetAmount >= maxBet;
  }

  private shouldDisableHalfButton(): boolean {
    const config = storeClass.getConfig();
    const currentBetAmount = getCurrentBetAmount2();
    const minBet = config.minBetAmount || this.gameSettings.minBet;
    if (!currentBetAmount || !minBet) {
      return false;
    }
    return currentBetAmount <= minBet;
  }

   private shouldDisableMinButton(): boolean {
    const config = storeClass.getConfig();
    const currentBetAmount = getCurrentBetAmount2();
    const minBet = config.minBetAmount || this.gameSettings.minBet;
    if (!currentBetAmount || !minBet) {
      return false;
    }
    return currentBetAmount <= minBet;
  }

  private updateButtonStates() {
    const doubleButton = document.querySelector('[data-action="double"]');
    if (doubleButton) {
      if (this.shouldDisableDoubleButton()) {
        doubleButton.classList.add('disabled');
      } else {
        doubleButton.classList.remove('disabled');
      }
    }

    const maxButton = document.querySelector('[data-action="max"]');
    if (maxButton) {
      if (this.shouldDisableMaxButton()) {
        maxButton.classList.add('disabled');
      } else {
        maxButton.classList.remove('disabled');
      }
    }

    const halfButton = document.querySelector('[data-action="half"]');
    if (halfButton) {
      if (this.shouldDisableHalfButton()) {
        halfButton.classList.add('disabled');
      } else {
        halfButton.classList.remove('disabled');
      }
    }

    const minButton = document.querySelector('[data-action="min"]');
    if (minButton) {
      if (this.shouldDisableMinButton()) {
        minButton.classList.add('disabled');
      } else {
        minButton.classList.remove('disabled');
      }
    }
  }

  handlePrefixAction(action: string | null) {
    if (!action) return;

    const bets = storeClass.getLocalBets();
    const config = storeClass.getConfig();

    switch (action) {
      case "min":
        // Use minBetAmount from config instead of SDK method
        updateBetByValue2(config.minBetAmount, bets);
        break;
      case "half":
        if (this.shouldDisableHalfButton()) {
          return;
        }
        // gameSDKOLD?.halveBetAmount();
        halfCurrentBet();
        break;
      case "double":
        if (this.shouldDisableDoubleButton()) {
          return;
        }
        // gameSDKOLD?.doubleBetAmount();
        doubleCurrentBet();
        break;
      case "max":
        // Use maxBetAmount from config instead of SDK method
        updateBetByValue2(config.maxBetAmount || this.gameSettings.maxBet, bets);
        break;
      case "Bet_Icon":
        this.togglePresetPanel();
        break;
    }
  }

  togglePresetPanel() {
    const container = document.querySelector(
      ".prefix-buttons-container"
    ) as HTMLElement;
    const betIconButton = document.querySelector(
      ".bet-icon-button"
    ) as HTMLElement;

    if (container && betIconButton) {
      const isVisible = container.classList.contains("preset-mode");

        container.classList.remove("preset-mode");
        betIconButton.classList.remove("close-mode");
        // Show preset options, hide prefix buttons
        container.classList.add("preset-mode");
        betIconButton.classList.add("close-mode");
    
    }
  }

  addEventListeners() {
    const container = document.querySelector(".preset-amounts-horizontal-2") as HTMLElement | null;
    if (!container) return;
    
    if (this.containerClickHandler) {
      container.removeEventListener("click", this.containerClickHandler);
    }
    
    this.containerClickHandler = (evt: Event) => {
      const target = evt.target as HTMLElement;
      if (!target) return;
      
      const button = target.closest(".preset-amount-btn-2") as HTMLElement | null;
      if (!button) return;
      
      if (button.classList.contains("disabled")) return;
      SoundService.getInstance().playTabSwitchSound();
      const value = button.getAttribute("data-value-2");
      if (value) {
        const bets = storeClass.getLocalBets();
        updateBetByValue2(String(value), bets);
      }
    };

    container.addEventListener("click", this.containerClickHandler);
  }

  addPresetPanelListeners() {
    // Add listeners for preset options
    const presetOptions = document.querySelectorAll(
      ".preset-options-slide-2 .preset-option-2"
    );
    presetOptions.forEach((option: HTMLElement) => {
      option.addEventListener("click", () => {
        SoundService.getInstance().playTabSwitchSound();
        const value = option.getAttribute("data-value");
        if (value) {
          // Use updateBetByValue instead of gameSDKOLD method
          const bets = storeClass.getLocalBets();
          updateBetByValue2(String(value), bets);
          this.togglePresetPanel();
        }
      });
    });
  }

  removeEventListeners() {
    this.eventListenersAdded = false
    const buttons = document.querySelectorAll(".prefix-button");
    buttons.forEach((button) => {
      button.removeEventListener("click", () => {
        const value = button.getAttribute("data-value");
        this.handleButtonClick(value);
      });
    });
  }

  renderPresetOptions() {
    // Use dynamic presets from gameSDKV2
    const presetsToUse = this.presetValues;
    let options = "";
      for (let index = 0; index < presetsToUse.length; index++) {
        const preset = presetsToUse[index];
        options += `
        <div class="prefix-button-2 preset-option-2" data-value-2="${preset.amount}">
          <span class="prefix-text-2">${preset.title}</span>
        </div>
      `;
      }
    return options;
  }

  private triggerParentRerender() {
    // Dispatch custom events to trigger parent panel re-renders
    const updateBetPanelEvent = new CustomEvent("updateBetPanel", {
      detail: { source: "presetUpdate" }
    });
    document.dispatchEvent(updateBetPanelEvent);

    const updateBet2PanelEvent = new CustomEvent("updateBet2Panel", {
      detail: { source: "presetUpdate" }
    });
    document.dispatchEvent(updateBet2PanelEvent);
  }

  private updateExistingButtons() {
    // Update existing preset buttons in the DOM if they exist
    const existingButtons = document.querySelectorAll('.preset-amount-btn-2');
    if (existingButtons.length > 0 && this.presetValues.length > 0) {
      // Re-render the preset buttons section only
      this.renderPresetButtonsOnly();
    }
  }

  private renderPresetButtonsOnly() {
    // Find the preset amounts container and update only the preset buttons
    const presetContainer = document.querySelector('.preset-amounts-horizontal-2');
    if (presetContainer && this.presetValues.length > 0) {
      let presetButtons = "";
      for (let index = 0; index < this.presetValues.length; index++) {
        const preset = this.presetValues[index];
        const disabledClass = !preset.isEnable ? ' disabled' : '';
        presetButtons += `
          <button class="preset-amount-btn-2${disabledClass}" data-value-2="${preset.amount}">
            ${preset.title}
          </button>
        `;
      }
      presetContainer.innerHTML = presetButtons;
      
      // Re-attach event listeners after updating the DOM
      this.addEventListeners();
    }
  }

  render() {
    // Create horizontal preset buttons layout using data.presets
    const presetsToUse = this.presetValues;
    
    // If no presets are loaded yet, use hardcoded default values
    if (!presetsToUse || presetsToUse.length === 0) {
      const defaultPresets = [
        { amount: 1, title: "1", isEnable: true },
        { amount: 5, title: "5", isEnable: true },
        { amount: 10, title: "10", isEnable: true },
        { amount: 20, title: "20", isEnable: true }
      ];
      
      let presetButtons = "";
      for (let index = 0; index < defaultPresets.length; index++) {
        const preset = defaultPresets[index];
        const disabledClass = !preset.isEnable ? ' disabled' : '';
        presetButtons += `
          <button class="preset-amount-btn-2${disabledClass}" data-value-2="${preset.amount}">
            ${preset.title}
          </button>
        `;
      }
      
      return `
        <div class="preset-amounts-horizontal-2">
          ${presetButtons}
        </div>
      `;
    }

    let presetButtons = "";
    for (let index = 0; index < presetsToUse.length; index++) {
      const preset = presetsToUse[index];
      const disabledClass = !preset.isEnable ? ' disabled' : '';
      presetButtons += `
        <button class="preset-amount-btn-2${disabledClass}" data-value-2="${preset.amount}">
          ${preset.title}
        </button>
      `;
    }

    return `
      <div class="preset-amounts-horizontal-2">
        ${presetButtons}
      </div>
    `;
  }
}
