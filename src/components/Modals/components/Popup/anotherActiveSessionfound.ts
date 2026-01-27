import Swal from 'sweetalert2';
import { isRtl as gameRtl } from "../../../../helpers/helper";
import { getTranslatedText, initializeTranslation } from "../../../../helpers/translationHelper";

export interface ErrorPopupOptions {
  title?: string;
  message?: string;
  buttonText?: string;
  onReload?: () => void;
  iconSrc?: string;
  iconSize?: number;
}

export class AnotherActiveSessionFoundPopup {
  private static instance: AnotherActiveSessionFoundPopup;
  private static readonly RELOAD_ICON_DATA_URL = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTMzLjA1MjYgMTkuOTg1QzMyLjEwNjQgMTkuOTkzNCAzMS4zMTEzIDIwLjY5ODMgMzEuMTg5NiAyMS42MzY3QzMwLjI4ODEgMjcuNzk1OSAyNC41NjQyIDMyLjA1ODIgMTguNDA1IDMxLjE1NjdDMTIuMjQ1NyAzMC4yNTUyIDcuOTgzNDQgMjQuNTMxNCA4Ljg4NDkyIDE4LjM3MjFDOS43ODYzOSAxMi4yMTI5IDE1LjUxMDMgNy45NTA1OSAyMS42Njk1IDguODUyMDdDMjMuNzY5IDkuMTU5MzQgMjUuNzM5MSAxMC4wNTMgMjcuMzUzMyAxMS40MzAzTDI1LjkzOTQgMTIuODQ0M0MyNS40NTA4IDEzLjMzMjkgMjUuNDUwOSAxNC4xMjUyIDI1LjkzOTYgMTQuNjEzOEMyNi4xNzUxIDE0Ljg0OTIgMjYuNDk0NyAxNC45ODEgMjYuODI3NyAxNC45ODAxSDMyLjU2NTlDMzMuMjU2OSAxNC45ODAxIDMzLjgxNzEgMTkuNDE5OSAzMy4wMTcxIDEzLjcyODlWNy45OTA3MUMzMy44MTY5IDcuMjk5NjggMzMuMjU2NiA2LjczOTYxIDMyLjU2NTYgNi43Mzk3MUMzMy4yMzM5IDYuNzM5NzkgMzEuOTE1OCA2Ljg3MTU4IDMxLjY4MTIgNy4xMDYwN0wzMC4wMTQ2IDguNzcyNzFDMjMuODE0IDMuMjc5MTYgMTQuMzM0IDMuODUyMzEgOC44NDAzNCAxMC4wNTNDMy4zNDY3NCAxNi4yNTM2IDMuOTIgMjUuNzMzNyAxMC4xMjA2IDMxLjIyNzNDMTYuMzIxMiAzNi43MjA5IDI1LjgwMTMgMzYuMTQ3NyAzMS4yOTQ4IDI5Ljk0N0MzMy4yMjg3IDI3Ljc2NDIgMzQuNDg0NCAyNS4wNjUgMzQuOTA4MiAyMi4xNzk3QzM1LjA3NDEgMjEuMTQ2NyAzNC4zNzExIDIwLjE3NDggMzMuMzM4MSAyMC4wMDlDMzMuMjQzNyAxOS45OTM4IDMzLjE0ODMgMTkuOTg1OCAzMy4wNTI2IDE5Ljk4NVoiIGZpbGw9IiNGRDYzMDIiLz4KPC9zdmc+';

  private constructor() {
    initializeTranslation();
  }

  public static getInstance(): AnotherActiveSessionFoundPopup {
    if (!AnotherActiveSessionFoundPopup.instance) {
      AnotherActiveSessionFoundPopup.instance = new AnotherActiveSessionFoundPopup();
    }
    return AnotherActiveSessionFoundPopup.instance;
  }

  public showReloadPopup(options: ErrorPopupOptions = {}): void {
    const {
      title = getTranslatedText('Error'),
      message = getTranslatedText('Another active session found'),
      buttonText = getTranslatedText('Reload'),
      onReload = () => window.location.reload(),
      iconSrc = AnotherActiveSessionFoundPopup.RELOAD_ICON_DATA_URL,
      iconSize = 35
    } = options;

    Swal.fire({
      position: 'top', 
      title: title,
      html: message,
      confirmButtonText: `
        <img src="${iconSrc}" class="reload-icon-spin" style="width: ${iconSize}px; height: ${iconSize}px; margin-right: 8px; vertical-align: middle;">
        ${buttonText}
      `,
      showCancelButton: false,
      showDenyButton: false,
      showCloseButton: true,
      background: '#1A1A1C',
      color: '#fff',
      showClass: {
        popup: 'animate__animated animate__fadeInUp'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOutDown'
      },
      customClass: {
        popup: 'custom-error-popup',
        title: 'custom-error-title',
        htmlContainer: 'custom-error-message',
        confirmButton: 'custom-error-button',
      },
      heightAuto: false,
      buttonsStyling: false, // Important to use our own button styles
      didOpen: () => {
         // Add spin animation style for the icon
         if (!document.getElementById('error-popup-icon-style')) {
           const style = document.createElement('style');
           style.id = 'error-popup-icon-style';
           style.innerHTML = `
             @keyframes spin { 100% { transform: rotate(360deg); } }
             .reload-icon-spin { animation: spin 1s linear infinite; }
           `;
           document.head.appendChild(style);
         }
      }
    }).then((result) => {
      if (result.isConfirmed) {
        onReload();
      } else if (result.dismiss === Swal.DismissReason.close) {
        window.location.reload();
      }
    });
  }

  public hidePopup(): void {
    Swal.close();
    window.location.reload();
  }
}

// Export convenience function
export const showAnotherActiveSessionPopup = (options?: ErrorPopupOptions) => {
  AnotherActiveSessionFoundPopup.getInstance().showReloadPopup(options);
};

export const hideAnotherActiveSessionPopup = () => {
  AnotherActiveSessionFoundPopup.getInstance().hidePopup();
};
