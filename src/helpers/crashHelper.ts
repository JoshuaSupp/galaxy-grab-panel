/**
 * Get Crash target multiplier from target selector
 */
export const getCrashTargetMultiplier = (betIndex: number = 1): number => {
  console.log(`[CrashHelper] getCrashTargetMultiplier called with betIndex: ${betIndex}`);
  const inputId = betIndex == 2 ? 'autoCashoutBet2Input' : 'autoCashoutBet1Input';
  const autoCashoutInput = document.getElementById(inputId) as HTMLInputElement;
  if (autoCashoutInput && autoCashoutInput.value) {
    const target = parseFloat(autoCashoutInput.value);
    if (!isNaN(target) && target >= 1.01) {
      //console.log(`[Helper] Crash target multiplier from AutoCashoutBet${betIndex}: ${target}`);
      return target;
    }
  }
  return 1.01;
};