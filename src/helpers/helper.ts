import { authTokenG, gameIdG } from "..";
import { storeClass } from "../classes/GamePlay";
import { GRAPH_MIN_MAX_FACTOR } from "../data/constants";
import { globalVars } from "../data/globals";
import { gameConfig, gamePlayLang } from "../types";
import { getTowerRiskLevel, towerSelectedBlocks } from "./towerHelper";
import { getMineCount, mineSelectedBlocks } from "./mineHelper";
import { getDiceRollType, getDiceTargetNumber, getStoredDiceTargetNumber, getStoredDiceRollType } from "./diceHelper";
import { getKenoSelectedNumberFromIframe, getKenoSelectedNumbers } from "./kenoHelper";
import {
  getPlinkoRows,
  getPlinkoRiskLevel,
  getPlinkoNumberOfBalls,
} from "./plinkoHelper";
import { getSelectedLimboMultiplier } from "./limboHelper";
import {
  getWheelSegments,
  getWheelRiskLevel,
  getWheelSegmentCount,
} from "./wheelHelper";
import {
  getRouletteSelectedBetType,
  getRouletteSelectedBetData,
} from "./rouletteHelper";
import { getCrashTargetMultiplier } from "./crashHelper";
import { CRASH_GAME_IDS } from "../utils/constants";
import { handleRoundProgress } from "../components/Body/BetPanel/BetButtons";
import { handleRoundProgress2 } from "../components/Body/BetPanel/BetButtons2";


/**
 * Get auto cashout data from the specified bet panel component
 */
export const getAutoCashoutData = (betIndex: number = 0): { isAutoCashout: boolean; autoRate: number } => {
  try {
    const { gamePlayComponent } = require("../components/Body/index");
    if (betIndex == 1) {
      if (gamePlayComponent?.betPanel?.autoCashoutBet1) {
        return gamePlayComponent.betPanel.autoCashoutBet1.getAutoCashoutData();
      }
    } else if (betIndex == 2) {
      if (gamePlayComponent?.bet2Panel?.autoCashoutBet2) {
        return gamePlayComponent.bet2Panel.autoCashoutBet2.getAutoCashoutData();
      }
    }
    return { isAutoCashout: false, autoRate: 1.01 };
  } 
  catch (error) {
    console.error(`[Helper] Error getting auto cashout data for betIndex ${betIndex}:`, error);
    return { isAutoCashout: false, autoRate: 1.01 };
  }
};


/**
 * Trigger crash round progress update in bet buttons
 */
export const triggerCrashRoundProgress = (data: any) => {
  try {
    handleRoundProgress(data);
    handleRoundProgress2(data);
  } catch (error) {
    console.error("[Helper] Error triggering crash round progress:", error);
  }
};

let lastClickedValue: string | number = 0;
export let isRtl: boolean = false;
let minHelper: number = 0;
let maxHelper: number = 0;

export let gameLang: gamePlayLang = {
  lang: "en",
  text: "text",
};

export let currencyConfig = {
  title: "USD",
  symbol: "$",
};

export const capitalizeFirstLetter = (string: string) => {
  if (!string) return "";
  return string.charAt(0).toUpperCase() + string.slice(1);
};

export const updateLang = (lang: gamePlayLang) => {
  gameLang = lang;
  const text = document.getElementById("text");
  if (text) text.innerText = String(gameLang.text) + ":";
};

export const config = (con: gameConfig) => {
  updateLang(con.lang);
  currencyConfig = con.currency;
};

export function handleCurrentRoundBetList(data: any, betListWorker: any) {
  betListWorker.postMessage({ action: "lang", data: "en" });

  betListWorker.postMessage({
    action: "processCurrentRoundBetList",
    data: data,
  });
}

