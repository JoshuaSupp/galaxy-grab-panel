import { storeClass } from "../../../../classes/GamePlay";
import { GamePlayComponent } from "../index";
import {
  DEFAULT_GAME_ID,
  ExaGamingSDK,
  TowerService,
} from "exagaming-integration-sdk";
import { gameSDKV2 } from "../../../../websocket";
import {
  SimpleIframeService,
  SimpleIframeConfig,
} from "../../../../services/IframeService";
import { gameIdG } from "../../../../index";
import {
  GameConfig,
  getGameConfig,
} from "../../../../helpers/gameConfigHelper";

/**
 * Tower Game Adapter - Singleton implementation
 * Extends GamePlay component functionality for Tower game
 * Integrates ExaGamingSDK with existing iframe communication system
 * Now includes optional security features for signature validation
 */
export class TowerGameAdapter {
  private static instance: TowerGameAdapter;
  private gamePlayComponent: GamePlayComponent;
  private gameState: any;
  private towerService: TowerService;
  private simpleIframeService: SimpleIframeService;
  private config: SimpleIframeConfig;
  private isInitialized: boolean = false;
  private gameConfig: GameConfig;
  private gameId: string;
  private autoBetCallbacks: {
    onResult?: (result: any) => void;
    onInit?: (data: any) => void;
    onStopped?: (data: any) => void;
  } = {};
  private selectedBlocks: Array<{ rowNumber: number; columnNumber: number }> =
    []; 

  private constructor(gamePlayComponent?: GamePlayComponent) {
    this.gamePlayComponent = gamePlayComponent;
    this.gameState = storeClass.getGame();
    this.gameId = gameIdG || "";

    this.gameConfig = getGameConfig(this.gameId);

    if (!this.gameConfig) {
      console.error(
        "[TowerGameAdapter] Game configuration not found for Tower (ID: 55)"
      );
      throw new Error("Tower game configuration not found");
    }
    const defaultConfig: SimpleIframeConfig = {
      allowedOrigins: this.gameConfig.iframeConfig.allowedOrigins,
    };
    this.config = { ...defaultConfig };
    // Initialize simple iframe service
    this.simpleIframeService = SimpleIframeService.getInstance(this.config);
    this.setupSimpleMessageHandlers();

    // console.log(
    //   "[TowerGameAdapter] Initialized with simple ID-based validation"
    // );
  }

  public static getInstance(
    gamePlayComponent?: GamePlayComponent
  ): TowerGameAdapter {
    if (!TowerGameAdapter.instance) {
      TowerGameAdapter.instance = new TowerGameAdapter(gamePlayComponent);
    }
    return TowerGameAdapter.instance;
  }

  /**
   * Check if the adapter is properly initialized
   */
  public isAdapterInitialized(): boolean {
    return this.isInitialized && !!this.towerService;
  }

  /**
   * Setup simple message handlers for Tower game actions
   */
  private setupSimpleMessageHandlers(): void {
    if (!this.simpleIframeService) return;
    this.simpleIframeService.onMessage(
      "TOWER_OPEN_BLOCK",
      (data: any, origin: string) => {
        console.log(
          `[TowerGameAdapter] TOWER_OPEN_BLOCK from ${origin}:`,
          data
        );
        this.openBlock(data.data.rowNumber, data.data.columnNumber);
      }
    );
    
  }

