// Mock implementation of crash game SDK to maintain UI functionality

// Enums
export enum CloseSessionReason {
  ANOTHER_LAUNCH = 'ANOTHER_LAUNCH',
  ANOTHER_SESSION = 'ANOTHER_SESSION',
  IDLE = 'IDLE',
  NETWORK_ERROR = 'NETWORK_ERROR'
}

export enum UpdateBetAmountStatus {
  SUCCESS = 'SUCCESS',
  INSUFICIENT_BALANCE = 'INSUFICIENT_BALANCE',
  LESS_THAN_MIN_AMOUNT = 'LESS_THAN_MIN_AMOUNT'
}


// Interfaces
export interface AmountPreset {
  amount: number;
  title: string;
  isEnable: boolean;
}

export interface GameMessageDto<T = any> {
  data: T;
  type?: string;
}

export interface GameConfigDataDto {
  playerInfo: {
    nickname: string;
    balance: number;
  };
  currencyConfig: {
    currencyCode: string;
    symbol: string;
    decimal: number;
    decimals: boolean;
  };
  langConfig: {
    lang: string;
    rtl: boolean;
  };
  gameConfig: {
    gameId: string;
    minStake: number;
    maxStake: number;
    byGameId: {
      [key: string]: {
        uiConfig: {
          GRAPH_SPEED: number;
          GRAPH_X_INCREMENT: number;
          GRAPH_LINE_WIDTH: number;
          GRAPH_MIN_MAX_FACTOR: number;
          GRAPH_CIRCLE_MARKER_SIZE: number;
          GAME_BACKGROUND_SPEED: number;
        };
      };
    };
  };
}


// Mock Game SDK class
export class Tradeblazer {
  private callbacks: { [key: string]: Function[] } = {};
  private connected = false;

  constructor() {
    console.log('[Mock] Game SDK initialized');
  }

  // Connection methods
  async connect(config: { token: string }) {
    console.log('[Mock] Connecting with token:', config.token);
    this.connected = true;
    setTimeout(() => {
      this.trigger('onOpenConnection');
      // Auto-trigger initial config to bypass loading screen
      this.triggerInitialConfig();
    }, 100);
    return Promise.resolve();
  }

  disconnect() {
    console.log('[Mock] Disconnected');
    this.connected = false;
    this.trigger('onCloseConnection');
  }

  isConnected() {
    return this.connected;
  }

  // Event handlers
  onWorkerIsReady(callback: Function) {
    setTimeout(callback, 50); // Simulate worker ready
  }

  onOpenConnection(callback: Function) {
    this.addCallback('onOpenConnection', callback);
  }

  onCloseConnection(callback: Function) {
    this.addCallback('onCloseConnection', callback);
  }

  onErrorConnection(callback: Function) {
    this.addCallback('onErrorConnection', callback);
  }

  onUpdateBetAmount(callback: Function) {
    this.addCallback('onUpdateBetAmount', callback);
  }

  onUpdatePresets(callback: Function) {
    this.addCallback('onUpdatePresets', callback);
    // Simulate initial presets
    setTimeout(() => {
      const mockPresets = {
        presets: [
          { amount: 10, title: '10', isEnable: true },
          { amount: 50, title: '50', isEnable: true },
          { amount: 100, title: '100', isEnable: true },
          { amount: 200, title: '200', isEnable: true }
        ],
        selectedPresetIndex: 0
      };
      callback(mockPresets);
    }, 100);
  }

  // Bet amount methods
  async updateBetAmount(amount: number | string) {
    console.log('[Mock] Updating bet amount:', amount);
    const numAmount = Number(amount);
    
    // Simulate bet amount validation
    setTimeout(() => {
      const response = {
        updatedBetAmount: numAmount,
        status: numAmount > 0 ? UpdateBetAmountStatus.SUCCESS : UpdateBetAmountStatus.LESS_THAN_MIN_AMOUNT
      };
      this.trigger('onUpdateBetAmount', response);
    }, 50);
  }

  async getBetAmount() {
    console.log('[Mock] Getting bet amount');
    setTimeout(() => {
      const response = {
        updatedBetAmount: 10,
        status: UpdateBetAmountStatus.SUCCESS
      };
      this.trigger('onUpdateBetAmount', response);
    }, 50);
  }

  async setBetAmountToMax() {
    console.log('[Mock] Setting bet to max');
    this.updateBetAmount(1000);
  }

  async setBetAmountToMin() {
    console.log('[Mock] Setting bet to min');
    this.updateBetAmount(2);
  }

  async doubleBetAmount() {
    console.log('[Mock] Doubling bet amount');
    this.updateBetAmount(20); // Mock current * 2
  }

  async halveBetAmount() {
    console.log('[Mock] Halving bet amount');
    this.updateBetAmount(5); // Mock current / 2
  }

  async incBetAmount() {
    console.log('[Mock] Incrementing bet amount');
    this.updateBetAmount(11); // Mock current + 1
  }

  async decBetAmount() {
    console.log('[Mock] Decrementing bet amount');
    this.updateBetAmount(9); // Mock current - 1
  }

  async setBetAmountByPreset(value: string) {
    console.log('[Mock] Setting bet amount by preset:', value);
    const numValue = value === '1k' ? 1000 : Number(value);
    this.updateBetAmount(numValue);
  }

  async getPresets() {
    console.log('[Mock] Getting presets');
    // Trigger preset update
    setTimeout(() => {
      this.trigger('onUpdatePresets', {
        presets: [
          { amount: 10, title: '10', isEnable: true },
          { amount: 25, title: '50', isEnable: true },
          { amount: 50, title: '100', isEnable: true },
          { amount: 100, title: '200', isEnable: true }
        ],
        selectedPresetIndex: 0
      });
    }, 50);
  }