export const updateBetOdds = (
  odd: number | string,
  oddsRang?: string | number
) => {
  const betOdds = Number(odd);
  const game = storeClass.getGame();
  const bets = storeClass.getLocalBets();
  const betByMode = bets.find((b: any) => b.mode === game.activeMode);
  const betsWithoutTheModified = bets.filter(
    (b: any) => b.mode !== game.activeMode
  );
  const betOddsRange = Number(oddsRang) || betByMode?.oddsRange;

  if (betByMode?.mode && betOdds) {
    storeClass.setLocalBets([
      ...betsWithoutTheModified,
      { ...betByMode, odds: betOdds, odd: betOdds, oddsRange: betOddsRange },
    ]);
  }
};

//Update bet value for second input component
export const updateBetByValue2 = (value: number | string, bet: any) => {
  const config = storeClass.getConfig();
  const dec = storeClass.getState().config.currency.decimal ?? 0;
  const toNumber = (v: number | string) =>
    typeof v === "string" ? kStringToNumber(v) : Number(v);
  let next = toNumber(value);
  if (Number.isNaN(next)) {
    next = Number(config.minBetAmount) || 0;
  }
  const min = Number(config.minBetAmount ?? 0);
  const max = Number(config.maxBetAmount ?? Number.MAX_SAFE_INTEGER);
  next = Math.max(min, Math.min(max, next));
  next = Number(next.toFixed(dec));
  storeClass.setSharedBetAmount2(next as any);
};

//Update bet value
export const updateBetByValue = (value: number | string, bet: any) => {
  const config = storeClass.getConfig();
  const dec = storeClass.getState().config.currency.decimal ?? 0;
  const toNumber = (v: number | string) =>
    typeof v === "string" ? kStringToNumber(v) : Number(v);
  let next = toNumber(value);
  if (Number.isNaN(next)) {
    next = Number(config.minBetAmount) || 0;
  }
  const min = Number(config.minBetAmount ?? 0);
  const max = Number(config.maxBetAmount ?? Number.MAX_SAFE_INTEGER);
  next = Math.max(min, Math.min(max, next));
  next = Number(next.toFixed(dec));
  const game = storeClass.getGame();
  const currActiveBet = bet.find((b: any) => b.mode === game.activeMode);
  const newBets = bet.filter((bet: any) => bet.mode !== game.activeMode);
  storeClass.setSharedBetAmount(next as any);
  if (currActiveBet) {
    storeClass.setLocalBets([
      ...newBets,
      {
        ...currActiveBet,
        betAmount: next,
      },
    ]);
  }
};

export const handleOnClickPreFixedValue = (value: number | string) => {
  const game = storeClass.getGame();
  const config = storeClass.getConfig();
  const bets = storeClass.getLocalBets();
  const bet = bets.find((b: any) => b.mode === game.activeMode);
  if (value === lastClickedValue) {
    updateBetByValue(
      value === "1k"
        ? lastClickedValue === value
          ? Number(bet.betAmount) + 1000 <= Number(config.maxBetAmount)
            ? Number(bet.betAmount) + 1000
            : Number(config.maxBetAmount)
          : 1000
        : Number(value) > Number(config.maxBetAmount)
        ? Number(config.maxBetAmount)
        : Number(
            lastClickedValue === value
              ? Number(bet.betAmount) + Number(value) <=
                Number(config.maxBetAmount)
                ? Number(bet.betAmount) + Number(value)
                : Number(config.maxBetAmount)
              : value
          ),
      bets
    );
  } else {
    updateBetByValue(
      value === "1k"
        ? 1000
        : Number(value) > Number(config.maxBetAmount)
        ? Number(config.maxBetAmount)
        : Number(value),
      bets
    );
  }
  lastClickedValue = value;
};

