import Swal from 'sweetalert2';
import { getTranslatedText, initializeTranslation } from '../../../../helpers/translationHelper';

export interface AutoBetMaxOptions {
  onContinue?: () => void;
  onStop?: () => void;
}

export class AutoBetMaxPopup {
  private static instance: AutoBetMaxPopup;

  private constructor() {
    initializeTranslation();
  }

  public static getInstance(): AutoBetMaxPopup {
    if (!AutoBetMaxPopup.instance) {
      AutoBetMaxPopup.instance = new AutoBetMaxPopup();
    }
    return AutoBetMaxPopup.instance;
  }

  public show(options: AutoBetMaxOptions = {}): void {
    const {
      onContinue = () => {},
      onStop = () => {}
    } = options;

    Swal.fire({
      position: 'top',
      title: getTranslatedText('Are you still there?'),
      html: `
        <div class="auto-bet-max-message">
          <p>${getTranslatedText("We noticed that you haven't cashed out for 5 rounds.")}</p>
          <p class="mt-3" >${getTranslatedText("Do you want to continue?")}</p>
        </div>
        <div class="auto-bet-max-buttons" style="display: flex; gap: 10px; justify-content: center; margin-top: 20px;">
          <button id="autoBetMaxYes" class="custom-confirm-button" style="padding: 10px 30px; border-radius: 4px; border: none; background: #28a745; color: white; cursor: pointer;">${getTranslatedText("Yes")}</button>
          <button id="autoBetMaxNo" class="custom-cancel-button" style="padding: 10px 30px; border-radius: 4px; border: none; background: #dc3545; color: white; cursor: pointer;">${getTranslatedText("No")}</button>
        </div>
      `,
      showConfirmButton: false,
      showCloseButton: true,
      showCancelButton: false,
      background: '#1A1A1C',
      color: '#fff',
      allowOutsideClick: false,
      allowEscapeKey: false,
      showClass: {
        popup: 'animate__animated animate__fadeInUp'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOutDown'
      },
      customClass: {
        popup: 'custom-error-popup',
        title: 'custom-error-title',
      },
      didOpen: () => {
        const yesBtn = document.getElementById('autoBetMaxYes');
        const noBtn = document.getElementById('autoBetMaxNo');

        yesBtn?.addEventListener('click', () => {
          Swal.close();
          onContinue();
        });

        noBtn?.addEventListener('click', () => {
          Swal.close();
          onStop();
        });
      }
    });
  }
}

export const showAutoBetMaxConsecutiveLossesReachedPopup = (options?: AutoBetMaxOptions) => {
  AutoBetMaxPopup.getInstance().show(options);
};
