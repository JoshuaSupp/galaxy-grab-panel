import Toastify from 'toastify-js';
// import "toastify-js/src/toastify.css";

export const showYouWonToast = (winAmount: number, currency: string, multiplier?: number) => {
    console.log("showYouWonToast", winAmount, currency, multiplier);
    const multiplierHtml = multiplier ? `<div class="toast-multiplier">${multiplier.toFixed(2)}x</div>` : '';
    
    const htmlContent = `
        <div class="toast-content">
            <div class="toast-left">
                <div class="toast-title">You have cashed out!</div>
                ${multiplierHtml}
            </div>
            <div class="toast-right">
                <div class="toast-win-pill">
                    <span class="toast-win-label">Win ${currency}</span>
                    <span class="toast-win-amount">${winAmount.toFixed(2)}</span>
                </div>
            </div>
        </div>
    `;

    Toastify({
        text: htmlContent,
        duration: 1800,
        close: true,
        gravity: "top", 
        position: "center", 
        stopOnFocus: false, 
        className: "you-won-toast",
        escapeMarkup: false,
        selector: "toast-wrapper", 
    }).showToast();
}
