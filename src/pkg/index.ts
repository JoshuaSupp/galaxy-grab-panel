import { storeClass } from "../classes/GamePlay";
import {
  updateWiningOdds,
} from "../components/Body/GamePlay/staticChartHelpers/RenderChartHelper";
import {
  playerBalance,
} from "../helpers/helper";
import { gameSDKV2, gameSDKOLD } from "../websocket";
import { showNetworkLostToast, showServiceErrorToast } from '../components/Toast';
import { gamePlayComponent } from "../components/Body";
import { betButtonsInstance } from "../components/Body/BetPanel/BetButtons";
import { betButtons2Instance } from "../components/Body/BetPanel/BetButtons2";
import { showInsufficientBalancePopup } from "../components/Modals/components/Popup/insufficentBalancePopup";
import { showAnotherActiveSessionPopup } from "../components/Modals/components/Popup/anotherActiveSessionfound";
import { showAutoBetMaxConsecutiveLossesReachedPopup } from "../components/Modals/components/Popup/autoBetMaxPopup";
import { getTranslatedText, initializeTranslation } from "../helpers/translationHelper";

let updateDebounceTimer: NodeJS.Timeout | null = null;
let cashoutText = "Cashout";
export let statusColor: any = "0x1570EF";
export let playerAvatar: string = "";
let isServiceErrorShown = false;

initializeTranslation();

export const updatePositionInfo = (value: any) => {
  const currentShareValue = document.getElementById("currentShareValue");

  const player = storeClass.getPlayer();

  const winOdds =
    value && !value?.isPending && player?.betStatus?.amount
      ? `${Number(
          Number(value?.positionValue) / Number(player?.betStatus?.amount)
        )?.toFixed(2)}x`
      : "-";
  const winOddsNumber = Number(
    Number(value?.positionValue) / Number(player?.betStatus?.amount)
  );
  statusColor =
    winOddsNumber >= 1
      ? "0x0FC943"
      : winOddsNumber <= 0
      ? "0x1570EF"
      : ("0xFF0000" as string);
  updateWiningOdds(winOdds);
  if (currentShareValue) {
    currentShareValue.innerHTML = value?.positionValue;
  }
};
const updateBuySellBtns = (value: any) => {
  const buyButton = document.getElementById("buyButtonText");
  const sellButton = document.getElementById("sellButtonText");
  const buySellResult = storeClass.getPlayer().betStatus;
  const totalBetsId2 = document.getElementById("totalBetsId2");

  if (buySellResult?.type === "buy" && buySellResult?.status) {
    if (sellButton) sellButton.innerText = `(${value})`;
  } else if (buySellResult?.type === "sell" && buySellResult?.status) {
    if (buyButton) buyButton.innerText = `(${value})`;
  }
  if (totalBetsId2) totalBetsId2.innerText = `  ${value}`;
};

