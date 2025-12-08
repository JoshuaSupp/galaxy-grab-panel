import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  DEFAULT_GAME_ID,
  ExaGamingSDK,
  MineService,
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
import { getCurrentBetAmount } from "../../../../helpers/helper";
import { getMineCount } from "../../../../helpers/mineHelper";

/**
 * Mines Game Adapter - Extends GamePlay component functionality for Mines game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Follows the same pattern as TowerGameAdapter for consistency
 */
export class MinesGameAdapter {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private minesService: MineService;
  private simpleIframeService: SimpleIframeService;
  private config: SimpleIframeConfig;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;
  private autoBetCallbacks: {
    onResult?: (result: any) => void;
    onInit?: (data: any) => void;
    onStopped?: (data: any) => void;
  } = {};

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
        "[MinesGameAdapter] Game configuration not found for Mines (ID: 32)"
      );
      throw new Error("Mines game configuration not found");
    }

    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: this.gameConfig.iframeConfig.allowedOrigins,
      targetOrigin: this.gameConfig.iframeConfig.targetOrigin,
    };

    this.config = { ...defaultConfig, ...customConfig };
    this.simpleIframeService = SimpleIframeService.getInstance(this.config);
    this.setupSimpleMessageHandlers();
  }

  /**
   * Setup simple message handlers for Mines game actions
   */
  private setupSimpleMessageHandlers(): void {
    if (!this.simpleIframeService) return;

    // Register simple handlers for each Mines message type
    this.simpleIframeService.onMessage(
      "MINES_OPEN_BLOCK",
      (data: any, origin: string) => {
        const tileNumber = data.data.tileNumber;
        this.openTile(tileNumber);
      }
    );

    this.simpleIframeService.onMessage(
      "MINES_GET_HISTORY",
      (data: any, origin: string) => {
        this.getBetHistory();
      }
    );
  }

  /**
   * Initialize Mines game with ExaGamingSDK
   */
  public async initializeMinesGame(): Promise<boolean> {
    try {
      // Use the already initialized gameSDKV2 from websocket connection
      if (!gameSDKV2) {
        console.error(
          "[MinesGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        );
        return false;
      }
      this.minesService = gameSDKV2;
      // Setup listeners for Mines Game events
      this.minesService.onOpenTile().subscribe((data: any) => {
        this.sendToIframe("MINES_OPEN_BLOCK_RESULT", data, data);
        const filteredData = {
          result: data.result,
          winningAmount: data.winningAmount,
          incorrectBlocks: data.incorrectBlocks,
          correctBlocks: data.correctBlocks,
        };
        window.postMessage(
          {
            type: "MINES_OPEN_BLOCK_RESULT",
            data: filteredData,
          },
          "*"
        );
      });


      this.minesService.onBetResults().subscribe((data: any) => {
        this.sendToIframe("MINES_BET_PLACED", data, data);
        window.postMessage(
          {
            type: "MINES_BET_PLACED",
            data: data,
          },
          "*"
        );
      });
      // Listen for cash out events
      this.minesService.onCashOutBet().subscribe((data: any) => {
        this.sendToIframe("MINES_CASH_OUT", data, data);
        window.postMessage(
          {
            type: "MINES_CASH_OUT",
            data: data,
          },
          "*"
        );
      });
      // Listen for bet cancel events
      this.minesService.onCancelBet().subscribe((data: any) => {
        this.sendToIframe("MINES_BET_CANCELLED", data, data);
      });
      // Listen for bet history events
      this.minesService.onBetHistory().subscribe((data: any) => {
        this.sendToIframe("MINES_BET_HISTORY", data, data);
      });
      
      storeClass.onPlayerBalanceChange((balance: any) => {
        const config = storeClass.getConfig();
        const player = storeClass.getPlayer();
        const currencyCode = config?.currencyCode;
        if (currencyCode && player.userId) {
          const balanceData = {
            balance: balance,
            currencyCode: currencyCode,
          };
          this.sendToIframe("PLAYER_BALANCE_UPDATED", balanceData, balanceData);
        }
      });
      this.setupAutoBetListeners();
      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error(
        "[MinesGameAdapter] Failed to initialize mines game:",
        error
      );
      return false;
    }
  }

  /**
   * Setup auto-bet listeners for Mines game
   */
  private setupAutoBetListeners(): void {
    if (!this.minesService) {
      console.warn(
        "[MinesGameAdapter] minesService not available for auto-bet listeners"
      );
      return;
    }
    this.minesService.onAutoPlayResults().subscribe((result: any) => {
      if (this.autoBetCallbacks.onResult) {
        this.autoBetCallbacks.onResult(result);
      }
      this.sendToIframe("MINES_AUTO_BET_RESULT", result, result);
    });
    this.minesService.onAutoBetInit().subscribe((data: any) => {
      if (this.autoBetCallbacks.onInit) {
        this.autoBetCallbacks.onInit(data);
      }
      this.sendToIframe("MINES_AUTO_BET_INIT", data, data);
    });
    this.minesService.onAutoBetStopped().subscribe((data: any) => {
      if (this.autoBetCallbacks.onStopped) {
        this.autoBetCallbacks.onStopped(data);
      }
      this.sendToIframe("MINES_AUTO_BET_STOPPED", data, data);
    });
  }


  /**
   * Open tile using minesService with validation
   */
  public openTile(tileNumber: number): void {
    if (!this.minesService) {
      console.error("[MinesGameAdapter] minesService not available");
      return;
    }
    if (typeof tileNumber !== "number" || tileNumber < 0 || tileNumber > 25) {
      console.error("[MinesGameAdapter] Invalid tile number:", tileNumber);
      return;
    }
    try {
      this.minesService.openTile({
        tileNumber,
      }); 
    } catch (error) {
      console.error("[MinesGameAdapter] Failed to open tile:", error);
    }
  }

  /**
   * Cash out current bet using minesService
   */
  public cashOut(): void {
    if (!this.minesService) {
      console.error("[MinesGameAdapter] minesService not available");
      return;
    }

    try {
      this.minesService.cashOutBet();     
    } catch (error) {
      console.error("[MinesGameAdapter] Failed to cash out:", error);
    }
  }

  /**
   * Cancel current bet using minesService
   */
  public cancelBet(): void {
    if (!this.minesService) {
      console.error("[MinesGameAdapter] minesService not available");
      return;
    }

    try {
      this.minesService.cancelBet();
    } catch (error) {
      console.error("[MinesGameAdapter] Failed to cancel bet:", error);
    }
  }

  /**
   * Get bet history using minesService
   */
  public getBetHistory(): void {
    if (!this.minesService) {
      console.error("[MinesGameAdapter] minesService not available");
      return;
    }
    try {
      this.minesService.getBetHistory();
    } catch (error) {
      console.error("[MinesGameAdapter] Failed to get bet history:", error);
    }
  }

  /**
   * Send message to iframe with simple validation
   */
  private sendToIframe(type: string,data: any, resultData: any): void {
    const iframe = document.getElementById(
      "gameplayIframe"
    ) as HTMLIFrameElement;
    if (!iframe || !iframe.contentWindow) {
      console.error(
        "[MinesGameAdapter] Iframe not available for message:",
        type
      );
      return;
    }
    // using simple iframe service for communication
    this.simpleIframeService.sendToIframeService(iframe, { type, data });
    this.sendCurrentBalanceToIframe(resultData);
  }
  

   /**
   * Send current player balance to iframe
   */
  private sendCurrentBalanceToIframe(resultData?: any): void {
    try {
      let balance: number;
      let currencyCode: string;

      if (
        resultData &&
        resultData.player &&
        typeof resultData.player.balance === "number"
      ) {
        balance = resultData.player.balance;
        currencyCode = resultData.player.currency;

        const balanceData = {
          balance: balance,
          currencyCode: currencyCode,
        };

        const iframe = document.getElementById(
          "gameplayIframe"
        ) as HTMLIFrameElement;
        if (iframe && iframe.contentWindow) {
          this.simpleIframeService.sendToIframeService(iframe, {
            type: "PLAYER_BALANCE_UPDATED",
            data: balanceData,
          });
        }
      }
      // Remove the else block that causes delayed duplicate sending
    } catch (error) {
      console.error(
        "[TowerGameAdapter] Failed to send balance to iframe:",
        error
      );
    }
  }

}
