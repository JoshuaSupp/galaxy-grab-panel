import { getTranslation } from "../../../../helpers/helper";
import { storeClass } from "../../../../classes/GamePlay";
import { gamePlayComponent } from "../../index"; 

export class AutoCashoutSlider {
  isEnabled: boolean = false; 
  cashoutValue: number = 1.01;
  onCashoutChange?: (cashoutValue: number | null) => void;
  private lastSentCashoutValue: number | null = null;

  constructor(initialEnabled?: boolean, initialValue?: number) {
    // Load config first to ensure proper values
    this.loadConfigFromStore();
    
    // Set initial state
    this.isEnabled = initialEnabled !== undefined ? initialEnabled : false;
    this.cashoutValue = initialValue !== undefined ? initialValue : 1.01;

  }

  private loadConfigFromStore() {
    const config = storeClass.getConfig();
    const gameSpecificConfig = config?.gameSpecificConfig || {};
  }

  setOnCashoutChange(callback: (cashoutValue: number | null) => void) {
    this.onCashoutChange = callback;
  }

  // Toggle between OFF and ON
  setEnabled(enabled: boolean) {
    if (this.isEnabled !== enabled) {
      this.isEnabled = enabled;
      this.updateUI();
      const cashoutValue = this.isEnabled ? this.cashoutValue : null;
      this.onCashoutChange?.(cashoutValue);
      
      // Send cashout value to iframe with new format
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

  // Set cashout value from text input
  setCashoutValueFromInput(inputValue: string) {
    const numericValue = parseFloat(inputValue);
    if (!isNaN(numericValue)) {
      // Clamp the value between 1.01 and 999.99
      const clampedValue = Math.max(1.01, Math.min(999.99, numericValue));
      this.cashoutValue = Math.round(clampedValue * 100) / 100;
      this.updateUI();
      
      if (this.isEnabled) {
        this.onCashoutChange?.(this.cashoutValue);
      }
    }
  }

  // Add a method to reset the last sent value when needed
  resetLastSentValue(): void {
    this.lastSentCashoutValue = null;
  }

  // Add a method to reset to OFF when switching modes
  resetToOff() {
    this.loadConfigFromStore();
    this.setEnabled(false);

  }

  public getCashoutValue(): number | null {
    return this.isEnabled ? this.cashoutValue : null;
  }

  // New method to get the data in your required format
  public getAutoCashoutData(): { isAutoCashout: boolean; autoRate: number } {
    return {
      isAutoCashout: this.isEnabled,
      autoRate: this.isEnabled ? this.cashoutValue : 1.01
    };
  }

  updateUI() {
    const radioOff = document.getElementById('autoCashoutOff') as HTMLInputElement;
    const radioOn = document.getElementById('autoCashoutOn') as HTMLInputElement;
    const textInput = document.getElementById('autoCashoutInput') as HTMLInputElement;

    if (radioOff && radioOn) {
      radioOff.checked = !this.isEnabled;
      radioOn.checked = this.isEnabled;
    }

    if (textInput) {
      textInput.value = this.cashoutValue.toFixed(2);
      textInput.disabled = !this.isEnabled;
      
      // Update styling based on enabled state
      if (this.isEnabled) {
        textInput.classList.remove('disabled');
      } else {
        textInput.classList.add('disabled');
      }
    }
  }

  addEventListeners() {
    const radioOff = document.getElementById('autoCashoutOff') as HTMLInputElement;
    const radioOn = document.getElementById('autoCashoutOn') as HTMLInputElement;
    const textInput = document.getElementById('autoCashoutInput') as HTMLInputElement;

    // Radio button event listeners
    radioOff?.addEventListener('change', () => {
      if (radioOff.checked) {
        this.setEnabled(false);
      }
    });

    radioOn?.addEventListener('change', () => {
      if (radioOn.checked) {
        this.setEnabled(true);
      }
    });

    // Text input event listeners - allow typing but validate on blur
    textInput?.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      const numericValue = parseFloat(target.value);
      if (!isNaN(numericValue)) {
        this.cashoutValue = numericValue;
        if (this.isEnabled) {
          this.onCashoutChange?.(this.cashoutValue);
        }
      }
    });

    textInput?.addEventListener('blur', (e) => {
      const target = e.target as HTMLInputElement;
      const numericValue = parseFloat(target.value);
      if (!isNaN(numericValue)) {
        const clampedValue = Math.max(1.01, Math.min(999.99, numericValue));
        this.cashoutValue = Math.round(clampedValue * 100) / 100;
        target.value = this.cashoutValue.toFixed(2);
        if (this.isEnabled) {
          this.onCashoutChange?.(this.cashoutValue);
        }
      } else {
        target.value = this.cashoutValue.toFixed(2);
      }
    });
    textInput?.addEventListener('keypress', (e) => {
      const char = String.fromCharCode(e.which);
      if (!/[0-9.]/.test(char) && e.which !== 8 && e.which !== 0) {
        e.preventDefault();
      }
    });
  }

