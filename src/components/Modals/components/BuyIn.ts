import { storeClass } from "../../../classes/GamePlay";
import { getTranslation } from "../../../helpers/helper";
import { gameSDKV2 } from "../../../websocket";

export const buyInContent = () => {
    const buyInConfig = storeClass.getBuyInConfig();
    const config = storeClass.getConfig();
    return `
        <div id="nickname-container">
            <div class="buy-in-balance">
                <div class="buy-in-balance-section">
                    <img src="./assets/icons/coins.svg"  alt="icon" />
                    <span>${getTranslation("your_balance")}:</span>
                </div>
                <div class="buy-in-player-balance">
                  <span>${config?.currency?.currencyCode} ${buyInConfig?.max}</span>
                </div>
            </div>
            
            <div class="nickname-label" style="padding: 0 4px;">
                <span>${getTranslation("balance_to_move")}</span>
            </div>
            <div id="nickname-input">
                <form id="nicknameForm" class="buyIn-form" novalidate dir="ltr">
                    <input id="buyInInput" class="buyInInput" type="text" inputmode="decimal" placeholder="${getTranslation('enter_amount')}" min="${buyInConfig?.min}" max="${buyInConfig?.max}" />
                    <div id="buyInInputMax">Max</div>
                  
                </form>
            </div>
            <div class="transfer-policy"> 
                <span> ${getTranslation("transfer_policy")}</span>
            </div>
            <div class="buyInBtn nickname-button disabled">
                ${getTranslation("Transfer")}
            </div>
        </div>
    `;
};

export const handleBuyInModal = () => {
    const nicknameButton = document.querySelector('.buyInBtn');
    const buyInInput = document.querySelector('#buyInInput') as HTMLInputElement;
    const buyInInputMax = document.querySelector('#buyInInputMax');
    const validateAndAdjustInput = () => {
        const valueStr = buyInInput.value.trim();
        if (valueStr === '') {
            buyInInput.style.borderColor = 'initial';
            nicknameButton.classList.add('disabled');
            return;
        }

        let value = parseFloat(valueStr);
        const min = parseFloat(buyInInput.min);
        const max = parseFloat(buyInInput.max);

        if (isNaN(value)) {
            buyInInput.style.borderColor = 'red';
            nicknameButton.classList.add('disabled');
        } else if (value < min) {
            buyInInput.style.borderColor = 'red';
            nicknameButton.classList.add('disabled');
        } else if (value > max) {
            buyInInput.value = max.toFixed(3); // Automatically correct the value to the maximum allowed
            buyInInput.style.borderColor = 'red';
            nicknameButton.classList.add('disabled');
        } else {
            value = Math.round(value * 1000) / 1000; // Limit to 3 decimal places if present
            buyInInput.value = value.toString();
            buyInInput.style.borderColor = 'initial';
            nicknameButton.classList.remove('disabled');
        }
    };

    buyInInput.addEventListener('input', () => {
        // Allow only numbers with optional decimal places (up to 3)
        const validInput = buyInInput.value.match(/^\d*\.?\d{0,2}$/);
        if (!validInput) {
            buyInInput.value = buyInInput.value.slice(0, -1);
        } else {
            validateAndAdjustInput(); // Apply validation as the user types
        }
    });
    buyInInputMax?.addEventListener('click', () => {
        buyInInput.value = buyInInput.max;
        validateAndAdjustInput();
    });
    const nicknameForm = document.getElementById('nicknameForm');
    nicknameForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!nicknameButton.classList.contains('disabled')) {
            gameSDKV2.buyIn({ amount: parseFloat(buyInInput.value) });
            nicknameButton.classList.add('disabled');
        }
    });

    nicknameButton?.addEventListener('click', () => {
        if (!nicknameButton.classList.contains('disabled')) {
            gameSDKV2.buyIn({ amount: parseFloat(buyInInput.value) });
            nicknameButton.classList.add('disabled');
        }
    });
};
