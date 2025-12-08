/**
 * Get Selected Multiplier Limbo from DOM
 */
export const getSelectedLimboMultiplier = (): number => {
  const multiplierElement = document.querySelector(
    ".selected-multiplier"
  ) as HTMLInputElement;
  if (multiplierElement) {
    return parseFloat(multiplierElement.value) || 1.01;
  }
  console.warn("[Helper] Multiplier element not found, using default 1.01");
  return 1.01;
};
