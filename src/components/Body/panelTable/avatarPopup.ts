import { gameSDKV2 } from "../../../websocket";
import { storeClass } from "../../../classes/GamePlay";
import { initializeTranslation, getTranslatedText } from "../../../helpers/translationHelper";
export class AvatarPopup {
  private backdropEl: HTMLElement | null = null;
  private modalEl: HTMLElement | null = null;
  private mounted = false;
  private readonly avatarIds = Array.from({ length: 10 }, (_, i) => i ); // 0..10

  constructor () {
    initializeTranslation();
  }

  mount(container: HTMLElement = document.body) {
    if (this.mounted || !container) return;
    const wrapper = document.createElement("div");
    wrapper.innerHTML = this.template();

    this.backdropEl = wrapper.querySelector(".avatar-popup-backdrop") as HTMLElement;
    this.modalEl = wrapper.querySelector(".avatar-popup-modal") as HTMLElement;

    const closeBtns = wrapper.querySelectorAll<HTMLButtonElement>(".avatar-close-btn");
    closeBtns.forEach(btn => btn.addEventListener("click", () => this.hide()));
    this.backdropEl?.addEventListener("click", (e) => {
      if (e.target === this.backdropEl) this.hide();
    });

    wrapper.querySelectorAll<HTMLButtonElement>(".avatar-item").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const avatar = btn.dataset.id || "";
        const alias = this.getAlias();
        try {
          await gameSDKV2.updateUserInfo({ userAlias: alias, avatar });
          storeClass.setPlayerUsername({ userAlias: alias, avatar });
          this.hide();
          document.dispatchEvent(new CustomEvent("USER_AVATAR_UPDATED", { detail: { avatar: avatar } }));
        } catch (err) {
          console.error("Failed to update avatar", err);
        }
      });
    });

    container.appendChild(wrapper);
    this.mounted = true;
  }

  show() {
    if (!this.mounted) this.mount();
    this.lockBackground();
    this.backdropEl?.classList.remove("hide");
  }

  hide() {
    this.unlockBackground();
    this.backdropEl?.classList.add("hide");
  }

  private lockBackground() {
    document.getElementById("gamePlayBodyMain")?.classList.add("avatar-locked");
  }

  private unlockBackground() {
    document.getElementById("gamePlayBodyMain")?.classList.remove("avatar-locked");
  }

  private getAlias(): string {
    const player = storeClass.getPlayer?.() || {};
    return player.username || "";
  }

  private template(): string {
    const grid = this.avatarIds.map((id) => `
      <button class="avatar-item" data-id="${id}" aria-label="Avatar ${id}">
        <img src="./assets/icons/avatars/${id}.jpg" alt="Avatar ${id}" />
      </button>
    `).join("");

    return `
      <div class="avatar-popup-backdrop hide">
        <div class="avatar-popup-modal" role="dialog" aria-modal="true">
          <div class="avatar-popup-header">
            <span class="avatar-title">${getTranslatedText("Change Avatar")}</span>
          </div>
          <div class="avatar-popup-body">
            <div class="avatar-grid">${grid}</div>
          </div>
          <div class="avatar-popup-footer">
            <button class="avatar-close-btn">${getTranslatedText("Close")}</button>
          </div>
        </div>
      </div>
    `;
  }
}