  /**
   * Initialize Tower game with ExaGamingSDK
   */
  public async initializeTowerGame(): Promise<boolean> {
    try {
      // console.log("[TowerGameAdapter] Initializing Tower game...");

      // Use the already initialized gameSDKV2 from websocket connection
      if (!gameSDKV2) {
        // console.error(
        //   "[TowerGameAdapter] gameSDKV2 not available - websocket connection may not be established"
        // );
        return false;
      }
      this.towerService = gameSDKV2;
      this.isInitialized = true;

      // Setup existing listeners for Tower Game events
      this.towerService.onOpenBlock().subscribe((data: any) => {
        // console.log("[TowerGameAdapter] Tile opened:", data);
        const filteredData = {
          result: data.result,
          winningAmount: data.winningAmount,
          incorrectBlocks: data.incorrectBlocks,
          correctBlocks: data.correctBlocks,
        };
        this.sendToIframe("TOWER_OPEN_BLOCK_RESULT", filteredData, data); // Pass original data as resultData
        window.postMessage(
          {
            type: "TOWER_OPEN_BLOCK_RESULT",
            data: filteredData,
          },
          "*"
        );
      });
      // Listen for bet placement events
      this.towerService.onBetResults().subscribe((data: any) => {
        // console.log("[TowerGameAdapter] Bet placed:", data);
        const filteredData = {
          gameId: this.gameId,
          betAmount: data.betAmount,
          result: "pending",
          winningAmount: data.winningAmount || 0,
          openedColumns: data.openedColumns,
        };
        this.sendToIframe("TOWER_BET_PLACED", filteredData, data); // Pass original data as resultData
        window.postMessage(
          {
            type: "TOWER_BET_PLACED",
            data: filteredData,
          },
          "*"
        );
      });
      // Listen for cash out events from server
      this.towerService.onCashOutBet().subscribe((data: any) => {
        // console.log("[TowerGameAdapter] Cash out:", data);
        this.sendToIframe("TOWER_CASH_OUT", data, data);
        window.postMessage(
          {
            type: "TOWER_CASH_OUT",
            data: data,
          },
          "*"
        );
      });
      // Listen for bet cancel events from server
      this.towerService.onCancelBet().subscribe((data: any) => {
        // console.log("[TowerGameAdapter] Bet cancelled:", data);
        const filteredData = {
          result: data.result,
          incorrectBlocks: data.incorrectBlocks,
          correctBlocks: data.correctBlocks,
        };
        this.sendToIframe("TOWER_BET_CANCELLED", filteredData, data);
      });
      // Listen for bet history events
      this.towerService.onBetHistory().subscribe((data: any) => {
        // console.log("[TowerGameAdapter] Bet history:", data);
        this.sendToIframe("TOWER_BET_HISTORY", data, data);
      });

      // Add player balance change listener with config validation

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

      // Add auto-bet listeners
      this.setupAutoBetListeners();

      // console.log("[TowerGameAdapter] Tower game initialized successfully");
      return true;
    } catch (error) {
      // console.error(
      //   "[TowerGameAdapter] Failed to initialize tower game:",
      //   error
      // );
      return false;
    }
  }

  /**
   * Setup auto-bet listeners
   */
  private setupAutoBetListeners(): void {
    if (!this.towerService) {
      // console.warn(
      //   "[TowerGameAdapter] towerService not available for auto-bet listeners"
      // );
      return;
    }

    // Listen for auto-bet results
    this.towerService.onAutoPlayResults().subscribe((result: any) => {
      // console.log("[TowerGameAdapter] Auto-bet result:", result);
      if (this.autoBetCallbacks.onResult) {
        this.autoBetCallbacks.onResult(result);
      }
      // Also send to iframe if needed
      this.sendToIframe("TOWER_AUTO_BET_RESULT", result, result);
    });

    // Listen for auto-bet initialization
    this.towerService.onAutoBetInit().subscribe((data: any) => {
      // console.log("[TowerGameAdapter] Auto-bet initialized:", data);
      if (this.autoBetCallbacks.onInit) {
        this.autoBetCallbacks.onInit(data);
      }
      this.sendToIframe("TOWER_AUTO_BET_INIT", data, data);
    });

    // Listen for auto-bet stopped
    this.towerService.onAutoBetStopped().subscribe((data: any) => {
      // console.log("[TowerGameAdapter] Auto-bet stopped:", data);
      if (this.autoBetCallbacks.onStopped) {
        this.autoBetCallbacks.onStopped(data);
      }
      this.sendToIframe("TOWER_AUTO_BET_STOPPED", data, data);
    });
  }