  // Additional event handlers for UI functionality
  onConfig(callback: Function) {
    this.addCallback('onConfig', callback);
  }

  onCurrentPositions(callback: Function) {
    this.addCallback('onCurrentPositions', callback);
  }

  onPlayerHistoryResponse(callback: Function) {
    this.addCallback('onPlayerHistoryResponse', callback);
  }

  onNewValue(callback: Function) {
    this.addCallback('onNewValue', callback);
  }

  onPlayerBalance(callback: Function) {
    this.addCallback('onPlayerBalance', callback);
  }

  onPlayerBalanceResponse(callback: Function) {
    this.addCallback('onPlayerBalanceResponse', callback);
  }

  onBuyResponse(callback: Function) {
    this.addCallback('onBuyResponse', callback);
  }

  onSellResponse(callback: Function) {
    this.addCallback('onSellResponse', callback);
  }

  onPositionInfo(callback: Function) {
    this.addCallback('onPositionInfo', callback);
  }

  onSetNicknameResponse(callback: Function) {
    this.addCallback('onSetNicknameResponse', callback);
  }

  onOnlinePlayersCount(callback: Function) {
    this.addCallback('onOnlinePlayersCount', callback);
    setTimeout(() => callback({ data: { count: 42 } }), 300);
  }

  onBuyInResponse(callback: Function) {
    this.addCallback('onBuyInResponse', callback);
  }

  onUnstabilityDetection(callback: Function) {
    this.addCallback('onUnstabilityDetection', callback);
  }

  onCloseSession(callback: Function) {
    this.addCallback('onCloseSession', callback);
  }

  onBuyInAmountModal(callback: Function) {
    this.addCallback('onBuyInAmountModal', callback);
  }

  // Additional methods for trading functionality
  getPlayerBalance(params?: any) {
    console.log('[Mock] Getting player balance', params);
    return Promise.resolve(1000);
  }

  uiIsReady() {
    console.log('[Mock] UI is ready');
  }

  buy(params?: any) {
    console.log('[Mock] Buy order:', params);
    return Promise.resolve({ success: true });
  }

  sell(params?: any) {
    console.log('[Mock] Sell order:', params);
    return Promise.resolve({ success: true });
  }

  onUpdateAutoClose(callback: Function) {
    this.addCallback('onUpdateAutoClose', callback);
  }

  onUpdateAutoCloseOdds(callback: Function) {
    this.addCallback('onUpdateAutoCloseOdds', callback);
  }

  setAutoClose(enabled: boolean) {
    console.log('[Mock] Setting auto close:', enabled);
  }

  setAutoCloseOdds(odds: number) {
    console.log('[Mock] Setting auto close odds:', odds);
  }

  getPlayerHistory() {
    console.log('[Mock] Getting player history');
  }

  setNickname(nickname: string) {
    console.log('[Mock] Setting nickname:', nickname);
    setTimeout(() => {
      this.trigger('onSetNicknameResponse', { data: { nickname } });
    }, 100);
  }

  buyIn(params: { amount: number }) {
    console.log('[Mock] Buy in:', params);
    setTimeout(() => {
      this.trigger('onBuyInResponse', { 
        data: { 
          success: true, 
          balance: params.amount,
          formattedBalance: `$${params.amount}` 
        } 
      });
    }, 100);
  }

  getAutoClose() {
    console.log('[Mock] Getting auto close status');
    return false;
  }

  updateAutoCloseOdds(odds: number) {
    console.log('[Mock] Updating auto close odds:', odds);
  }

  decAutoCloseOdds() {
    console.log('[Mock] Decreasing auto close odds');
  }

  incAutoCloseOdds() {
    console.log('[Mock] Increasing auto close odds');
  }

  getAutoCloseOdds() {
    console.log('[Mock] Getting auto close odds');
    return 2.0;
  }

  updateAutoClose(enabled: boolean) {
    console.log('[Mock] Updating auto close:', enabled);
  }

  // Mock initialization to bypass loading screen
  private triggerInitialConfig() {
    console.log('[Mock] Triggering initial config to bypass loading screen');
    setTimeout(() => {
      const mockConfig: GameMessageDto<GameConfigDataDto> = {
        data: {
          playerInfo: {
            nickname: 'TestPlayer',
            balance: 1000
          },
          currencyConfig: {
            currencyCode: 'USD',
            symbol: '$',
            decimal: 2,
            decimals: true
          },
          langConfig: {
            lang: 'en',
            rtl: false
          },
          gameConfig: {
            gameId: '3001',
            minStake: 2,
            maxStake: 1000,
            byGameId: {
              '3001': {
                uiConfig: {
                  GRAPH_SPEED: 1,
                  GRAPH_X_INCREMENT: 1,
                  GRAPH_LINE_WIDTH: 2,
                  GRAPH_MIN_MAX_FACTOR: 1.5,
                  GRAPH_CIRCLE_MARKER_SIZE: 8,
                  GAME_BACKGROUND_SPEED: 0.5
                }
              }
            }
          }
        }
      };
      this.trigger('onConfig', mockConfig);
    }, 300);
  }

  // Helper methods
  private addCallback(event: string, callback: Function) {
    if (!this.callbacks[event]) {
      this.callbacks[event] = [];
    }
    this.callbacks[event].push(callback);
  }

  private trigger(event: string, data?: any) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(callback => callback(data));
    }
  }
}