export let currentMultiplier = 0;
export const PackageHandler = async () => {
  // gameSDKOLD.onConfig(async (message: any) => playerResHandler(message)) // Commented out - not available in ExaGamingSDK

  const updateTableBody = (data: any) => {
    const tableBody = document.getElementById("active-players");
    if (tableBody) {
      tableBody.innerHTML = data;
      tableBody.style.maxHeight = "200px";
      tableBody.style.overflowY = "scroll";
    }
  };

  // new SDK (Exagaming)
  gameSDKV2?.onPlayerBalanceChanged?.(async (balanceData: any) => {
    console.log(
      "[PackageHandler] Player balance changed via gameSDKV2:",
      balanceData
    );

    const player = storeClass.getPlayer();
    storeClass.setPlayerState({
      ...player,
      balance: balanceData?.balance || balanceData?.data?.balance,
      formattedBalance:
        balanceData?.formattedBalance || balanceData?.data?.formattedBalance,
    });

    // Update UI elements
    const formattedBalance =
      balanceData?.formattedBalance || balanceData?.data?.formattedBalance;
    if (formattedBalance) {
      playerBalance(formattedBalance);
    }
  });

  // New preset changes listener
  gameSDKV2.onPresetChanges().subscribe((data: any) => {
    //console.log("[PackageHandler] Received preset changes: pkg", data);
    const presets = data.presets || [];
    const config = storeClass.getConfig();
    storeClass.setConfig({
      ...config,
      availablePresets: presets,
    });
    const presetUpdateEvent = new CustomEvent("presetUpdate", {
      detail: { presets: presets, rawData: data },
    });
    document.dispatchEvent(presetUpdateEvent);
  });

  /**
   * Send config data to iframe using the current game adapter
   */
  // const sendConfigDataToIframe = (configData: any): void => {
  //   try {
  //     const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
  //     if (currentAdapter && 'sendToIframe' in currentAdapter) {
  //       (currentAdapter as any).sendToIframe('CONFIG_DATA', configData);
  //       console.log('[PackageHandler] Config data sent to iframe:', configData);
  //     } else {
  //       console.warn('[PackageHandler] No current game adapter available or sendToIframe method not found');
  //     }
  //   } catch (err) {
  //     console.error('[PackageHandler] Error sending config data to iframe:', err);
  //   }
  // };

  gameSDKV2.onConfig().subscribe((configData: any) => {
    console.log("[PackageHandler] Received game config:", configData);
    const config = configData;
    const minBet = configData?.gameSettings?.currencySettings?.minBet;
    const maxBet = configData?.gameSettings?.currencySettings?.maxBet;
    const currencyCode = configData?.gameSettings?.currencySettings?.currencyCode;
    const playerData = configData?.gameSettings?.player;
    const gameSpecificConfig = configData?.gameSpecificConfig || {};
    const unfinishedBets = configData?.unfinishedBets || [];
    playerAvatar = configData?.gameSettings?.player?.avatar || "";
    console.log("[PackageHandler] Received player avatar:", playerAvatar);
    // sendConfigDataToIframe(configData);
    if (minBet !== undefined && maxBet !== undefined) {
      console.log("[PackageHandler] Updating bet limits:", { minBet, maxBet });
      storeClass.setConfig({
        minBetAmount: minBet,
        maxBetAmount: maxBet,
        gameSpecificConfig: gameSpecificConfig,
        currencyCode: currencyCode,
        config: config,
      });
    }
    
    // console.log("gameSpecificConfig", minBet);
    // console.log("gameSpecificConfig", maxBet);
    // console.log("gameSpecificConfig", playerData);
    // console.log("currencyCode", currencyCode);
    // console.log("config",config)
    
    if (playerData) {
      // console.log(
      //   "[PackageHandler] Updating player data from config:",
      //   playerData
      // );
      const currentPlayer = storeClass.getPlayer();
      storeClass.setPlayerState({
        ...currentPlayer,
        userId: playerData.userId,
        balance: playerData.balance,
        formattedBalance: playerData.balance?.toString(),
      });
      if (playerData.balance !== undefined) {
        playerBalance(playerData.balance.toString());
      }
    }

    // Handle unfinished bets restoration
    if (unfinishedBets.length > 0) {
      console.log("[PackageHandler] Processing unfinished bets:", unfinishedBets);
      processUnfinishedBets(unfinishedBets);
    }
  });

  gameSDKV2.onServiceError().subscribe((error: any) => {
    //console.log("Service error1:", error);
    isServiceErrorShown = true;
    setTimeout(() => {
      isServiceErrorShown = false;
    }, 7000);

    if (error?.code == "INACTIVITY_TIMEOUT") {
      showNetworkLostToast(getTranslatedText("Disconnected due to inactivity"), 7000);
    } else if (error?.message == "ANOTHER_ACTIVE_SESSION_FOUND" || error?.code == "ANOTHER_ACTIVE_SESSION_FOUND") {
      showAnotherActiveSessionPopup({});
    } else {
      showServiceErrorToast(error, 7000);
    }
    sendServiceErrorToIframe(error);
  });

  gameSDKV2.onDisconnect().subscribe((error: any) => {
    //console.log("Service error2:", error);
    if (error.status == false && !isServiceErrorShown) {
      showNetworkLostToast(getTranslatedText("Connection Error"), 7000);
    }
    sendServiceErrorToIframe({
      ...error,
      type: 'DISCONNECT_ERROR',
      severity: 'critical'
    });
  });
  
};