  /**
   * Register auto-bet callbacks from BetButtons
   */
  public registerAutoBetCallbacks(callbacks: {
    onResult?: (result: any) => void;
    onInit?: (data: any) => void;
    onStopped?: (data: any) => void;
  }): void {
    this.autoBetCallbacks = { ...this.autoBetCallbacks, ...callbacks };
    // console.log("[TowerGameAdapter] Auto-bet callbacks registered");
  }

  /**
   * Start auto-bet with payload and handle auto-generated blocks
   */
  public startAutoBet(payload: any): void {
    if (!this.towerService) {
      // console.error(
      //   "[TowerGameAdapter] towerService not available for auto-betting"
      // );
      return;
    }
    try {
      // Check if auto-generate blocks is enabled
      if (payload.autoGenerateBlocks) {
        this.sendAutoGeneratedBlocksToIframe({
          autoGenerateBlocks: true,
        });
      }


      if (
        payload.selectedBlocks &&
        payload.selectedBlocks.length === 0 &&
        this.selectedBlocks.length === 0
      ) {
        console.warn(
          "[TowerGameAdapter] No selected blocks available for auto-bet"
        );
        // Either wait for blocks or proceed with auto-generate
      }
      const autoBetPayload = {
        ...payload,
        selectedBlocks:
          this.selectedBlocks.length > 0 ? this.selectedBlocks : undefined,
      };

      this.towerService.placeAutoBet(autoBetPayload);
      // console.log("[TowerGameAdapter] Auto-bet started:", payload);
    } catch (error) {
      console.error("[TowerGameAdapter] Failed to start auto-bet:", error);
    }
  }

  /**
   * Stop auto-bet
   */
  public stopAutoBet(): void {
    if (!this.towerService) {
      console.error(
        "[TowerGameAdapter] towerService not available for stopping auto-bet"
      );
      return;
    }

    try {
      this.towerService.stopAutoBet();
      // console.log("[TowerGameAdapter] Auto-bet stop requested");
    } catch (error) {
      console.error("[TowerGameAdapter] Failed to stop auto-bet:", error);
    }
  }

  /**
   * Place bet using towerService with validation
   */
  public placeTowerBetValidation(betAmount: number, riskLevel: number): void {
    if (!this.towerService) {
      console.error("[TowerGameAdapter] towerService not available");
      return;
    }

    // Validate input parameters
    if (typeof betAmount !== "number" || betAmount <= 0) {
      console.error("[TowerGameAdapter] Invalid bet amount:", betAmount);
      return;
    }

    if (typeof riskLevel !== "number" || riskLevel < 0 || riskLevel > 3) {
      console.error("[TowerGameAdapter] Invalid risk level:", riskLevel);
      return;
    }

    try {
      this.towerService.placeBet({
        betAmount,
        riskLevel,
      });
      // console.log(
      //   `[TowerGameAdapter] Bet placed: ${betAmount} with risk level ${riskLevel}`
      // );
    } catch (error) {
      console.error("[TowerGameAdapter] Failed to place bet:", error);
    }
  }
  /**
   * Open block using towerService with validation
   */
  public openBlock(rowNumber: number, columnNumber: number): void {
    if (!this.towerService) {
      console.error("[TowerGameAdapter] towerService not available");
      return;
    }
    // Validate input parameters
    if (typeof rowNumber !== "number" || rowNumber < 0) {
      console.error("[TowerGameAdapter] Invalid row number:", rowNumber);
      return;
    }
    if (typeof columnNumber !== "number" || columnNumber < 0) {
      console.error("[TowerGameAdapter] Invalid column number:", columnNumber);
      return;
    }
    try {
      this.towerService.openBlock({
        rowNumber,
        columnNumber,
      });
      console.log(
        `[TowerGameAdapter] Tile opened: row ${rowNumber}, column ${columnNumber}`
      );
    } catch (error) {
      console.error("[TowerGameAdapter] Failed to open tile:", error);
    }
  }
  /**
   * Cash out current bet using towerService
   */
  public cashOut(): void {
    if (!this.towerService) {
      console.error("[TowerGameAdapter] towerService not available");
      return;
    }

    try {
      this.towerService.cashOutBet();
      // console.log("[TowerGameAdapter] Cash out request sent");
    } catch (error) {
      console.error("[TowerGameAdapter] Failed to cash out:", error);
    }
  }
  /**
   * Cancel current bet using towerService
   */
  public cancelBet(): void {
    if (!this.towerService) {
      console.error("[TowerGameAdapter] towerService not available");
      return;
    }

    try {
      this.towerService.cancelBet();
      // console.log("[TowerGameAdapter] Cancel bet request sent");
    } catch (error) {
      console.error("[TowerGameAdapter] Failed to cancel bet:", error);
    }
  }
  /**
   * Get bet history using towerService
   */
  public getBetHistory(): void {
    if (!this.towerService) {
      console.error("[TowerGameAdapter] towerService not available");
      return;
    }

    try {
      this.towerService.getBetHistory();
      // console.log("[TowerGameAdapter] Bet history request sent");
    } catch (error) {
      console.error("[TowerGameAdapter] Failed to get bet history:", error);
    }
  }

