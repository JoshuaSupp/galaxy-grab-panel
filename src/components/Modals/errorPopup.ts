import { isRtl as gameRtl } from "../../helpers/helper";

export interface ErrorPopupOptions {
  title?: string;
  message?: string;
  buttonText?: string;
  onReload?: () => void;
  iconSrc?: string;
  iconSize?: number;
}

export class ErrorPopup {
  private static instance: ErrorPopup;
  private popupElement: HTMLElement | null = null;
  private static readonly RELOAD_ICON_DATA_URL = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTMzLjA1MjYgMTkuOTg1QzMyLjEwNjQgMTkuOTkzNCAzMS4zMTEzIDIwLjY5ODMgMzEuMTg5NiAyMS42MzY3QzMwLjI4ODEgMjcuNzk1OSAyNC41NjQyIDMyLjA1ODIgMTguNDA1IDMxLjE1NjdDMTIuMjQ1NyAzMC4yNTUyIDcuOTgzNDQgMjQuNTMxNCA4Ljg4NDkyIDE4LjM3MjFDOS43ODYzOSAxMi4yMTI5IDE1LjUxMDMgNy45NTA1OSAyMS42Njk1IDguODUyMDdDMjMuNzY5IDkuMTU5MzQgMjUuNzM5MSAxMC4wNTMgMjcuMzUzMyAxMS40MzAzTDI1LjkzOTQgMTIuODQ0M0MyNS40NTA4IDEzLjMzMjkgMjUuNDUwOSAxNC4xMjUyIDI1LjkzOTYgMTQuNjEzOEMyNi4xNzUxIDE0Ljg0OTIgMjYuNDk0NyAxNC45ODEgMjYuODI3NyAxNC45ODAxSDMyLjU2NTlDMzMuMjU2OSAxNC45ODAxIDMzLjgxNzEgMTQuNDE5OSAzMy44MTcxIDEzLjcyODlWNy45OTA3MUMzMy44MTY5IDcuMjk5NjggMzMuMjU2NiA2LjczOTYxIDMyLjU2NTYgNi43Mzk3M0MzMi4yMzM5IDYuNzM5NzkgMzEuOTE1OCA2Ljg3MTU4IDMxLjY4MTIgNy4xMDYwN0wzMC4wMTQ2IDguNzcyNzFDMjMuODE0IDMuMjc5MTYgMTQuMzM0IDMuODUyMzEgOC44NDAzNCAxMC4wNTNDMy4zNDY3NCAxNi4yNTM2IDMuOTIgMjUuNzMzNyAxMC4xMjA2IDMxLjIyNzNDMTYuMzIxMiAzNi43MjA5IDI1LjgwMTMgMzYuMTQ3NyAzMS4yOTQ4IDI5Ljk0N0MzMy4yMjg3IDI3Ljc2NDIgMzQuNDg0NCAyNS4wNjUgMzQuOTA4MiAyMi4xNzk3QzM1LjA3NDEgMjEuMTQ2NyAzNC4zNzExIDIwLjE3NDggMzMuMzM4MSAyMC4wMDlDMzMuMjQzNyAxOS45OTM4IDMzLjE0ODMgMTkuOTg1OCAzMy4wNTI2IDE5Ljk4NVoiIGZpbGw9IiNGRDYzMDIiLz4KPC9zdmc+';

  private constructor() {}

  public static getInstance(): ErrorPopup {
    if (!ErrorPopup.instance) {
      ErrorPopup.instance = new ErrorPopup();
    }
    return ErrorPopup.instance;
  }

  public showReloadPopup(options: ErrorPopupOptions = {}): void {
    const {
      title = 'Session Expired!',
      message = 'Please reload the page to continue.',
      buttonText = 'Reload',
      onReload = () => window.location.reload(),
      iconSrc = ErrorPopup.RELOAD_ICON_DATA_URL,
      iconSize = 35
    } = options;

    // Remove existing popup if any
    this.hidePopup();

    // Create popup HTML
    const popupHTML = `
      <div id="error-popup-backdrop" class="error-popup-backdrop ${gameRtl ? 'rtl-font' : 'ltr-font'}" dir="${gameRtl ? "rtl" : "ltr"}" style="
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        width: 100vw;
        height: 100dvh;
        background-color: rgba(0, 0, 0, 0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 99999;
        font-family: Arial, sans-serif;
      ">
        <div id="error-popup-content" style="
          background: linear-gradient(180deg, rgb(0 0 0 / 80%) 64.67%, rgb(79 69 69 / 87%) 100%);
          border-radius: 12px;
          border: 1px solid #ffffff;
          padding: 30px;
          max-width: 400px;
          width: 90%;
          text-align: center;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
          animation: errorPopupFadeIn 0.3s ease-out;
        ">
          <div style="
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 16px;
            color: #FD6302;
          ">
            ${title}
          </div>
          <div style="
            font-size: 16px;
            margin-bottom: 24px;
            color: #666;
            line-height: 1.5;
          ">
            ${message}
          </div>
          <button id="error-popup-reload-btn" style="
            background: transparent;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 6px;
            font-size: 16px;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            margin: 0 auto;
            transition: all 0.3s ease;
          " onmouseover="this.style.background='rgba(255,255,255,0.1);" onmouseout="this.style.background='transparent';">
            <img src="${iconSrc}" alt="reload" style="width: ${iconSize}px; height: ${iconSize}px; display: inline-block; animation: reloadIconRotate 1s linear infinite;" />
            ${buttonText}
          </button>
        </div>
      </div>
    `;

    // Add CSS animation if not already added
    if (!document.getElementById('error-popup-styles')) {
      const style = document.createElement('style');
      style.id = 'error-popup-styles';
      style.textContent = `
        @keyframes errorPopupFadeIn {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        
        @keyframes reloadIconRotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        
        .reload-icon-spin {
          animation: reloadIconRotate 1s linear infinite;
        }
      `;
      document.head.appendChild(style);
    }

    // Create and append popup
    this.popupElement = document.createElement('div');
    this.popupElement.innerHTML = popupHTML;
    document.body.appendChild(this.popupElement);

    // Add event listener to reload button
    const reloadButton = document.getElementById('error-popup-reload-btn');
    if (reloadButton) {
      reloadButton.addEventListener('click', onReload);
    }

    // Prevent background scrolling
    document.body.style.overflow = 'hidden';
  }

  public hidePopup(): void {
    if (this.popupElement) {
      document.body.removeChild(this.popupElement);
      this.popupElement = null;
    }
    
    // Restore background scrolling
    document.body.style.overflow = '';
  }
}

// Export convenience function
export const showErrorReloadPopup = (options?: ErrorPopupOptions) => {
  ErrorPopup.getInstance().showReloadPopup(options);
};

export const hideErrorPopup = () => {
  ErrorPopup.getInstance().hidePopup();
};