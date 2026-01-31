import { gameSDKV2 } from "../../../websocket";
import { storeClass } from "../../../classes/GamePlay";
import { initializeTranslation, getTranslatedText } from "../../../helpers/translationHelper";
import { SoundService } from "../../../services/soundService";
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
    closeBtns.forEach(btn => btn.addEventListener("click", () => {
      SoundService.getInstance().playTabSwitchSound();
      this.hide();
    }));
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

    const bodyEl = wrapper.querySelector(".avatar-popup-body") as HTMLElement;
    if (bodyEl) {
      this.enableDragScroll(bodyEl);
    }

    const loader = wrapper.querySelector('.avatar-loader') as HTMLElement;
    const gridEl = wrapper.querySelector('.avatar-grid') as HTMLElement;
    if (loader) loader.style.display = 'flex';
    if (gridEl) gridEl.style.display = 'none';

    container.appendChild(wrapper);
    this.mounted = true;
  }

  private enableDragScroll(element: HTMLElement) {
    let isDown = false;
    let startX: number;
    let startY: number;
    let scrollTop: number;
    let scrollLeft: number;
    let hasMoved = false;

    element.addEventListener("mousedown", (e) => {
      isDown = true;
      hasMoved = false;
      element.classList.add("active");
      startX = e.pageX - element.offsetLeft;
      startY = e.pageY - element.offsetTop;
      scrollLeft = element.scrollLeft;
      scrollTop = element.scrollTop;
      element.style.cursor = "grabbing";
    });

    element.addEventListener("mouseleave", () => {
      isDown = false;
      element.classList.remove("active");
      element.style.cursor = "grab";
    });

    element.addEventListener("mouseup", () => {
      isDown = false;
      element.classList.remove("active");
      element.style.cursor = "grab";
    });

    element.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - element.offsetLeft;
      const y = e.pageY - element.offsetTop;
      const walkX = (x - startX) * 1; 
      const walkY = (y - startY) * 1;
      
      if (Math.abs(walkX) > 5 || Math.abs(walkY) > 5) {
          hasMoved = true;
      }

      element.scrollLeft = scrollLeft - walkX;
      element.scrollTop = scrollTop - walkY;
    });

    element.addEventListener("click", (e) => {
        if (hasMoved) {
            e.preventDefault();
            e.stopPropagation();
            hasMoved = false;
        }
    }, true);

    element.style.cursor = "grab";
  }

  show() {
    if (!this.mounted) this.mount();
    const loader = this.backdropEl?.querySelector('.avatar-loader') as HTMLElement;
    const gridEl = this.backdropEl?.querySelector('.avatar-grid') as HTMLElement;
    if (loader) loader.style.display = 'flex';
    if (gridEl) gridEl.style.display = 'none';

    this.lockBackground();
    this.backdropEl?.offsetHeight; 
    this.backdropEl?.classList.remove("avatar-popup-hidden");
    const bodyEl = this.backdropEl?.querySelector(".avatar-popup-body");
    if (bodyEl) {
      bodyEl.scrollTop = 0;
    }
    this.preloadImages().then(() => {
        if (loader) loader.style.display = 'none';
        if (gridEl) gridEl.style.display = '';
    });
  }

  private async preloadImages(): Promise<void> {
      await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 10)));
      const images = this.backdropEl?.querySelectorAll('.avatar-grid img');
      if (!images || images.length === 0) return;
      const imagePromises = Array.from(images).map(img => {
        const image = img as HTMLImageElement;
        if (image.dataset.src && !image.getAttribute('src')) {
            image.src = image.dataset.src;
        }
        if (image.complete) return Promise.resolve();
        return new Promise(resolve => {
          image.onload = resolve;
          image.onerror = resolve;
        });
      });
      const minLoadTime = new Promise(resolve => setTimeout(resolve, 10));
      await Promise.all([...imagePromises, minLoadTime]);
  }

  hide() {
    this.unlockBackground();
    this.backdropEl?.classList.add("avatar-popup-hidden");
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
        <img data-src="./assets/icons/avatars/${id}.webp" alt="Avatar ${id}" />
      </button>
    `).join("");

    return `
      <div id="avatar-popup-backdrop" class="avatar-popup-backdrop avatar-popup-hidden">
        <div class="avatar-popup-modal" role="dialog" aria-modal="true">
          <div class="avatar-popup-header">
            <span class="avatar-title">${getTranslatedText("Change Avatar")}</span>
          </div>
          <div class="avatar-popup-body">
            <div class="avatar-loader" style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%; min-height: 120px;">
               <div class="avatar-loading-text" style="margin-top: 12px; color: #fff; font-size: 14px;">
                 ${getTranslatedText("Loading avatars...")}<span class="loading-dots"></span>
               </div>
            </div>
            <div class="avatar-grid" style="display: none;">${grid}</div>
          </div>
          <div class="avatar-popup-footer">
            <button class="avatar-close-btn">${getTranslatedText("Close")}</button>
          </div>
        </div>
      </div>
    `;
  }
}