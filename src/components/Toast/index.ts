import { showErrorReloadPopup } from "../Modals/components/Popup/sesionExpirederrorPopup";
import { showErrorReloadPopup as showNetworkLostPopup } from "../Modals/components/Popup/networkLostPopup";
import { getTranslatedText, initializeTranslation } from "../../helpers/translationHelper";
export interface ToastOptions {
  message: string;
  type?: 'error' | 'success' | 'warning' | 'info';
  duration?: number;
  dismissible?: boolean;
}

export class ToastNotification {
  private static instance: ToastNotification;
  private toastContainer: HTMLElement | null = null;
  private activeToasts: Set<HTMLElement> = new Set();
  private recentMessages: Map<string, number> = new Map();
  private readonly DUPLICATE_THRESHOLD = 3000; 

  private constructor() {
    this.createToastContainer();
    initializeTranslation();
  }

  public static getInstance(): ToastNotification {
    if (!ToastNotification.instance) {
      ToastNotification.instance = new ToastNotification();
    }
    return ToastNotification.instance;
  }

  private createToastContainer(): void {
    if (this.toastContainer) return;

    this.toastContainer = document.createElement('div');
    this.toastContainer.id = 'toast-container';
    this.toastContainer.className = 'toast-container';
    document.body.appendChild(this.toastContainer);
  }

  public show(options: ToastOptions): void {
    const {
      message,
      type = 'info',
      duration = 5000,
      dismissible = true
    } = options;

    const toast = this.createToastElement(message, type, dismissible);
    
    if (this.toastContainer) {
      this.toastContainer.appendChild(toast);
      this.activeToasts.add(toast);

      // Trigger animation
      setTimeout(() => {
        toast.classList.add('toast-show');
      }, 10);

      // Auto dismiss
      if (duration > 0) {
        setTimeout(() => {
          this.dismiss(toast);
        }, duration);
      }
    }
  }

  private createToastElement(message: string, type: string, dismissible: boolean): HTMLElement {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const iconMap = {
      error: '⚠️',
      success: '✅',
      warning: '⚠️',
      info: 'ℹ️'
    };

    toast.innerHTML = `
      <div class="toast-content">
        <span class="toast-icon">${iconMap[type as keyof typeof iconMap] || iconMap.info}</span>
        <span class="toast-message">${message}</span>
        ${dismissible ? '<button class="toast-close" aria-label="Close">&times;</button>' : ''}
      </div>
    `;

    if (dismissible) {
      const closeBtn = toast.querySelector('.toast-close');
      closeBtn?.addEventListener('click', () => {
        this.dismiss(toast);
      });
    }

    return toast;
  }

