import { storeClass } from "../../../classes/GamePlay";
import {getTranslation, updateBetOdds} from "../../../helpers/helper";
import { gameSDKV2 as gameSDKOLD } from "../../../websocket";

export class OddsSelector {
    activeGameMode: string
    oddAmount: string
    oddsAmount: string
    autoCashoutStatus: boolean;
    maxOdds: number;

    constructor() {
        this.autoCashoutStatus = true;
        
        // gameSDKOLD methods commented out - not available in ExaGamingSDK
        /*
        gameSDKOLD.onUpdateAutoClose(async (value: any) => {
                this.autoCashoutStatus = value.autoClose;
                this.switchAutoOnOff()
        })
        gameSDKOLD.onUpdateAutoCloseOdds(async (value: any) => {
                 this.oddAmount = value.updatedOdds;
                 updateBetOdds((this.oddAmount));
                 this.updateInputValue();
        })
        */  

        storeClass.onPlayerBalance((player) => {
                if(player.betStatus?.success) {
                    this.disableComponent(true)
                }else{
                    this.disableComponent(false)
                }
        });

   
        // gameSDKOLD.getAutoClose() // Commented out - not available in ExaGamingSDK

    }
    disableComponent(disabled: boolean) {
        const buttons = document.querySelectorAll('.fixed-odd:not(#autoCashoutContainer), .odd-selector-input button');
        const input = document.getElementById('odd2Input') as HTMLInputElement
    
        buttons.forEach(button => {
            if (disabled) {
                button.setAttribute('disabled', 'disabled');
                

            } else {
                button.removeAttribute('disabled');
               
            }
        });
    
    
    }
    handleButtonClick(value: number | string) {
        if (this.autoCashoutStatus) { 
            updateBetOdds(value);
        }else if(this.activeGameMode != 'classic') {
            updateBetOdds(value);
        }
    }

    updateInputValue(oddsRange?: boolean) {
        const inputElement = document.getElementById('odd2Input') as HTMLInputElement;
         if (inputElement) {   
            inputElement.value = String(this.oddAmount);
        }
    }

    toggleOddsDisplay() {
     
      
   


        // const container = document.querySelector('.odd-selector') as HTMLElement
        // if(container)
        // container.style.opacity = this.activeGameMode != "classic" ? '1' : this.autoCashoutStatus ? '1' : '0.60';
    }

    switchAutoOnOff() {
        const autoCashoutContainer = document.getElementById('autoCashoutContainer');
        const input = document.getElementById('odd2Input') as HTMLInputElement

        const gameAutoCashout = storeClass.getGame().autoCashout;
        if(this.autoCashoutStatus === gameAutoCashout) return
        this.autoCashoutStatus = !gameAutoCashout;
       
        const child = autoCashoutContainer.children[0] as HTMLSpanElement;
        const child2 = autoCashoutContainer.children[1] as HTMLSpanElement;

        child.innerText = this.autoCashoutStatus ? 'ON' : 'OFF';
        storeClass.setGameState({...storeClass.state.game, autoCashout: this.autoCashoutStatus });
        const classItem = this.autoCashoutStatus ? 'autoCashout-enabled' : 'autoCashout-disabled';
        child.classList.remove('autoCashout-enabled', 'autoCashout-disabled');
        child2.classList.remove('dot-auto-enabled', 'dot-auto');
        child2.classList.add(this.autoCashoutStatus ? 'dot-auto-enabled' : 'dot-auto');
        child.classList.add(classItem);

        const container = document.querySelector('.odd-selector') as HTMLElement
        container.style.opacity = this.autoCashoutStatus ? '1' : '0.60';
        if(input) {
            input.disabled = !this.autoCashoutStatus;
        }
    }