export function debounce(func: any, wait: number | undefined) {
  let timeout: string | number | NodeJS.Timeout | undefined;
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout);
      // @ts-ignore
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export const halfBet = () => {
  const config = storeClass.getConfig();
  const dec = storeClass.getState().config.currency.decimal ?? 0;

  const bets = storeClass.getLocalBets();
  const game = storeClass.getGame();
  const currActiveBet = bets.find((bet: any) => bet.mode === game.activeMode);
  const base =
    Number(
      storeClass.getSharedBetAmount() ??
        currActiveBet?.betAmount ??
        config.minBetAmount
    ) || 0;
  let next = base / 2;
  next = Math.max(Number(config.minBetAmount), next);
  next = Number(next.toFixed(dec));
  updateBetByValue(next, bets);
};

export const doubleBtnLogic = () => {
  const bets = storeClass.getLocalBets();
  const game = storeClass.getGame();
  const config = storeClass.getConfig();
  const player = storeClass.getPlayer();
  const dec = storeClass.getState().config.currency.decimal ?? 0;
  const currentBet = bets.find((bet: any) => bet.mode === game.activeMode);
  if (currentBet) {
    const base =
      Number(
        storeClass.getSharedBetAmount() ??
          currentBet?.betAmount ??
          config.minBetAmount
      ) || 0;
    let next = base * 2;
    next = Math.min(Number(config.maxBetAmount), next);
    next = Number(next.toFixed(dec));
    if (Number(player.balance) >= next) {
      updateBetByValue(next, bets);
    } else {
      // Show error message (insufficient balance)
    }
  }
};

let gameCurrentLang = "en";
const CDN_URL = "./assets/dictionary";
let translations: any = {};

const loadTranslations = async (lang: string) => {
  try {
    const response = await fetch(`${CDN_URL}/${lang}.json?t=${Date.now()}`);
    if (!response.ok) {
      throw new Error("Failed to fetch translation");
    }
    translations = await response.json();
  } catch (error) {
    if (lang !== "en") {
      loadTranslations("en");
    }
  }
};

export const getTranslation = (key: string) => {
  return (translations?.translate && translations?.translate[key]) || key;
};

export const getActiveTab = () => {
  return storeClass.getActiveModal();
};

export const updateClock = () => {
  const currentTime = () => {
    let date = new Date();
    let hh: string | number = date.getHours();
    let mm: string | number = date.getMinutes();

    if (Number(hh) === 0) {
      hh = 12;
    }

    hh = hh < 10 ? "0" + hh : hh;
    mm = mm < 10 ? "0" + mm : mm;

    return hh + ":" + mm;
  };
  const clock = document.getElementById("time");
  if (clock) clock.innerText = currentTime();
  setInterval(() => {
    if (clock) clock.innerText = currentTime();
  }, 10000);
};