  /**
   * Sending difficulty to Iframe
   */
  public sendDifficultyToIframe(difficultyData: {
    difficulty: string;
    riskLevel: number;
  }): void {
    // console.log(
    //   "[TowerGameAdapter] sendDifficultyToIframe called with:",
    //   difficultyData
    // );
    this.sendToIframe("TOWER_DIFFICULTY_SELECTED", difficultyData);
    // console.log(
    //   "[TowerGameAdapter] sendToIframe called for TOWER_DIFFICULTY_SELECTED"
    // );
  }

  /**
   * Send auto-generated blocks to iframe when auto-select is enabled
   */
  public sendAutoGeneratedBlocksToIframe(blocksData: {
    autoGenerateBlocks: boolean;
    generatedBlocks?: Array<{ rowNumber: number; columnNumber: number }>;
  }): void {
    // console.log(
    //   "[TowerGameAdapter] sendAutoGeneratedBlocksToIframe called with:",
    //   blocksData
    // );
    // Send to iframe using the adapter's method
    this.sendToIframe("TOWER_AUTO_GENERATED_BLOCKS", blocksData);
    // Also send via window.postMessage (like other working methods)
    window.postMessage(
      {
        type: "TOWER_AUTO_GENERATED_BLOCKS",
        data: blocksData,
      },
      "*"
    );

    // console.log(
    //   "[TowerGameAdapter] Message sent to iframe: TOWER_AUTO_GENERATED_BLOCKS"
    // );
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
        "[TowerGameAdapter] Iframe not available for message:",
        type
      );
      return;
    }
    this.simpleIframeService.sendToIframeService(iframe, { type, data });
    this.sendCurrentBalanceToIframe(resultData);

    // console.log(
    //   "[TowerGameAdapter] Message sent to iframe: TOWER_AUTO_GENERATED_BLOCKS"
    // );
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

  /**
   * Update simple configuration
   */
  public updateConfig(newConfig: Partial<SimpleIframeConfig>): void {
    this.config = { ...this.config, ...newConfig };

    if (this.simpleIframeService) {
      this.simpleIframeService.updateConfig({
        allowedOrigins: newConfig.allowedOrigins,
      });
    }
  }

  /**
   * Get validation status
   */
  public getStatus(): {
    enabled: boolean;
    allowedOrigins: string[];
    registeredMessageTypes: string[];
  } {
    return {
      enabled: true,
      allowedOrigins: this.config.allowedOrigins,
      registeredMessageTypes:
        this.simpleIframeService.getRegisteredMessageTypes(),
    };
  }
  /**
   * Cleanup resources
   */
  public destroy(): void {
    if (this.simpleIframeService) {
      this.simpleIframeService.destroy();
    }
    // console.log("[TowerGameAdapter] Adapter destroyed");
  }
  /**
   * Legacy method for backward compatibility
   */
  public async TowerGame(): Promise<boolean> {
    return this.initializeTowerGame();
  }
}
