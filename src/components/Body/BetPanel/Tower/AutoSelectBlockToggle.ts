import { getTranslation } from "../../../../helpers/helper";
import { gamePlayComponent } from "../../index";
import { updatePanelHeight } from "../panelHeightManager";

export class AutoGenerateBlocksToggle {
  private checked: boolean;
  private id: string;
  private label: string;
  private onChange?: (checked: boolean) => void;

  constructor(options?: { id?: string; label?: string; checked?: boolean }) {
    this.id = options?.id ?? "autoGenerateBlocksToggle";
    this.label = options?.label ?? getTranslation("Auto Select Blocks");
    this.checked = options?.checked ?? true; 
  }

  setOnChange(callback: (checked: boolean) => void) {
    this.onChange = callback;
  }

  setChecked(checked: boolean) {
    this.checked = checked;
    const root = document.getElementById(this.id);
    const input = root?.querySelector("input[type='checkbox']") as HTMLInputElement | null;
    const switchEl = root?.querySelector(".toggle-switch") as HTMLElement | null;

    if (input) input.checked = checked;
    if (switchEl) {
      if (checked) switchEl.classList.add("on");
      else switchEl.classList.remove("on");
      const text = switchEl.querySelector(".toggle-state-text") as HTMLElement | null;
      if (text) text.textContent = checked ? "ON" : "OFF";
    }
  }

  getChecked() {
    return this.checked;
  }

  // Add method to sync from DOM
  syncFromDOM() {
    const root = document.getElementById(this.id);
    const input = root?.querySelector("input[type='checkbox']") as HTMLInputElement | null;
    if (input) {
      this.checked = input.checked;
    }
    return this.checked;
  }

  /**
   * Send toggle state to iframe using the Tower game adapter
   */
  private sendToggleStateToIframe(isOn: boolean): void {
    try {
      const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
      if (currentAdapter && 'sendToIframe' in currentAdapter) {
        const toggleData = {
          enableBlockInteraction: !isOn,
          mode: 'auto',
          isAutoMode: true,
        };
        (currentAdapter as any).sendToIframe('MODE_CHANGED', toggleData);
        
        // Send TOWER_DIFFICULTY_SELECTED after MODE_CHANGED
        if ('sendDifficultyToIframe' in currentAdapter) {
          // Get current difficulty from DOM or use default
          const dropdownText = document.querySelector(".dropdown-text-content-text");
          const selectedDifficulty = dropdownText?.textContent || "Easy";
          const riskLevels: { [key: string]: number } = {
            "Easy": 0,
            "Medium": 1,
            "Hard": 2,
            "Extreme": 3,
            "Nightmare": 4
          };
          const riskLevel = riskLevels[selectedDifficulty] || 0;
          
          (currentAdapter as any).sendDifficultyToIframe({
            difficulty: selectedDifficulty,
            riskLevel: riskLevel
          });
        }
      } else {
      }
    } catch (error) {
    }
  }

  attachEventListeners() {
    // Add a small delay to ensure DOM is ready
    setTimeout(() => {
      const root = document.getElementById(this.id);
      if (!root) {
        console.warn(`[AutoGenerateBlocksToggle] Root element ${this.id} not found`);
        return;
      }
      const input = root.querySelector("input[type='checkbox']") as HTMLInputElement | null;
      const switchEl = root.querySelector(".toggle-switch") as HTMLElement | null;
      if (!input || !switchEl) {
        console.warn(`[AutoGenerateBlocksToggle] Input or switch element not found`);
        return;
      }

      const update = (next: boolean) => {
        this.checked = next;
        const currentSwitchEl = root.querySelector(".toggle-switch") as HTMLElement | null;
        const currentInput = root.querySelector("input[type='checkbox']") as HTMLInputElement | null;
        if (currentSwitchEl) {
          if (next) {
            currentSwitchEl.classList.add("on");
          } else {
            currentSwitchEl.classList.remove("on");
          }
          const text = currentSwitchEl.querySelector(".toggle-state-text") as HTMLElement | null;
          if (text) text.textContent = next ? "ON" : "OFF";
        }        
        if (currentInput) {
          currentInput.checked = next;
        }      
        if (this.onChange) {
          this.onChange(next);
        }
        this.sendToggleStateToIframe(next);
        
        // Update panel height based on toggle states
        updatePanelHeight();
      };
      const existingClickHandler = (switchEl as any)._clickHandler;
      const existingChangeHandler = (input as any)._changeHandler;
      
      if (existingClickHandler) {
        switchEl.removeEventListener("click", existingClickHandler);
      }
      if (existingChangeHandler) {
        input.removeEventListener("change", existingChangeHandler);
      }
      const clickHandler = (e: Event) => {
        e.preventDefault();
        const newState = !this.checked;
        update(newState);
      };
      const changeHandler = (e: Event) => {
        const next = (e.target as HTMLInputElement).checked;
        update(next);
      };
      (switchEl as any)._clickHandler = clickHandler;
      (input as any)._changeHandler = changeHandler;
      switchEl.addEventListener("click", clickHandler);
      input.addEventListener("change", changeHandler); 
    }, 100);
  }

  render() {
    return `
      <div id="${this.id}" class="auto-generate-toggle">
        <div class="auto-generate-toggle-header">
          <span class="auto-generate-toggle-label">${this.label}</span>
        </div>
        <div class="auto-generate-toggle-control">
          <label class="toggle-switch ${this.checked ? "on" : ""}">
            <input class="auto-generated-bet-toggle" type="checkbox" ${this.checked ? "checked" : ""} aria-label="${this.label}" />
            <span class="toggle-track">
              <span class="toggle-thumb"></span>
            </span>
            <span class="toggle-state-text">${this.checked ? "ON" : "OFF"}</span>
          </label>
        </div>
      </div>
    `;
  }
}