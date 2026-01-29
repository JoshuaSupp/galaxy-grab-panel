import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  DEFAULT_GAME_ID,
  ExaGamingSDK,
  CrashService,
} from "exagaming-integration-sdk";
import { gameSDKV2 } from "../../../../websocket";
import { authTokenG, gameIdG } from "../../../../index";
import {
  SimpleIframeService,
  SimpleIframeConfig,
} from "../../../../services/IframeService";
import {
  GameConfig,
  getGameConfig,
} from "../../../../helpers/gameConfigHelper";
import { triggerCrashRoundProgress } from "../../../../helpers/helper";

/**
 * Crash Game Adapter - Extends GamePlay component functionality for Crash game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Follows the same pattern as other game adapters for consistency
 */
export class CrashGameAdapter {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private crashService: CrashService;
  private simpleIframeService: SimpleIframeService;
  private config: SimpleIframeConfig;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;
  private gameCanStart: boolean = false;
  private pendingBalanceData: any = null;
  private lang: string = 'en';
  private onRoundProgressCallback: ((data: any) => void) | null = null;

  constructor(
    gamePlayComponent: GamePlayComponent,
    customConfig?: Partial<SimpleIframeConfig>
  ) {
    this.gamePlayComponent = gamePlayComponent;
    this.gameState = storeClass.getGame();
    this.gameId = gameIdG;
    this.gameConfig = getGameConfig(this.gameId);
    if (!this.gameConfig) {
      console.error(
        "[CrashGameAdapter] Game configuration not found for Crash"
      );
      throw new Error("Crash game configuration not found");
    }
    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: this.gameConfig.iframeConfig.allowedOrigins,
    };
    this.config = { ...defaultConfig, ...customConfig };
    this.simpleIframeService = SimpleIframeService.getInstance(this.config);
    const queryParams = new URLSearchParams(window.location.search);
    this.lang = queryParams.get('lang') || queryParams.get('Lang') || queryParams.get('language') || 'en';
  }

  /**
   * Initialize the Crash game adapter
   * Sets up SDK connection and validates configuration
   */
  public async initializeCrashGame(): Promise<boolean> {
    try {
      if (this.isInitialized) {
        return true;
      }
      if (!gameSDKV2) {
        console.error(
          "[CrashGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        );
        return false;
      }
      


      this.crashService = gameSDKV2;
      this.crashService.joinRoom();

      // window.addEventListener("message", (event: MessageEvent) => {
      //   if (event.data && event.data.type === "GAME_CAN_START") {
      //     this.gameCanStart = true;
      //     if (this.pendingBalanceData) {
      //       const balanceDataWithLang = {
      //         ...this.pendingBalanceData,
      //         lang: this.lang,
      //       };
      //       this.sendToIframe("PLAYER_BALANCE_UPDATED", balanceDataWithLang);
      //       this.pendingBalanceData = null;
      //     }
      //   }
      // });

      // storeClass.onPlayerBalanceChange((balance: any) => {
      //   const config = storeClass.getConfig();
      //   const player = storeClass.getPlayer();
      //   const currencyCode = config?.currencyCode;
      //   if (currencyCode && player.userId) {
      //     const balanceData = {
      //       balance: balance,
      //       currencyCode: currencyCode,
      //       lang: this.lang,
      //     };
      //     if (!this.gameCanStart) {
      //       this.pendingBalanceData = balanceData;
      //     } else {
      //       this.sendToIframe("PLAYER_BALANCE_UPDATED", balanceData);
      //     }
      //     console.log("PLAYER_BALANCE_UPDATED", balanceData);
      //   }
      // });

      this.crashService.onCrashBetPlaced().subscribe((data: any) => {
        const enhancedData = {
          ...data,
          isAutoCashout: data.isAuto, 
        };
        this.sendToIframe("CRASH_BET_PLACED", enhancedData);
        window.postMessage(
          {
            type: "CRASH_BET_PLACED",
            data: enhancedData,
          },
          "*"
        );
      });

      // this.crashService.onJoinRoom().subscribe((data: any) => {
      //   this.sendToIframe("CRASH_ROOM_JOINED", data);
      // });

      // this.crashService.onRoundStats().subscribe((data: any) => {
      //   console.log("CRASH_ROUND_STATS", data);
      // });

      this.crashService.onRoundCountDown().subscribe((data: any) => {
        this.sendToIframe("CRASH_ROUND_COUNT_DOWN", data);
      });

      this.crashService.onCashOutBet().subscribe((data: any) => {
        const messageData = {
          type: "CRASH_BET_CASHOUT",
          manual_cashout: true,
          multiplier: data.escapeRate,
          winningAmount: data.winningAmount.toFixed(2),
          result: data.result,
        };
        this.sendToIframe("CRASH_BET_CASHOUT", messageData);
      });

      this.crashService.onAutoBetResults().subscribe((data: any) => {
        this.sendToIframe("CRASH_AUTO_BET_RESULTS", data);
      });

      // this.crashService.onPlayerBalanceChanged().subscribe((data: any) => {
      //   const dataWithLang = { ...data, lang: this.lang };
      //   this.sendToIframe("PLAYER_BALANCE_UPDATED", dataWithLang);
      // });

      this.crashService.onAutoCashOutBet().subscribe((data: any) => {
        const messageData = {
          type: "CRASH_BET_CASHOUT",
          manual_cashout: false,
          multiplier: data.bet.autoRate,
          winningAmount: data.bet.winningAmount.toFixed(2),
          result: data.bet.result,
        };
        this.sendToIframe("CRASH_BET_CASHOUT", messageData);
        window.postMessage(
          {
            type: "CRASH_BET_CASHOUT",
            manual_cashout: false,
            multiplier: data.bet.autoRate,
            winningAmount: data.bet.winningAmount.toFixed(2),
            result: data.bet.result,
          },
          "*"
        );
      });

      this.crashService.onUserResults().subscribe((data: any) => {
        const betResult = data.bets[0];
        const messageData = {
          type: "CRASH_BET_CASHOUT",
          manual_cashout: false,
          multiplier: betResult.autoRate,
          winningAmount: betResult.winningAmount.toFixed(2),
          result: betResult.result,
        };
        this.sendToIframe("CRASH_BET_CASHOUT", messageData);
      });

      this.crashService.onCancelBet().subscribe((data: any) => {
        this.sendToIframe("CRASH_BET_CANCELLED", data);
      });

      this.crashService.onRoundProgress().subscribe((data: any) => {
        this.sendToIframe("CRASH_ROUND_PROGRESS", data);
        triggerCrashRoundProgress(data);
        if (this.onRoundProgressCallback) {
          this.onRoundProgressCallback(data);
        }
      });

      this.crashService.onRoundStateUpdated().subscribe((data: any) => {
        this.sendToIframe("CRASH_ROUND_STATE", data);
      });

      this.crashService.onBetHistory().subscribe((data: any) => {
        this.sendToIframe("CRASH_BET_HISTORY", data);
      });

      this.crashService.onAutoBetStopped().subscribe((data: any) => {
      });

      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error("[CrashGameAdapter] Failed to initialize:", error);
      this.isInitialized = false;
      return false;
    }
  }

  private sendCurrentBalanceToIframe(data?: any): void {
    try {
      let balance: number;
      let currencyCode: string;
      const lang = this.lang;

      if (
        data &&
        data.player 
      ) {
        balance = data.player.balance;
        currencyCode = data.player.currency;

        const balanceData = {
          balance: balance,
          currencyCode: currencyCode,
          lang: lang,
        };
        const iframe = document.getElementById(
          "gameplayIframe"
        ) as HTMLIFrameElement;
        // if (iframe && iframe.contentWindow) {
        //   this.simpleIframeService.sendToIframeService(iframe, {
        //     type: "PLAYER_BALANCE_UPDATED",
        //     data: balanceData,
        //   });
        // }
        // console.log("PLAYER_BALANCE_UPDATED", balanceData);
      }
      // Remove the else block that causes delayed duplicate sending
    } catch (error) {
      console.error(
        "[TowerGameAdapter] Failed to send balance to iframe:",
        error
      );
    }
  }

  /**
   * Send message to iframe with simple validation
   */
  private sendToIframe(type: string, data: any): void {
    const iframe = document.getElementById(
      "gameplayIframe"
    ) as HTMLIFrameElement;
    if (!iframe || !iframe.contentWindow) {
      console.error(
        "[CrashGameAdapter] Iframe not available for message:",
        type
      );
      return;
    }
    // using simple iframe service for communication
    this.simpleIframeService.sendToIframeService(iframe, { type, data });
    this.sendCurrentBalanceToIframe(data);
  }

  /**
   * Update adapter configuration
   */
  public updateConfig(newConfig: Partial<SimpleIframeConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.simpleIframeService.updateConfig(this.config);
  }

  /**
   * Initialize crash game (alias for consistency)
   */
  public async crashGame(): Promise<boolean> {
    return await this.initializeCrashGame();
  }

  public setOnRoundProgressCallback(callback: (data: any) => void): void {
    this.onRoundProgressCallback = callback;
  }
}