export function throttle(
  func: { apply: (arg0: any, arg1: IArguments) => void },
  limit: number
) {
  let inThrottle: boolean;
  return function () {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export const playerBalance = (balance: number | string) => {
  //console.log("[Helper] playerBalance", balance);
  const balanceDom = document.getElementById("playerBalanceSpan");
  const config = storeClass.getConfig();

  if (balanceDom) {
    balanceDom.innerText = `${balance}`;
  }
};

// Validate hash input
export const isValidSHA256 = (hash: string): boolean => {
  const sha256Regex = /^[0-9a-fA-F]{64}$/;
  return sha256Regex.test(hash);
};

export const switchFooterTab = (activeTab: "players" | "chat") => {
  const playersTab = document.getElementById("playersTab");
  const chatTab = document.getElementById("chatTab");
  const playersContent = document.getElementById("playersContent");
  const chatContent = document.getElementById("chatContent");

  if (activeTab === "players") {
    playersTab?.classList.add("active");
    chatTab?.classList.remove("active");
    // @ts-ignore
    playersContent?.style?.display = "block";
    // @ts-ignore
    chatContent?.style.display = "none";
  }
  if (activeTab === "chat") {
    chatTab?.classList.add("active");
    playersTab?.classList.remove("active");
    // @ts-ignore
    chatContent?.style.display = "block";
    // @ts-ignore
    playersContent.style.display = "none";
  }
};

export const kStringToNumber = (input: string): number => {
  // Check if the input is a plain number without 'k' or 'm'
  if (/^\d+(\.\d+)?$/.test(input)) {
    return parseFloat(input);
  }

  const match = input.match(/^(\d+(\.\d+)?)(k|m)$/i);

  if (!match) {
    return 0;
  }

  const numberPart = parseFloat(match[1]);

  switch (match[3].toLowerCase()) {
    case "k":
      return numberPart * 1000;
    case "m":
      return numberPart * 1000000;
    default:
      return 0;
  }
};

/**
 * Place bet based on gameId with game-specific parameters
 */
export const placeBetByGameId = async (
  betAmount: number,
  gameSDKV2: any,
  componentId?: string,
  transactionIndex?: number
): Promise<any> => {
  const gameId = gameIdG;
  //console.log("[Helper] gameId", gameId);
  // console.log(
  //   `[Helper] Placing bet for gameId: ${gameId}, amount: ${betAmount}`
  // );
  if (!gameSDKV2) {
    console.error("[Helper] gameSDKV2 not available");
    return Promise.reject(new Error("SDK not available"));
  }
  if (!gameId) {
    console.error("[Helper] gameId not available or undefined");
    return Promise.reject(new Error("Game ID not available"));
  }
  try {
    // if (gameId === "30") {
    //   // Plinko game - requires rows, risk level, and number of balls
    //   //console.log("[Helper] Processing Plinko game bet");
    //   const rows = getPlinkoRows();
    //   const riskLevel = getPlinkoRiskLevel();
    //   const numberOfBalls = getPlinkoNumberOfBalls();
    //   // console.log(
    //   //   `[Helper] Plinko parameters: rows=${rows}, riskLevel=${riskLevel}, numberOfBalls=${numberOfBalls}`
    //   // );
    //   return gameSDKV2.placeBet({ betAmount, numberOfBalls, riskLevel, rows });
    // }  
    if (gameId === "32") {
      // Mine game - requires mine count
      //console.log("[Helper] Processing Mine game bet");
      const mineCount = getMineCount();
      return gameSDKV2.placeBet({ betAmount, mineCount, componentId });
    } else if (gameId === "34") {
      // Wheel game - requires segments and risk level
      //console.log("[Helper] Processing Wheel game bet");
      const segmentCount = getWheelSegments();
      const riskLevel = getWheelRiskLevel();
      return gameSDKV2.placeBet({ betAmount, segmentCount, riskLevel, componentId });
    } else if (gameId === "55") {
      // Tower game - requires risk level
      //console.log("[Helper] Processing Tower game bet");
      const riskLevel = getTowerRiskLevel();
      // console.log(`[Helper] Tower risk level: ${riskLevel}`);
      return gameSDKV2.placeBet({ betAmount, riskLevel, componentId });
    } else if (gameId === "56") {
      const betMultiplier = getSelectedLimboMultiplier();
      //console.log("[Helper] Processing Limbo game bet", betMultiplier);
      return gameSDKV2.placeBet({ betAmount, betMultiplier, componentId });
    } else if (gameId === "57") {
      // Dice game - requires rollType and targetNumber
      //console.log("[Helper] Processing Dice game bet");
      const rollType = getStoredDiceRollType();
      const targetNumber = getStoredDiceTargetNumber();
      // console.log(
      //   `[Helper] Dice parameters: rollType=${rollType}, targetNumber=${targetNumber}`
      // );
      return gameSDKV2.placeBet({ betAmount, rollType, targetNumber, componentId });
    } else if (gameId === "58") {
      console.log("[Helper] Using stored selected numbers:", getKenoSelectedNumbers());
      return gameSDKV2.placeBet({ betAmount, selectedNumbers: getKenoSelectedNumbers(), componentId });
    } 
    else if (CRASH_GAME_IDS.includes(gameIdG)) {
      const autoCashoutData = getAutoCashoutData(transactionIndex);
      const isAutoCashout = autoCashoutData.isAutoCashout;
      const autoRate = autoCashoutData.autoRate;
      console.log(
        `[Helper] Crash parameters: isAutoCashout=${isAutoCashout}, autoRate=${autoRate}, betIndex=${transactionIndex}`
      );
      return gameSDKV2.placeBet({ 
        betAmount, 
        isAutoCashout, 
        autoRate, 
        componentId,
        betIndex: transactionIndex
      });
    } 
    else if (gameId === "71") {
      const betType = getRouletteSelectedBetType();
      const betData = getRouletteSelectedBetData();
      const rouletteBet = {
        betAmount,
        type: betType,
        ...betData,
        componentId,
      };
      return gameSDKV2.placeBet({ bets: [rouletteBet] });
    } else {
      //console.log(`[Helper] Processing default game bet for gameId: ${gameId}`);
      // return gameSDKV2.placeBet({ betAmount });
    }
  } catch (error) {
    console.error(`[Helper] Error placing bet for gameId ${gameId}:`, error);
    return Promise.reject(error);
  }
};

/**
 * Start auto-bet based on gameId with game-specific parameters
 */
export const placeAutoBetByGameId = (
  payload: any,
  gameSDKV2: any,
  transactionIndex?: number
): Promise<any> => {
  const gameId = gameIdG;
  if (!gameSDKV2) {
    console.error("[Helper] gameSDKV2 not available");
    return Promise.reject(new Error("SDK not available"));
  }
  if (!gameId) {
    console.error("[Helper] gameId not available or undefined");
    return Promise.reject(new Error("Game ID not available"));
  }
  
  try {
    let gameSpecificPayload: any;
    if (gameId === "30") {
      // Plinko auto-bet
      gameSpecificPayload = {
        betAmount: payload.betAmount,
        numberOfBets: payload.numberOfBets,
        onLossIncreaseBy: payload.onLossIncreaseBy,
        onWinIncreaseBy: payload.onWinIncreaseBy,
        stopOnLoss: payload.stopOnLoss,
        stopOnWin: payload.stopOnWin,
        numberOfBalls: payload.numberOfBalls ?? getPlinkoNumberOfBalls(),
        riskLevel: payload.riskLevel ?? getPlinkoRiskLevel(),
        rows: payload.rows ?? getPlinkoRows(),
      };
      //console.log("[Helper] Plinko auto-bet payload:", gameSpecificPayload);
    } else if (gameId === "32") {
      const mineCount =
        typeof payload?.mineCount === "number"
          ? payload.mineCount
          : getMineCount();
      gameSpecificPayload = {
        betAmount: payload.betAmount,
        numberOfBets: payload.numberOfBets,
        onLossIncreaseBy: payload.onLossIncreaseBy,
        onWinIncreaseBy: payload.onWinIncreaseBy,
        stopOnLoss: payload.stopOnLoss,
        stopOnWin: payload.stopOnWin,
        mineCount,
        autoGenerateTiles: payload.autoGeneratedTilesEnabled,
        selectedTiles:  (mineSelectedBlocks || []),
      };
      console.log("[Helper] Mines auto-bet payload:", gameSpecificPayload);
    } else if (gameId === "34") {
      gameSpecificPayload = {
        betAmount: payload.betAmount,
        numberOfBets: payload.numberOfBets,
        onLossIncreaseBy: payload.onLossIncreaseBy,
        onWinIncreaseBy: payload.onWinIncreaseBy,
        stopOnLoss: payload.stopOnLoss,
        stopOnWin: payload.stopOnWin,
        riskLevel: payload.riskLevel ?? getWheelRiskLevel(),
        segmentCount: payload.segmentCount ?? getWheelSegmentCount(),
      };
      //console.log("[Helper] Wheel auto-bet payload:", gameSpecificPayload);
    } else if (gameId === "55") {
      const riskLevel =
        typeof payload?.riskLevel === "number"
          ? payload.riskLevel
          : getTowerRiskLevel();
      gameSpecificPayload = {
        betAmount: payload.betAmount,
        numberOfBets: payload.numberOfBets,
        onLossIncreaseBy: payload.onLossIncreaseBy,
        onWinIncreaseBy: payload.onWinIncreaseBy,
        stopOnLoss: payload.stopOnLoss,
        stopOnWin: payload.stopOnWin,
        riskLevel,
        selectedBlocks: payload.autoGenerateBlocksEnabled ? [] : (towerSelectedBlocks || []),
        autoGenerateBlocks: payload.autoGenerateBlocksEnabled,
      };
      //console.log("[Helper] Tower auto-bet payload:", gameSpecificPayload);
    } else if (gameId === "56") {
      gameSpecificPayload = {
        betAmount: payload.betAmount,
        numberOfBets: payload.numberOfBets,
        onLossIncreaseBy: payload.onLossIncreaseBy,
        onWinIncreaseBy: payload.onWinIncreaseBy,
        stopOnLoss: payload.stopOnLoss,
        stopOnWin: payload.stopOnWin,
        autoGenerateMultiplier: payload.autoGenerateMultiplierEnabled, 
        selectedMultiplier: payload.autoGenerateMultiplierEnabled ? null : getSelectedLimboMultiplier(),
      };
      //console.log("[Helper] Limbo auto-bet payload:", gameSpecificPayload);
    } else if (gameId === "57") {
      const rollType = getStoredDiceRollType() ;
      const targetNumber = getStoredDiceTargetNumber();
      gameSpecificPayload = {
        betAmount: payload.betAmount,
        numberOfBets: payload.numberOfBets,
        onLossIncreaseBy: payload.onLossIncreaseBy,
        onWinIncreaseBy: payload.onWinIncreaseBy,
        stopOnLoss: payload.stopOnLoss,
        stopOnWin: payload.stopOnWin,
        autoGenerateTarget: payload.autoGenerateTargetEnabled || false,
        rollType: rollType,
        targetNumber:  targetNumber,
      };
      //console.log("[Helper] Dice auto-bet payload:", gameSpecificPayload);
    } else if (gameId === "58") {
      gameSpecificPayload = {
        betAmount: payload.betAmount,
        numberOfBets: payload.numberOfBets,
        onLossIncreaseBy: payload.onLossIncreaseBy,
        onWinIncreaseBy: payload.onWinIncreaseBy,
        stopOnLoss: payload.stopOnLoss,
        stopOnWin: payload.stopOnWin,
        autoGenerateNumbers: payload.autoGenerateNumbersEnabled,
        selectedNumbers: payload.autoGenerateNumbersEnabled ? [] : (getKenoSelectedNumbers() || []),
      };
      //console.log("[Helper] Keno auto-bet payload:", gameSpecificPayload);
    } 
    else if (CRASH_GAME_IDS.includes(gameIdG)) {
      gameSpecificPayload = {
        betAmount: payload.betAmount,
        numberOfBets: payload.numberOfBets,
        onLossIncreaseBy: payload.onLossIncreaseBy,
        onWinIncreaseBy: payload.onWinIncreaseBy,
        stopOnLoss: payload.stopOnLoss,
        stopOnWin: payload.stopOnWin,
        autoRate:  getCrashTargetMultiplier(payload.betIndex),
        // autoRate: 0,
        betIndex: payload.betIndex,
      };
      //console.log("[Helper] Crash auto-bet payload:", gameSpecificPayload, payload);
    } 
    else if (gameId === "71") {
      //console.log("[Helper] Processing Roulette auto-bet");
      const betType = getRouletteSelectedBetType();
      //console.log(`[Helper] Roulette auto-bet parameters: betType=${betType}`);
      gameSpecificPayload = {
        betAmount: payload.betAmount,
        numberOfBets: payload.numberOfBets,
        betType: betType,
      };
      //console.log("[Helper] Roulette auto-bet payload:", gameSpecificPayload);
    } else {
      gameSpecificPayload = payload;
      //console.log(`[Helper] Default auto-bet for gameId: ${gameId}`);
    }
    return gameSDKV2.placeAutoBet(gameSpecificPayload);
  } catch (error) {
    console.error(
      `[Helper] Error starting auto-bet for gameId ${gameId}:`,
      error
    );
    return Promise.reject(error);
  }
};

/**
 * Get game type from gameId (extracted from BetPanel for reusability)
 */
export const getGameTypeFromId = (gameId: string): string => {
  if (CRASH_GAME_IDS.includes(gameId)) {
    return "crash";
  }
  switch (gameId) {
    case "55":
      return "tower";
    case "30":
      return "plinko";
    case "71":
      return "roulette";
    case "32":
      return "mine";
    case "33":
      return "blackjack";
    case "34":
      return "wheel";
    case "56":
      return "limbo";
    case "57":
      return "dice";
    case "58":
      return "keno";
    case "76":
      return "billionaire";
    default:
      return "unknown";
  }
};

// Helper function to get current bet amount from display or fallback to minBet
export const getCurrentBetAmount = () => {
  const betAmountDisplay = document.getElementById(
    "betAmountDisplay"
  ) as HTMLInputElement;
  const config = storeClass.getConfig();
  if (
    betAmountDisplay &&
    betAmountDisplay.value &&
    parseFloat(betAmountDisplay.value) > 0
  ) {
    return parseFloat(betAmountDisplay.value);
  }
  // Fallback to minBetAmount if no value in display
  return config.minBetAmount;
};

// Helper function to get current bet amount from display or fallback to minBet
export const getCurrentBetAmount2 = () => {
  const betAmountDisplay = document.getElementById(
    "betAmountDisplay2"
  ) as HTMLInputElement;
  const config = storeClass.getConfig();
  if (
    betAmountDisplay &&
    betAmountDisplay.value &&
    parseFloat(betAmountDisplay.value) > 0
  ) {
    return parseFloat(betAmountDisplay.value);
  }
  // Fallback to minBetAmount if no value in display
  return config.minBetAmount;
};

// Helper function to half the current bet amount for second input
export const halfCurrentBet2 = () => {
  const currentAmount = getCurrentBetAmount2();
  const config = storeClass.getConfig();
  const halfAmount = Math.max(currentAmount / 2, config.minBetAmount);
  updateBetByValue2(halfAmount, []);
};

// Helper function to double the current bet amount for second input
export const doubleCurrentBet2 = () => {
  const currentAmount = getCurrentBetAmount2();
  const config = storeClass.getConfig();
  const doubleAmount = Math.min(currentAmount * 2, config.maxBetAmount);
  updateBetByValue2(doubleAmount, []);
};

// Helper function to half the current bet amount
export const halfCurrentBet = () => {
  const currentAmount = getCurrentBetAmount();
  const config = storeClass.getConfig();
  const bets = storeClass.getLocalBets();
  const halfAmount = currentAmount / 2;
  // Ensure half amount doesn't go below minimum
  const validHalfAmount = Math.max(halfAmount, config.minBetAmount);
  updateBetByValue(validHalfAmount, bets);
};

// Helper function to double the current bet amount
export const doubleCurrentBet = () => {
  const currentAmount = getCurrentBetAmount();
  const config = storeClass.getConfig();
  const bets = storeClass.getLocalBets();
  const doubleAmount = currentAmount * 2;
  // Ensure double amount doesn't exceed maximum
  const validDoubleAmount = Math.min(doubleAmount, config.maxBetAmount);
  updateBetByValue(validDoubleAmount, bets);
};
