import { UpdateBetAmountStatus } from "../../../mocks/tradeblazer-sdk";
import { storeClass } from "../../../classes/GamePlay";
import { getTranslation, updateBetByValue } from "../../../helpers/helper";
import { betButtonsStatus, IBetStateStatus } from "../../../types";
import { gameSDKV2 , gameSDKOLD } from "../../../websocket";
import * as currencyCodes from 'currency-codes';
import { unfinishedBetAmount, betResult, manualCashout, autocashoutResult} from "./BetButtons";
import { SoundService } from "../../../services/soundService";  

export let insufficientFunds: boolean = false;
export let isMinAmount: boolean = false;

export const updateIsufficientFunds = (value: boolean) => {
  insufficientFunds = value;
};
export const updateMinAmount = (value: boolean) => {
  isMinAmount = value;
};

const BET_AMOUNT_STORAGE_KEY = 'lastBetAmount';
const saveLastBetAmount = (amount: string): void => {
  try {
    localStorage.setItem(BET_AMOUNT_STORAGE_KEY, amount);
  } catch (error) {
    console.warn('Failed to save bet amount to localStorage:', error);
  }
};
const getLastBetAmount = (): string | null => {
  try {
    return localStorage.getItem(BET_AMOUNT_STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to read bet amount from localStorage:', error);
    return null;
  }
};

export class InputComponent {
  activeGameMode: string;
  betAmount: string;
  maxBetAmount: number;
  minBetAmount: number;
  private isUpdatingFromStore: boolean = false;
  autobetService: any;
  private autoPlaySubscription: any; 

  constructor() {
    this.activeGameMode = storeClass.getGame().activeMode;
    
    if (unfinishedBetAmount > 0 && (betResult || manualCashout || autocashoutResult)) {
      this.betAmount = unfinishedBetAmount.toString();
    } else {
      const lastBetAmount = getLastBetAmount();
      if (lastBetAmount) {
        this.betAmount = lastBetAmount;
      } else {
        this.syncFromStore();
      }
    }
    
    const config = storeClass.getConfig();
    this.maxBetAmount = config.maxBetAmount;
    this.minBetAmount = config.minBetAmount;
    
    storeClass.onModeChange((mode: string) => {
      this.activeGameMode = mode;
      this.syncFromStore();
    });

    storeClass.onSharedBetAmount((amount) => {
      this.syncFromStore();
    });

    storeClass.onConfigChange((config) => {
      this.maxBetAmount = config.maxBetAmount;
      this.minBetAmount = config.minBetAmount;
    });

    storeClass.onBetStatusChange((value) => {
      if (value.status) {
        switch (value.status) {
          case IBetStateStatus.INSUFFICIENT_FUNDS:
            storeClass.setButtonStatus("disabled");
            break;
          case IBetStateStatus.LESS_THAN_MIN_AMOUNT:
            isMinAmount = true;
            break;
          default:
            storeClass.setButtonStatus("enabled");
            insufficientFunds = false;
            break;
        }
      }
    });

    this.autobetService = gameSDKV2;
    if (this.autobetService && this.autobetService.onAutoPlayResults ) {
      this.autoPlaySubscription = this.autobetService.onAutoPlayResults().subscribe((data: any) => {
        if (data && data.betAmount !== undefined && data.betIndex == 1) {
          this.betAmount = data.betAmount.toString();
          this.updateInputDisplay();
          this.validateBetInput();
          this.notifyRouletteSelector();
        }
      });
    }
  }

  destroy() {
    if (this.autoPlaySubscription) {
      this.autoPlaySubscription.unsubscribe();
      this.autoPlaySubscription = null;
    }
  }

  public getBetAmount(): number {
    const betAmountDisplay = document.getElementById("betAmountDisplay") as HTMLInputElement;
    if (betAmountDisplay) {
        const amount = parseFloat(betAmountDisplay.value);
        return isNaN(amount) ? 0 : amount;
    }
    const amount = parseFloat(this.betAmount);
    return isNaN(amount) ? 0 : amount;
  }

  // Sync internal state from store
  private syncFromStore() {
    if (unfinishedBetAmount > 0 && (betResult || manualCashout || autocashoutResult)) {
      const unfinishedAmount = unfinishedBetAmount.toString();
      if (unfinishedAmount !== this.betAmount) {
        this.betAmount = unfinishedAmount;
        saveLastBetAmount(unfinishedAmount);
        this.updateInputDisplay();
      }
      return;
    }

    const cfg = storeClass.getConfig();
    const shared = storeClass.getSharedBetAmount();
    const fallbackMin = Number(cfg?.minBetAmount);

    const resolved =
      typeof shared === "number" && !Number.isNaN(shared) ? shared : fallbackMin;

    const newBetAmount = resolved.toString();

    if (newBetAmount !== this.betAmount) {
      this.betAmount = newBetAmount;
      saveLastBetAmount(newBetAmount);
      this.updateInputDisplay();
    }
  }

  // Update input field display without triggering events
  private updateInputDisplay() {
    const betAmountDisplay = document.getElementById("betAmountDisplay") as HTMLInputElement;
    if (betAmountDisplay && betAmountDisplay.value !== this.betAmount) {
      //this.isUpdatingFromStore = true;
      betAmountDisplay.value = this.betAmount;
      const inputEvent = new Event('input', {
        bubbles: true,
        cancelable: true,
      });
      betAmountDisplay.dispatchEvent(inputEvent);
      //this.isUpdatingFromStore = false;
    }
  }

  async onChange(event: any) {
    //if (this.isUpdatingFromStore) return;
    const inputAmount = event.target.value;
    if (inputAmount.endsWith('.')) {
      return;
    }
    const numericValue = parseFloat(inputAmount);
    if (isNaN(numericValue) || numericValue < 0.1) {
      return; 
    }
    this.betAmount = inputAmount;
    saveLastBetAmount(inputAmount);
    updateBetByValue(inputAmount, storeClass.getLocalBets());
    this.notifyRouletteSelector();
  }
  private notifyRouletteSelector(): void {
    const event = new CustomEvent('betAmountChanged', {
      detail: {
        newAmount: this.betAmount
      }
    });
    document.dispatchEvent(event);
  }

  checkButtonStates(buttonStatus: betButtonsStatus) {
    const betAmount = parseFloat(this.betAmount);
    const minBtn = document.getElementById("minBtn") as HTMLSpanElement;
    const halfBtn = document.getElementById("halfBtn") as HTMLSpanElement;
    const inputMinus = document.getElementById("inputMinus") as HTMLDivElement;
    const playerBalance = storeClass.getPlayer().balance;

    const maxBtn = document.getElementById("maxBtn") as HTMLSpanElement;
    const doubleBtn = document.getElementById("doubleBtn") as HTMLSpanElement;

    const inputPlus = document.getElementById("inputPlus") as HTMLDivElement;
    
    // Check if elements exist before manipulating them (for game-specific UI)
    if (maxBtn) {
      if (buttonStatus.maxBtnIsEnable) {
        this.enableButton(maxBtn);
      } else {
        this.disableButton(maxBtn);
      }
    }
    if (doubleBtn) {
      if (buttonStatus.doubleBtnIsEnable) {
        this.enableButton(doubleBtn);
      } else {
        this.disableButton(doubleBtn);
      }
    }
    if (minBtn) {
      if (buttonStatus.minBtnIsEnable) {
        this.enableButton(minBtn);
      } else {
        this.disableButton(minBtn);
      }
    }
    if (halfBtn) {
      if (buttonStatus.halveBtnIsEnable) {
        this.enableButton(halfBtn);
      } else {
        this.disableButton(halfBtn);
      }
    }
  }

  disableButton(button: HTMLElement) {
    if (button && button.classList) {
      button.classList.add("disabled");
      button.setAttribute("disabled", "true");
    }
  }

  enableButton(button: HTMLElement) {
    if (button && button.classList) {
      button.classList.remove("disabled");
      button.removeAttribute("disabled");
    }
  }

  updateInputValue() {
    const betAmountDisplay = document.getElementById(
      "betAmountDisplay"
    ) as HTMLInputElement;

    if (betAmountDisplay) {
      betAmountDisplay.value = this.betAmount;
    }
    const inputEvent = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    betAmountDisplay.dispatchEvent(inputEvent);
  }

  private get currencyCode(): string {
   const queryParams = new URLSearchParams(window.location.search);
   const currencyCode = queryParams.get("currency") || queryParams.get("Currency");
   return currencyCode;
  }

  private isCryptoCurrency(currencyCode: string): boolean {
    const cryptoCurrencies = [
      'BTC', 'ETH', 'LTC', 'XRP', 'ADA', 'DOT', 'LINK', 'BCH', 'XLM', 'USDT', 
      'USDC', 'BNB', 'SOL', 'DOGE', 'AVAX', 'MATIC', 'UNI', 'ATOM', 'VET', 
      'FIL', 'TRX', 'ETC', 'XMR', 'ALGO', 'AAVE', 'MKR', 'COMP', 'YFI', 'SNX',
      'SUSHI', '1INCH', 'CRV', 'BAL', 'ZRX', 'KNC', 'LRC', 'REN', 'BAND', 'STORJ',
      'DAI', 'BUSD', 'SHIB', 'WBTC', 'LEO', 'CRO', 'NEAR', 'QNT', 'APE', 'MANA',
      'SAND', 'AXS', 'THETA', 'ICP', 'FTT', 'HBAR', 'EOS', 'AAVE', 'GRT', 'CHZ'
    ];
    return cryptoCurrencies.includes(currencyCode?.toUpperCase());
  }

  private getFlagUrl(): string {
    const currency = this.currencyCode;
    if (this.isCryptoCurrency(currency)) {
      return this.getCryptoLogoUrl(currency);
    }
    const currencyData = currencyCodes.code(currency);
    if (currencyData && currencyData.countries && currencyData.countries.length > 0) {
      const countryName = currencyData.countries[0];
      const countryCode = this.getCountryCodeFromName(countryName);
      return `https://purecatamphetamine.github.io/country-flag-icons/3x2/${countryCode}.svg`;
    }
    return "./assets/icons/andora-flag.svg";
  }

  private getCryptoLogoUrl(currencyCode: string): string {
    const cryptoCode = currencyCode.toLowerCase();
    return `./assets/icons/crypto-icons/btc.svg`;
  }

  private getCountryCodeFromName(countryName: string): string {
    const countryMapping: { [key: string]: string } = {
      'united states': 'US',
      'united kingdom': 'GB',
      'germany': 'DE',
      'france': 'FR',
      'japan': 'JP',
      'canada': 'CA',
      'australia': 'AU',
      'türki̇ye': 'TR',
      'south africa': 'ZA',
      'spain': 'ES',
      'italy': 'IT',
      'portugal': 'PT',
      'sweden': 'SE',
      'netherlands': 'NL',
      'belgium': 'BE',
      'switzerland': 'CH',
      'denmark': 'DK',
      'finland': 'FI',
      'Norway': 'NO',
      'Ireland': 'IE',
      'Luxembourg': 'LU',
      'Malta': 'MT',
      'Greece': 'GR',
      'Cyprus': 'CY',
      'Lithuania': 'LT',
      'Latvia': 'LV',
      'Estonia': 'EE',
      'Slovenia': 'SI',
      'Slovakia': 'SK',
      'Hungary': 'HU',
      'Romania': 'RO',
      'Bulgaria': 'BG',
      'Serbia': 'RS',
      'Croatia': 'HR',
      'Montenegro': 'ME',
      'Bosnia and Herzegovina': 'BA',
      'Macedonia': 'MK',
      'Sri Lanka': 'LK',
      'Switzerland': 'CH',
      'India': 'IN',
    };
    return countryMapping[countryName.toLowerCase()] || 'US';
  }

  render() {    
    const displayAmount = (unfinishedBetAmount > 0 && (betResult || manualCashout || autocashoutResult)) ? unfinishedBetAmount.toString() : (this.betAmount || this.minBetAmount);
    let input = `
      <div class="bet-selected-container">
        <div class="bet-selected-details">
            <img id="betDecrease" src="./assets/icons/av-minus-icon.svg" alt="Decrease" style="cursor: pointer;" />
          <div class="input-content">
            <div class="text-container">
              <div class="input-value-section">
                <input 
                  id="betAmountDisplay" 
                  class="bet-amount-display editable-input" 
                  type="text" 
                  value="${displayAmount}"
                  placeholder="0"
                  inputmode="decimal"
                  onpaste="return false"
                />
              </div>
            </div>
          </div>
            <img id="betIncrease" src="./assets/icons/av-plus-icon.svg" alt="Increase" style="cursor: pointer;" />
        </div>
      </div>
    `;

    return input;
  }
  
  private decreaseBetAmount() {
    const currentAmount = parseFloat(this.betAmount);
    if (isNaN(currentAmount)) return;
    
    const newAmount = Math.max(currentAmount - 1, this.minBetAmount);
    if (newAmount !== currentAmount) {
      this.betAmount = newAmount.toString();
      saveLastBetAmount(this.betAmount);
      updateBetByValue(this.betAmount, storeClass.getLocalBets());
      this.updateInputDisplay();
      this.notifyRouletteSelector();
    }
  }

  private increaseBetAmount() {
    const currentAmount = parseFloat(this.betAmount);
    if (isNaN(currentAmount)) return;
    
    const newAmount = Math.min(currentAmount + 1, this.maxBetAmount);
    if (newAmount !== currentAmount) {
      this.betAmount = newAmount.toString();
      saveLastBetAmount(this.betAmount);
      updateBetByValue(this.betAmount, storeClass.getLocalBets());
      this.updateInputDisplay();
      this.notifyRouletteSelector();
    }
  }

  attachEventListeners() {
    const betAmountInput = document.getElementById("betAmountFake");
    const betAmountDisplay = document.getElementById(
      "betAmountDisplay"
    ) as HTMLInputElement;
    const doubleBtn = document.getElementById("doubleBtn");
    const minBtn = document.getElementById("minBtn");
    const halfBtn = document.getElementById("halfBtn");
    const maxBtn = document.getElementById("maxBtn");
    const inputMinus = document.getElementById("inputMinus");
    const inputPlus = document.getElementById("inputPlus");
    const betDecrease = document.getElementById("betDecrease");
    const betIncrease = document.getElementById("betIncrease");
    
    if (betAmountDisplay) {
      betAmountDisplay.addEventListener("input", (event) => {
        this.validateBetInput();
        this.onChange(event);
      });
      
      betAmountDisplay.addEventListener("blur", (event) => {
        const value = parseFloat((event.target as HTMLInputElement).value);
        if (isNaN(value) || value < this.minBetAmount) {
          (event.target as HTMLInputElement).value =
            this.minBetAmount.toString();
          this.onChange(event);
        } else if (value > this.maxBetAmount) {
          (event.target as HTMLInputElement).value =
            this.maxBetAmount.toString();
          this.onChange(event);
        }
      });
    }

    // Add event listeners for the new plus/minus icons
    if (betDecrease) {
      betDecrease.addEventListener("click", () => {
        SoundService.getInstance().playTabSwitchSound();
        this.decreaseBetAmount();
      });
    }

    if (betIncrease) {
      betIncrease.addEventListener("click", () => {
        SoundService.getInstance().playTabSwitchSound();
        this.increaseBetAmount();
      });
    }

    if (betAmountInput) {
      betAmountInput.addEventListener("input", (event) => {
        event.preventDefault();
        // event.stopPropagation();
        // event.stopPropagation();
        this.onChange(event);
      });
      maxBtn?.addEventListener("click", (event) => {
        event.preventDefault();
        gameSDKOLD?.setBetAmountToMax();
      });
      halfBtn?.addEventListener("click", (event) => {
        event.preventDefault();
        // halfBet()
        gameSDKOLD?.halveBetAmount();
      });
      minBtn?.addEventListener("click", (event) => {
        event.preventDefault();
        gameSDKOLD?.setBetAmountToMin();
      });
      doubleBtn?.addEventListener("click", (event) => {
        event.preventDefault();
        gameSDKOLD?.doubleBetAmount();
      });
      inputMinus?.addEventListener("click", () => {
        gameSDKOLD?.decBetAmount();
      });
      inputPlus?.addEventListener("click", () => {
        gameSDKOLD?.incBetAmount();
      });
    }
  }

  validateBetInput() {
      const input = document.getElementById('betAmountDisplay') as HTMLInputElement;
      if (!input) return; 
      let value = input.value;
      value = value.replace(/[^0-9.]/g, '');
      const parts = value.split('.');
      if (parts.length > 2) {
          value = parts[0] + '.' + parts.slice(1).join('');
      }
      if (parts.length === 2 && parts[1].length > 2) {
          value = parts[0] + '.' + parts[1].substring(0, 2);
      }
      if (value.length > 1 && value[0] === '0' && value[1] !== '.') {
          value = value.substring(1);
      }
      const numValue = parseFloat(value);
      if (!isNaN(numValue) && numValue < 0) {
          value = this.minBetAmount.toString();
      }
      if (!isNaN(numValue) && numValue > this.maxBetAmount) {
          value = this.maxBetAmount.toString();
      }
      if (input.value !== value) {
          input.value = value;
      }
  }
}