/**
 * Send service error to iframe using the current game adapter
 */
const sendServiceErrorToIframe = (error: any): void => {
  try {
    const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
    if (currentAdapter && 'sendToIframe' in currentAdapter) {
      const errorData = {
        type: 'SERVICE_ERROR',
        error: error,
        severity: error?.severity || 'error',
        reason: error?.reason || 'Unknown error',
        description: error?.description || 'No description available',
        code: error.code
      };
      (currentAdapter as any).sendToIframe('SERVICE_ERROR', errorData);
      //console.log('[PackageHandler] Service error sent to iframe:', errorData);
      if(errorData.code == "AUTO_BET_MAX_CONSECUTIVE_LOSSES_REACHED"){
        showAutoBetMaxConsecutiveLossesReachedPopup({
          onContinue: () => {
             //console.log("errorData1",betButtonsInstance)
             //console.log("errorData12",betButtons2Instance)
             if(betButtonsInstance && betButtonsInstance.autobetStopped && Object.keys(betButtonsInstance.autobetStopped).length > 0){
               const payload = betButtonsInstance.currentAutoBetPayload;
               const autoCashout1Instance = (betButtonsInstance as any)['autoCashoutBet1']; 
               if(autoCashout1Instance){
                 if (payload && payload.autoRate) {
                    autoCashout1Instance.setCashoutValue(payload.autoRate);
                 }
               }
               payload.betIndex = 1;
               betButtonsInstance.placeAutoBet(payload)
               betButtonsInstance.setStopAutoBetFlag(true);
               betButtonsInstance.setAutoPlayButtonEnabled(true);
               betButtonsInstance.setButtonStateToStopAutoBet();
             }
             if(betButtons2Instance && betButtons2Instance.autobetStopped2 && Object.keys(betButtons2Instance.autobetStopped2).length > 0){
               const payload = betButtons2Instance.currentAutoBetPayload;
               const autoCashout2Instance = (betButtons2Instance as any)['autoCashoutBet2']; 
               if(autoCashout2Instance){
                 if (payload && payload.autoRate) {
                    autoCashout2Instance.setCashoutValue(payload.autoRate);
                 }
               }
               payload.betIndex = 2;
               betButtons2Instance.placeAutoBet(payload)
               betButtons2Instance.setStopAutoBetFlag2(true);
               betButtons2Instance.setAutoPlayButtonEnabled(true);
               betButtons2Instance.setButtonStateToStopAutoBet();
             }
          },
        });
      }
      if(errorData.code == "NOT_ENOUGH_BALANCE"){
        showInsufficientBalancePopup({
        });
      }
    } else {
      console.warn('[PackageHandler] No current game adapter available or sendToIframe method not found');
    }
  } catch (err) {
    console.error('[PackageHandler] Error sending service error to iframe:', err);
  }
};

/**
 * Process unfinished bets and restore game state
 */
const processUnfinishedBets = (unfinishedBets: any[]): void => {
  try {
    unfinishedBets.forEach((bet) => {
      console.log("[PackageHandler] Processing unfinished bet:", bet);
      // Check if this is a Mines game bet with opened tiles
      if (bet.openedTiles && bet.openedTiles.length > 0) {
        console.log("[PackageHandler] Found Mines unfinished bet with opened tiles:", bet.openedTiles);
        // Get the current game adapter to send restoration data
        const currentAdapter = gamePlayComponent?.gameTypeManager?.getCurrentGameAdapter();
        if (currentAdapter && 'restoreUnfinishedBet' in currentAdapter) {
          // Call the restoration method on the MineGameAdapter
          (currentAdapter as any).restoreUnfinishedBet(bet);
        } else {
          console.warn("[PackageHandler] Current game adapter doesn't support unfinished bet restoration");
        }
      }
    });
  } catch (error) {
    console.error("[PackageHandler] Error processing unfinished bets:", error);
  }
};
