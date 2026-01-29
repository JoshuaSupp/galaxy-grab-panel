import Toastify from 'toastify-js';
import { getTranslatedText, initializeTranslation } from '../../helpers/translationHelper';
// import "toastify-js/src/toastify.css";

export const showYouWonToast = (winAmount: number, currency: string, multiplier?: number) => {
    initializeTranslation();
    console.log("showYouWonToast", winAmount, currency, multiplier);
    const multiplierHtml = multiplier ? `<div class="toast-multiplier">${multiplier.toFixed(2)}x</div>` : '';
    
    const closeBtnId = `toast-close-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    const htmlContent = `
        <div class="toast-content">
            <div class="toast-left">
                <div class="toast-title">${getTranslatedText("You have cashed out!")}</div>
                ${multiplierHtml}
            </div>
            <div class="toast-right">
                <div class="toast-win-pill">
                    <span class="toast-win-label">${getTranslatedText("Win")} ${currency}</span>
                    <span class="toast-win-amount">${winAmount.toFixed(2)}</span>
                </div>
            </div>
            <button id="${closeBtnId}" class="toast-close-custom" type="button" aria-label="Close">
                <img src="./assets/icons/hamburger-close-icon.svg" alt="Close" />
            </button>
        </div>
    `;

    const toast = Toastify({
        text: htmlContent,
        duration: 2500,
        close: false,
        gravity: "top", 
        position: "center", 
        stopOnFocus: false, 
        className: "you-won-toast",
        escapeMarkup: false,
        selector: "toast-wrapper", 
    }).showToast();

    setTimeout(() => {
        const closeBtn = document.getElementById(closeBtnId);
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const toastElement = toast as unknown as Element;
                if (toastElement && typeof toastElement.remove === 'function') {
                    toastElement.remove();
                } else {
                    const closestToast = closeBtn.closest('.you-won-toast');
                    if (closestToast) {
                        closestToast.remove();
                    }
                }
            });
        }
    }, 100);
}