  private dismiss(toast: HTMLElement): void {
    if (!this.activeToasts.has(toast)) return;

    toast.classList.add('toast-hide');
    
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
      this.activeToasts.delete(toast);
    }, 300);
  }

  public showError(message: string, duration?: number): void {
    this.show({ message, type: 'error', duration });
  }

  public showSuccess(message: string, duration?: number): void {
    this.show({ message, type: 'success', duration });
  }

  public showWarning(message: string, duration?: number): void {
    this.show({ message, type: 'warning', duration });
  }

  public showInfo(message: string, duration?: number): void {
    this.show({ message, type: 'info', duration });
  }

  public showServiceError(originalError?: string | any, duration?: number): void {
    //todo
    //alert('Error message: '+JSON.stringify(originalError));
    console.log('originalError', originalError);
    let errorMessage = getTranslatedText('Connection Error! Please try again.');
    if (originalError && typeof originalError === 'object') {
      if (originalError.message === 'Token validation failed') {
        errorMessage = getTranslatedText('Authentication failed');
      } else if (originalError.code == "BET_AMOUNT_NOT_IN_LIMIT"){
        errorMessage = getTranslatedText('Bet amount not in limit!');
      } else if (originalError.code == "PREVIOUS_BET_NOT_COMPLETED"){
        errorMessage = getTranslatedText('Previous bet not completed!');
        return;
      } else if (originalError == "NO_PLACED_BET_FOUND"){
        errorMessage = getTranslatedText('No placed bet found!');
        return;
      } else if (originalError == "NO_RUNNING_ROUND_FOUND") {
        return
      } else if (originalError.message === 'INVALID_GAME_ID') {
        errorMessage = getTranslatedText('Invalid bet! Game session expired. Please refresh and try again.');
      } else if (originalError.message === 'User already connected') {
        errorMessage = getTranslatedText('User Already Connected! Please try again.');
      } else if (originalError.message === "Roulette transaction failed"){
        errorMessage = getTranslatedText('Bet is already placed!');
      } else if (originalError.message == "Crash transaction failed"){
          errorMessage = getTranslatedText('Bet failed!');
      } else if (originalError.message == "Crash cashout bet failed"){
          errorMessage = getTranslatedText('Cashout failed!');
          return;
      } else if (originalError.message == "Crash cancel bet failed"){
          errorMessage = getTranslatedText('Bet cancel failed!');
          return;
      } else if (originalError.code == "OPERATOR_TOKEN_INVALID"){
        this.showReloadPopup(getTranslatedText('Session Expired!'), getTranslatedText('Your session has expired due to inactivity. Please reload the page to continue.'), getTranslatedText('Reload'));
        return
      }
       else if (originalError.code == "OPERATION_FAILED"){
        errorMessage = getTranslatedText('Bet failed!');
      } else if(originalError.message == "ANOTHER_ACTIVE_SESSION_FOUND"){
        //this.showReloadPopup(getTranslatedText('Session Expired!'), getTranslatedText('Your session has expired due to inactivity. Please reload the page to continue.'), getTranslatedText('Reload'));
        return;
      }  else if(originalError.code == "AUTO_BET_MAX_CONSECUTIVE_LOSSES_REACHED"){
        return;
      } else if(originalError.code == "AUTO_BET_ALREADY_IN_PROGRESS"){
        return;
      } 
      else if (originalError.code == "INTERNAL_SERVER_ERROR"){
        errorMessage = getTranslatedText('Stage Timeout! Please try again.');
      } else if (originalError.message) {
        errorMessage = originalError.message;
      } else if (originalError.status == false ){
        this.showReloadPopup(getTranslatedText('Session Expired!'), getTranslatedText('Your session has expired due to inactivity. Please reload the page to continue.'), getTranslatedText('Reload'));
        return;
      }
    } else if (typeof originalError === 'string') {
      if (originalError === 'INVALID_GAME_ID') {
        errorMessage = getTranslatedText('Invalid bet! Game session expired. Please refresh and try again.');
      } else {
        errorMessage = originalError;
        this.showReloadPopup(getTranslatedText('Session Expired!'), getTranslatedText('Your session has expired. Please reload the page to continue.'), getTranslatedText('Reload'));
        return;
      }
    }
    
    if (document.querySelector('.custom-insufficient-popup') && errorMessage === getTranslatedText('Connection Error! Please try again.')) {
      return;
    }

    const messageKey = errorMessage;
    const now = Date.now();
    const lastShown = this.recentMessages.get(messageKey);
    
    if (lastShown && (now - lastShown) < this.DUPLICATE_THRESHOLD) {
      console.log('[ToastNotification] Duplicate error message suppressed:', errorMessage);
      return; 
    }
    this.recentMessages.set(messageKey, now);
    this.cleanupOldMessages(now);
    this.show({ 
      message: errorMessage, 
      type: 'error', 
      duration: duration || 7000 
    });
  }

  private cleanupOldMessages(currentTime: number): void {
    const entries = Array.from(this.recentMessages.entries());
    for (let i = 0; i < entries.length; i++) {
      const [message, timestamp] = entries[i];
      if (currentTime - timestamp > this.DUPLICATE_THRESHOLD) {
        this.recentMessages.delete(message);
      }
    }
  }

  /**
   * Shows a reload popup modal for session expired scenarios
   */
  public showReloadPopup(title: string = 'Session Expired!', message: string = 'Please reload the page to continue.', buttonText: string = 'Reload'): void {
    showErrorReloadPopup({
      title,
      message,
      buttonText,
      onReload: () => window.location.reload()
    });
  }

  /**
   * Shows a network lost toast message
   */
  public showNetworkLost(message: string | any, duration?: number): void {
    let displayMessage = message;
    
    if (typeof message === 'object' && message !== null) {
      displayMessage = message.message || message.reason || getTranslatedText('The Network Connection Lost');
    }

    showNetworkLostPopup({
      message: displayMessage,
      title: getTranslatedText('ERROR'),
      buttonText: getTranslatedText('Reload')
    });
  }

  public clearAll(): void {
    this.activeToasts.forEach(toast => {
      this.dismiss(toast);
    });
  }
}

// Export convenience functions
export const showToast = (options: ToastOptions) => {
  ToastNotification.getInstance().show(options);
};

export const showErrorToast = (message: string, duration?: number) => {
  ToastNotification.getInstance().showError(message, duration);
};

export const showSuccessToast = (message: string, duration?: number) => {
  ToastNotification.getInstance().showSuccess(message, duration);
};

export const showWarningToast = (message: string, duration?: number) => {
  ToastNotification.getInstance().showWarning(message, duration);
};

export const showInfoToast = (message: string, duration?: number) => {
  ToastNotification.getInstance().showInfo(message, duration);
};

export const showServiceErrorToast = (originalError?: string, duration?: number) => {
  ToastNotification.getInstance().showServiceError(originalError, duration);
};

export const showNetworkLostToast = (message: string | any, time?: number) => {
  ToastNotification.getInstance().showNetworkLost(message, time);
};