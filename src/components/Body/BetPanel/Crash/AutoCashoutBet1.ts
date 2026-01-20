import { getTranslation } from "../../../../helpers/helper";
import { storeClass } from "../../../../classes/GamePlay";
import { gamePlayComponent } from "../../index"; 
import { getTranslatedText, initializeTranslation } from "../../../../helpers/translationHelper";
import { SoundService } from "../../../../services/soundService";

export class AutoCashoutBet1 {
  isEnabled: boolean = false; 
  cashoutValue: number = 1.10;
  onCashoutChange?: (cashoutValue: number | null) => void;
  private lastSentCashoutValue: number | null = null;
  private onStateChangeCallback?: (isEnabled: boolean) => void;

  constructor(initialEnabled?: boolean, initialValue?: number) {
    this.loadConfigFromStore(); 
    this.isEnabled = initialEnabled !== undefined ? initialEnabled : false;
    this.cashoutValue = initialValue !== undefined ? initialValue : 1.10;
    initializeTranslation();
  }

  private loadConfigFromStore() {
    const config = storeClass.getConfig();
    const gameSpecificConfig = config?.gameSpecificConfig || {};
  }

  setOnCashoutChange(callback: (cashoutValue: number | null) => void) {
    this.onCashoutChange = callback;
  }

  setOnStateChange(callback: (isEnabled: boolean) => void) {
    this.onStateChangeCallback = callback;
  }

  // Toggle between OFF and ON
  setEnabled(enabled: boolean) {
    if (this.isEnabled !== enabled) {
      this.isEnabled = enabled;
      this.updateUI();
      const cashoutValue = this.isEnabled ? this.cashoutValue : null;
      this.onCashoutChange?.(cashoutValue);
      this.onStateChangeCallback?.(this.isEnabled);
    }
  }

  // Set cashout value directly
  setCashoutValue(cashoutValue: number | null) {
    if (cashoutValue === null) {
      this.setEnabled(false);
    } else {
      this.cashoutValue = Math.round(cashoutValue * 100) / 100; 
      this.setEnabled(true);
    }
  }

  private handleInputChange(input: HTMLInputElement): void {
    const value = input.value;
    if (value === '') {
      return;
    }
    const allZerosPattern = /^0+$/; 
    const zeroWithDecimalPattern = /^0+\.0*$/; 
    if (allZerosPattern.test(value) || zeroWithDecimalPattern.test(value)) {
      const minCashoutStr = (1.01).toFixed(2);
      input.value = minCashoutStr;
      this.cashoutValue = 1.01;
      if (this.isEnabled && this.onCashoutChange) {
        this.onCashoutChange(this.cashoutValue);
      }
      return;
    }
    const cleanValue = value.replace(/[^0-9.]/g, '');
    const parts = cleanValue.split('.');
    let processedValue = cleanValue;
    if (parts.length > 2) {
      processedValue = parts[0] + '.' + parts.slice(1).join('');
    }
    if (parts.length === 2 && parts[1].length > 2) {
      processedValue = parts[0] + '.' + parts[1].substring(0, 2);
    }
    const numericValue = parseFloat(processedValue);
    if (!isNaN(numericValue)) {
      if (numericValue > 999.99) {
        processedValue = '999.99';
        this.cashoutValue = 999.99;
        if (this.isEnabled && this.onCashoutChange) {
          this.onCashoutChange(this.cashoutValue);
        }
      } else if (numericValue === 999.99 && processedValue.length > 6) {
        processedValue = '999.99';
      }
    }
    if (processedValue.startsWith('999.99') && processedValue.length > 6) {
      processedValue = '999.99';
    }
    
    input.value = processedValue;
  }

  private validateAndSetCashout(input: HTMLInputElement): void {
    const value = parseFloat(input.value);
    if (isNaN(value) || value < 1.01 || value > 999.99) {
      input.value = this.cashoutValue.toFixed(2);
      return;
    }
    const roundedValue = Math.round(value * 100) / 100;
    const clampedValue = Math.max(1.01, Math.min(999.99, roundedValue));
    this.cashoutValue = clampedValue;
    input.value = this.cashoutValue.toFixed(2);
    if (this.isEnabled && this.onCashoutChange) {
      this.onCashoutChange(this.cashoutValue);
    }
  }

