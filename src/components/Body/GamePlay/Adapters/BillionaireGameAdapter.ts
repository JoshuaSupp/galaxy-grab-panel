import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  DEFAULT_GAME_ID,
  ExaGamingSDK,
  BillionaireService,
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
import { Observable } from "rxjs";

/**
 * Billionaire Game Adapter - Extends GamePlay component functionality for Billionaire game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Follows the same pattern as RouletteGameAdapter for consistency
 */
export class BillionaireGameAdapter {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private billionaireService: BillionaireService;
  private simpleIframeService: SimpleIframeService;
  private config: SimpleIframeConfig;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;
  private autoBetCallbacks: {
    onResult?: (result: any) => void;
    onInit?: (data: any) => void;
    onStopped?: (data: any) => void;
  } = {};
  private storedGameSpecificConfig: any = null;
  private configSubscription: any = null;
  private gameCanStartPending: boolean = false;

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
        "[BillionaireGameAdapter] Game configuration not found for Billionaire (ID: 76)"
      );
      throw new Error("Billionaire game configuration not found");
    }
    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: this.gameConfig.iframeConfig.allowedOrigins,
    };
    this.config = { ...defaultConfig, ...customConfig };
    this.simpleIframeService = SimpleIframeService.getInstance(this.config);
    this.setupSimpleMessageHandlers();

  }

  private setupSimpleMessageHandlers(): void {
    this.simpleIframeService.onMessage(
      "BILLIONAIRE_GET_HISTORY",
      (data: any, origin: string) => {
        this.getBetHistory();
      }
    );
  
    this.simpleIframeService.onMessage(
      "BILLIONAIRE_GAME_CAN_START",
      (data: any, origin: string) => {
        if (data.data.gameCanStart && this.billionaireService) {
          this.gameCanStartPending = true;
          this.processGameStart();
        }
      }
    );
  }

  private processGameStart(): void {
    if (this.storedGameSpecificConfig && this.gameCanStartPending) {
      this.billionaireService.joinGame();
      this.sendToIframe("GAME_SPECIFIC_CONFIG", this.storedGameSpecificConfig);
      this.gameCanStartPending = false;
    } else if (this.gameCanStartPending) {
      setTimeout(() => this.processGameStart(), 100);
    }
  }

  /**
   * Store game specific configuration to send later when game can start
   */
  private sendGameConfigToIframe(): void {
    try {
      this.configSubscription = this.billionaireService.onConfig().subscribe((configData: any) => {
        if (configData && configData.gameSpecificConfig) {
          this.storedGameSpecificConfig = configData.gameSpecificConfig;
          if (this.gameCanStartPending) {
            this.processGameStart();
          }
        } else {
          console.warn("[BillionaireGameAdapter] No gameSpecificConfig available to store");
        }
      });
    } catch (error) {
      console.error("[BillionaireGameAdapter] Failed to store game specific config:", error);
    }
  }

  /**
   * Initialize the Billionaire game adapter
   * Sets up SDK connection and validates configuration
   */
  public async initializeBillionaireGame(): Promise<boolean> {
    try {
      if (this.isInitialized) {
        return true;
      }
      if (!gameSDKV2) {
        console.error(
          "[BillionaireGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        );
        return false;
      }

      this.billionaireService = gameSDKV2;

      // Listen for bet placement events
      this.billionaireService.onBetResults().subscribe((data: any) => {
        // Pass filtered data as message, original data as resultData for balance extraction
        this.sendToIframe("BILLIONAIRE_BET_PLACED", data, data);
        window.postMessage(
          {
            type: "BILLIONAIRE_BET_PLACED",
            data: data, 
          },
          "*"
        );
      });
      // Listen for bet history events
      this.billionaireService.onBetHistory().subscribe((data: any) => {
        this.sendToIframe("BILLIONAIRE_BET_HISTORY", data, data);
      });

      // Listen for game graph updates
      this.billionaireService.onGameGraphUpdates().subscribe((data: any) => {
        this.sendToIframe("BILLIONAIRE_GRAPH_UPDATE", data);
      });

      // Listen for game stats
      this.billionaireService.onGameStatsHistory().subscribe((data: any) => {
        this.sendToIframe("BILLIONAIRE_GAME_STATS_HISTORY", data);
      });

      // Listen for game stats history updates
      this.billionaireService.onGameStatsHistoryUpdates().subscribe((data: any) => {
        this.sendToIframe("BILLIONAIRE_GAME_STATS_HISTORY_UPDATE", data);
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
          this.sendToIframe("PLAYER_BALANCE_UPDATED", balanceData);
        }
      });

      this.sendGameConfigToIframe();

      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error("[BillionaireGameAdapter] Failed to initialize:", error);
      this.isInitialized = false;
      return false;
    }
  }

  
  /**
   * Get bet history for Billionaire game
   */
  public getBetHistory(): void {
    if (!this.billionaireService) {
      console.error(
        "[BillionaireGameAdapter] billionaireService not available"
      );
      return;
    }

    try {
      this.billionaireService.getBetHistory();
    } catch (error) {
      console.error(
        "[BillionaireGameAdapter] Failed to get bet history:",
        error
      );
    }
  }

  /**
   * Send message to iframe with simple validation
   */
  private sendToIframe(type: string, data: any, resultData?: any): void {
    const iframe = document.getElementById(
      "gameplayIframe"
    ) as HTMLIFrameElement;
    if (!iframe || !iframe.contentWindow) {
      console.error(
        "[BillionaireGameAdapter] Iframe not available for message:",
        type
      );
      return;
    }
    // using simple iframe service for communication
    this.simpleIframeService.sendToIframeService(iframe, { type, data });
    this.sendCurrentBalanceToIframe(resultData);
    const message = { type, data };
    // console.log("message", message);
  }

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
