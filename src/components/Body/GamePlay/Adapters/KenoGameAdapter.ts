import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  DEFAULT_GAME_ID,
  ExaGamingSDK,
  KenoService,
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
import { storeKenoGameData } from "../../../../helpers/kenoHelper";

/**
 * Keno Game Adapter - Extends GamePlay component functionality for Keno game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Follows the same pattern as TowerGameAdapter for consistency
 */
export class KenoGameAdapter {
  private gameId: string;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private kenoService: KenoService;
  private simpleIframeService: SimpleIframeService;
  private config: SimpleIframeConfig;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;
  // Add storage for selected numbers from iframe
  private selectedNumbersFromIframe: number[] = [];
  private selectedNumbersPromiseResolve: ((numbers: number[]) => void) | null =
    null;
  private autoBetCallbacks: {
    onResult?: (result: any) => void;
    onInit?: (data: any) => void;
    onStopped?: (data: any) => void;
  } = {};
  private selectedNumbers: number[] = [];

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
        "[KenoGameAdapter] Game configuration not found for Keno (ID: 58)"
      );
      throw new Error("Keno game configuration not found");
    }
    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: this.gameConfig.iframeConfig.allowedOrigins,
    };
    this.config = { ...defaultConfig, ...customConfig };
    this.simpleIframeService = SimpleIframeService.getInstance(this.config);
    this.setupSimpleMessageHandlers();
  }

  /**
   * Setup simple message handlers for Keno game actions
   */
  private setupSimpleMessageHandlers(): void {
    if (!this.simpleIframeService) return;
    this.simpleIframeService.onMessage(
      "KENO_SELECTED_NUMBERS_CHANGED",
      (data: any, origin: string) => {
        this.selectedNumbers = data.selectedNumbers || [];
        const messageData = data.data || data;
        if (messageData && typeof messageData === "object") {
          storeKenoGameData(messageData);
        } else {
          console.error(
            "[KenoGameAdapter] Invalid KENO_SELECTED_NUMBERS_CHANGED data:",
            data
          );
        }
      }
    );

    this.simpleIframeService.onMessage(
      "MINES_GET_HISTORY",
      (data: any, origin: string) => {
        this.getBetHistory();
      }
    );
  }

  public getSelectedNumbers(): number[] {
    return this.selectedNumbers;
  }

  /**
   * Initialize Keno game with ExaGamingSDK
   */
  public async initializeKenoGame(): Promise<boolean> {
    try {
      // Use the already initialized gameSDKV2 from websocket connection
      if (!gameSDKV2) {
        console.error(
          "[KenoGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        );
        return false;
      }
      this.kenoService = gameSDKV2;
      // Listen for bet placement events
      this.kenoService.onBetResults().subscribe((data: any) => {
        this.sendToIframe("KENO_BET_PLACED", data, data);
        window.postMessage(
          {
            type: "KENO_BET_PLACED",
            data: data,
          },
          "*"
        );
      });

      // Listen for bet history events
      this.kenoService.onBetHistory().subscribe((data: any) => {
        this.sendToIframe("KENO_BET_HISTORY", data, data);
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
      this.isInitialized = true;
      this.setupAutoBetListeners();
      return true;
    } catch (error) {
      console.error("[KenoGameAdapter] Failed to initialize keno game:", error);
      return false;
    }
  }

  /**
   * Setup auto-bet listeners
   */
  private setupAutoBetListeners(): void {
    if (!this.kenoService) {
      // console.warn(
      //   "[TowerGameAdapter] towerService not available for auto-bet listeners"
      // );
      return;
    }

    // Listen for auto-bet results
    this.kenoService.onAutoPlayResults().subscribe((result: any) => {
      if (this.autoBetCallbacks.onResult) {
        this.autoBetCallbacks.onResult(result);
      }
      this.sendToIframe("KENO_AUTO_BET_RESULT", result, result);
    });

    // Listen for auto-bet initialization
    this.kenoService.onAutoBetInit().subscribe((data: any) => {
      if (this.autoBetCallbacks.onInit) {
        this.autoBetCallbacks.onInit(data);
      }
      this.sendToIframe("KENO_AUTO_BET_INIT", data, data);
    });

    // Listen for auto-bet stopped
    this.kenoService.onAutoBetStopped().subscribe((data: any) => {
      if (this.autoBetCallbacks.onStopped) {
        this.autoBetCallbacks.onStopped(data);
      }
      this.sendToIframe("KENO_AUTO_BET_STOPPED", data, data);
    });
  }

  /**
   * Place bet using kenoService with validation
   */
  public placeKenoBetValidation(
    betAmount: number,
    selectedNumbers: number
  ): void {
    if (!this.kenoService) {
      console.error("[KenoGameAdapter] kenoService not available");
      return;
    }

    // Validate input parameters
    if (typeof betAmount !== "number" || betAmount <= 0) {
      console.error("[KenoGameAdapter] Invalid bet amount:", betAmount);
      return;
    }

    if (
      typeof selectedNumbers !== "number" ||
      selectedNumbers < 1 ||
      selectedNumbers > 10
    ) {
      console.error("[KenoGameAdapter] Invalid keno count:", selectedNumbers);
      return;
    }
    try {
      this.kenoService.placeBet({
        betAmount,
        selectedNumbers: [selectedNumbers],
      });
    } catch (error) {
      console.error("[KenoGameAdapter] Failed to place bet:", error);
    }
  }

  /**
   * Get bet history using kenoService
   */
  public getBetHistory(): void {
    if (!this.kenoService) {
      console.error("[KenoGameAdapter] kenoService not available");
      return;
    }

    try {
      this.kenoService.getBetHistory();
    } catch (error) {
      console.error("[KenoGameAdapter] Failed to get bet history:", error);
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
        "[KenoGameAdapter] Iframe not available for message:",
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