  validateCashoutInput() {
    const input = document.getElementById('autoCashoutBet1Input') as HTMLInputElement;
    if (!input) return;
    
    this.handleInputChange(input);
  }

  setCashoutValueFromInput(inputValue: string) {
    this.validateCashoutInput();
  }

  resetLastSentValue(): void {
    this.lastSentCashoutValue = null;
  }

  resetToOff() {
    this.loadConfigFromStore();
    this.setEnabled(false);
  }

  public getCashoutValue(): number | null {
    return this.isEnabled ? this.cashoutValue : null;
  }

  public getAutoCashoutData(): { isAutoCashout: boolean; autoRate: number } {
    return {
      isAutoCashout: this.isEnabled,
      autoRate: this.isEnabled ? this.cashoutValue : 1.10
    };
  }

  updateUI() {
    const radioButton = document.getElementById('autoCashoutBet1Radio') as HTMLInputElement;
    const textInput = document.getElementById('autoCashoutBet1Input') as HTMLInputElement;
    const wrapper = document.querySelector('.cashout-input-bet1-wrapper') as HTMLElement;
    if (radioButton) {
      radioButton.checked = this.isEnabled;
    }
    if (textInput) {
      textInput.value = this.cashoutValue.toFixed(2);
      textInput.disabled = !this.isEnabled;
    }
    if (wrapper) {
      if (this.isEnabled) {
        wrapper.classList.remove('disabled');
        wrapper.setAttribute('aria-disabled', 'false');
        wrapper.style.pointerEvents = 'auto';
        wrapper.style.opacity = '1';
      } else {
        wrapper.classList.add('disabled');
        wrapper.setAttribute('aria-disabled', 'true');
        wrapper.style.pointerEvents = 'none';
        wrapper.style.opacity = '0.9';
      }
    }
  }

  addEventListeners() {
    const radioButton = document.getElementById('autoCashoutBet1Radio') as HTMLInputElement;
    const textInput = document.getElementById('autoCashoutBet1Input') as HTMLInputElement;
    radioButton?.addEventListener('click', () => {
      SoundService.getInstance().playTabSwitchSound();
      this.setEnabled(!this.isEnabled);
    });
    if (textInput) {
      textInput.addEventListener('input', (e) => {
        this.handleInputChange(e.target as HTMLInputElement);
      });
      textInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.validateAndSetCashout(textInput);
          textInput.blur(); 
        }
      });
      textInput.addEventListener('blur', () => {
        this.validateAndSetCashout(textInput);
      });
      textInput.addEventListener('keydown', (e) => {
        const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
        const isNumber = /[0-9]/.test(e.key);
        const isDecimal = e.key === '.' && !textInput.value.includes('.');        
        if (!allowedKeys.includes(e.key) && !isNumber && !isDecimal) {
          e.preventDefault();
        }
      });
    }
  }

  render() {
    return `
      </style>   
      <div class="auto-cashout-bet1">          
        <div class="auto-cashout-bet1-radio-wrapper">
          <input type="radio" id="autoCashoutBet1Radio" class="auto-cashout-bet1-radio" ${this.isEnabled ? 'checked' : ''}>
        </div>
        <span class="auto-cashout-bet1-label">${getTranslatedText("Auto Cash Out")}</span>  
        <div 
          class="cashout-input-bet1-wrapper ${this.isEnabled ? '' : 'disabled'}" 
          aria-disabled="${!this.isEnabled}" 
          style="${this.isEnabled ? '' : 'pointer-events:none; opacity:0.9;'}"
        >
          <input 
            type="text" 
            id="autoCashoutBet1Input" 
            class="cashout-input-bet1" 
            value="${this.cashoutValue.toFixed(2)}" 
            ${!this.isEnabled ? 'disabled' : ''}
            placeholder="1.10"
            maxlength="6"
            inputmode="decimal"
            pattern="[0-9]*"
            autocomplete="off"
          >
          <span class="cashout-suffix-bet1">x</span>
        </div>
      </div>
    `;
  }
}