    addEventListeners() {
        const buttons = document.querySelectorAll('.fixed-odd');
        const oddInput = document.getElementById('odd2Input') as HTMLInputElement;
    
        buttons.forEach(button => {
            button.addEventListener('click', () => {
                if (!this.autoCashoutStatus && button.id !== 'autoCashoutToggle') return;
                    if(this.activeGameMode === "classic" && !this.autoCashoutStatus) return;
                    const value = button.getAttribute('data-value') || "";
                      if(value) gameSDKOLD.updateAutoCloseOdds(Number(value));
            });
        });
    
        const inputMinus = document.getElementById('inputMinusOdd');
        const inputPlus = document.getElementById('inputPlusOdd');
        const inputMinusOdds = document.getElementById('inputMinusOdds');
        const inputPlusOdds = document.getElementById('inputPlusOdds');
        inputMinus?.addEventListener('click', () => {
            if (!this.autoCashoutStatus) return;
            gameSDKOLD.decAutoCloseOdds()
        });
        inputPlus?.addEventListener('click', () => {
            if (!this.autoCashoutStatus) return;
            gameSDKOLD.incAutoCloseOdds()
        });
        inputMinusOdds?.addEventListener('click', () => {
            if (!this.autoCashoutStatus) return;
            gameSDKOLD.decAutoCloseOdds()
        });
        inputPlusOdds?.addEventListener('click', () => {
            if (!this.autoCashoutStatus) return;
            gameSDKOLD.incAutoCloseOdds()
        });
        const autoCashoutContainer = document.getElementById('autoCashoutContainer');
        autoCashoutContainer?.addEventListener('click', () => {
            gameSDKOLD.updateAutoClose(!this.autoCashoutStatus)
        });
        oddInput?.addEventListener('input', (event) => {
            if (!this.autoCashoutStatus) return;
        
            const input = event.target as HTMLInputElement;
            if (input.value === '' || input.value.match(/^[0-9]*\.?[0-9]*$/)) {
                this.oddAmount = input.value;
                gameSDKOLD.updateAutoCloseOdds(Number(input.value));
            } else {
                input.value = this.oddAmount || '';
            }
        });
    
        // Adding onBlur event listener to handle auto cashout disable on value 1
        oddInput?.addEventListener('blur', (event) => {
            const input = event.target as HTMLInputElement;
            if (Number(input.value ) === 1) {
                this.autoCashoutStatus = false; 
                gameSDKOLD.updateAutoClose(this.autoCashoutStatus)

                this.switchAutoOnOff(); // Update UI accordingly
            }else  if (Number(input.value ) < 1) {
                gameSDKOLD.updateAutoCloseOdds(1.00)
                this.autoCashoutStatus = false; 
                gameSDKOLD.updateAutoClose(this.autoCashoutStatus)
                this.switchAutoOnOff();
            }
        });
    }
    
    render() {
        const autoCashoutValue = this.autoCashoutStatus ? 'ON' : 'OFF';
        let oddSelector = `
         <div id="oddSelectorContainer" class="odd-selector ">
            <div class="odd-selector-prefix normalOdds nonSelect">
                <div class="item">
                    <span class="fixed-odd"  data-value="1.50">1.5x</span>
                </div>
                <div class="item">
                    <span class="fixed-odd"  data-value="2.00">2x</span>
                </div>
            </div>
            <div class="odd-selector-input nonSelect ">
            <div id="oddSelectorLabel" class="odd-selector-label">
                <span>${getTranslation('auto_close')}</span>
            </div>
            <div  id="inputMinusOdd" class="odd-selector-interactions-minus ">
                <img width="13px" height="14px" src="./assets/icons/minus-icon.svg" />
            </div>

                <input  type="text" id="odd2Input" placeholder=""  autocomplete="off" />

                <div id="inputPlusOdd" class="odd-selector-interactions-plus ">
                 <img width="13px" height="14px" src="./assets/icons/plus-icon.svg" />
                </div>
            </div>

          
            <div class="odd-selector-prefix normalOdds nonSelect">
                <div class="item">
                    <span class="fixed-odd"  data-value="3.00">3x</span>
                </div>
                <div id="autoCashoutContainer" class="item">
                <span class="fixed-odd ${this.autoCashoutStatus ?  "autoCashout-enabled" : "autoCashout-disabled"}" >${autoCashoutValue }</span>
                <div class="${this.autoCashoutStatus ? "dot-auto-enabled" : 'dot-auto'} "></div>
            </div>
            
            </div>
          </div>
        `;

        const container = document.getElementById('oddSelectorContainer'); 
        if (container) container.innerHTML = oddSelector;

        return oddSelector;
    }
}