  render() {
    return `
      <style>
        .auto-cashout-wrapper {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 12px 0;
          font-family: Arial, sans-serif;
        }
        
        .auto-cashout-label {
          color: #ffffff;
          font-size: 16px;
          font-weight: 600;
          min-width: 90px;
          letter-spacing: 0.5px;
        }
        
        .radio-toggle-group {
          display: flex;
          background: linear-gradient(145deg, #1e1e1e, #2a2a2a);
          border-radius: 8px;
          padding: 3px;
          border: 1px solid #3a3a3a;
          box-shadow: inset 0 1px 3px rgba(0,0,0,0.3);
          position: relative;
          overflow: hidden;
        }
        
        .radio-toggle-option {
          position: relative;
          margin: 0;
          flex: 1;
        }
        
        .radio-toggle-option input[type="radio"] {
          opacity: 0;
          position: absolute;
          width: 0;
          height: 0;
        }
        
        .radio-toggle-label {
          display: block;
          padding: 10px 20px;
          background: transparent;
          color: #999;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-size: 13px;
          font-weight: 600;
          text-align: center;
          min-width: 45px;
          position: relative;
          z-index: 2;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .radio-toggle-label:hover {
          color: #ccc;
          transform: translateY(-1px);
        }
        
        .radio-toggle-option input[type="radio"]:checked + .radio-toggle-label {
          background: linear-gradient(135deg, #4CAF50, #45a049);
          color: #ffffff;
          box-shadow: 0 2px 8px rgba(76, 175, 80, 0.4), inset 0 1px 0 rgba(255,255,255,0.2);
          transform: translateY(-1px);
        }
        
        .radio-toggle-option:first-child input[type="radio"]:checked + .radio-toggle-label {
          background: linear-gradient(135deg, #f44336, #d32f2f);
          box-shadow: 0 2px 8px rgba(244, 67, 54, 0.4), inset 0 1px 0 rgba(255,255,255,0.2);
        }
        
        .radio-toggle-option:first-child .radio-toggle-label {
          margin-right: 2px;
        }
        
        .radio-toggle-option:last-child .radio-toggle-label {
          margin-left: 2px;
        }
        
        .cashout-input-wrapper {
          display: flex;
          align-items: center;
          background: linear-gradient(145deg, #1e1e1e, #2a2a2a);
          border: 1px solid #3a3a3a;
          border-radius: 6px;
          padding: 0;
          width: 95px;
          transition: all 0.3s ease;
          box-shadow: inset 0 1px 3px rgba(0,0,0,0.3);
        }
        
        .cashout-input-wrapper:focus-within {
          border-color: #4CAF50;
          box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2), inset 0 1px 3px rgba(0,0,0,0.3);
        }
        
        .cashout-input {
          background: transparent;
          border: none;
          color: #ffffff;
          padding: 10px 12px;
          font-size: 14px;
          width: 75px;
          text-align: center;
          outline: none;
          font-weight: 500;
        }
        
        .cashout-input:disabled {
          color: #666;
          cursor: not-allowed;
        }
        
        .cashout-suffix {
          color: #888;
          font-size: 12px;
          padding-right: 10px;
          font-weight: 500;
        }
        
        .cashout-input.disabled {
          opacity: 0.5;
        }
        
        /* Add subtle animation for state changes */
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .auto-cashout-wrapper {
          animation: slideIn 0.3s ease-out;
        }
      </style>
      
      <div class="auto-cashout-wrapper">
        <span class="auto-cashout-label">Auto Cashout</span>
        
        <div class="radio-toggle-group">
          <label class="radio-toggle-option">
            <input type="radio" id="autoCashoutOff" name="autoCashout" value="off" ${!this.isEnabled ? 'checked' : ''}>
            <span class="radio-toggle-label">OFF</span>
          </label>
          <label class="radio-toggle-option">
            <input type="radio" id="autoCashoutOn" name="autoCashout" value="on" ${this.isEnabled ? 'checked' : ''}>
            <span class="radio-toggle-label">ON</span>
          </label>
        </div>
        
      </div>
    `;
  }
}