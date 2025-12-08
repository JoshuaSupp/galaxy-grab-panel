/**
 * Global function to manage auto-mode panel height based on toggle states
 */
export function updatePanelHeight(): void {
  const panel = document.querySelector('.panel-wrapper-mobile.auto-mode-expanded') as HTMLElement;
  if (!panel) return;

  // Check all toggle states
  const mineToggle = document.getElementById('autoSelectMineToggle')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
  const towerToggle = document.getElementById('autoGenerateBlocksToggle')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
  const limboToggle = document.getElementById('autoGenerateMultiplierToggle')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
  const diceToggle = document.getElementById('autoGenerateTargetToggle')?.querySelector('input[type="checkbox"]') as HTMLInputElement;
  const kenoToggle = document.getElementById('autoSelectNumberToggle')?.querySelector('input[type="checkbox"]') as HTMLInputElement;

  // Determine if any toggle is on
  const anyToggleOn = (
    (mineToggle?.checked) ||
    (towerToggle?.checked) ||
    (limboToggle?.checked) ||
    (diceToggle?.checked) ||
    (kenoToggle?.checked)
  );

  // Update panel class based on toggle states
  if (anyToggleOn) {
    panel.classList.remove('toggle-switch');
  } else {
    panel.classList.add('toggle-switch');
  }

}

/**
 * Reset panel height CSS when switching to bet mode
 */
export function resetPanelHeight(): void {
  const panel = document.querySelector('.panel-wrapper-mobile') as HTMLElement;
  if (panel) {
    panel.classList.remove('toggles-off');
  }
}