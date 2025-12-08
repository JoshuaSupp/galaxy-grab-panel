

export class Store {
  state: any;
  listeners: any;

  constructor(initialState: any) {
    this.state = initialState;
    this.listeners = {
      game: {
        activeMode: [],
        gameStatus: [],
        autoCashout: [],
        betState: [],
      },
      config: [],
      player: [],
      roundsHistory: [],
      bets: [],
      localBets: [],
      activeModal: [],
      buttonStatus: [],
      buyInConfig: [],
      sharedBetAmount: [],
      sharedBetAmount2: [],
      buttonState: [], 
      buttonState2: [], 
      modeState: [],
    };
  }

  getState() {
    return this.state;
  }

  setState(newState: any) {
    const prevState = { ...this.state };
    this.state = { ...this.state, ...newState };

    if (prevState.game.activeMode !== this.state.game.activeMode) {
      this.listeners.game.activeMode.forEach((callback: (arg0: any) => any) =>
        callback(this.state.game.activeMode)
      );
    }
  }

  getGame() {
    return this.state.game;
  }

  setGameState(newGameState: any) {
    const prevState = { ...this.state.game };
    this.state.game = { ...this.state.game, ...newGameState };

    if (prevState.activeMode !== this.state.game.activeMode) {
      const activeMode = this.state.game.activeMode;
      const amount =
        typeof this.state.sharedBetAmount === "number"
          ? this.state.sharedBetAmount
          : this.state.config.minBetAmount;

      const bets = this.state.localBets || [];
      const idx = bets.findIndex((b: any) => b.mode === activeMode);
      if (idx !== -1) {
        const updated = [...bets];
        updated[idx] = { ...updated[idx], betAmount: amount };
        this.state.localBets = updated;
        this.listeners.localBets.forEach((callback: (arg0: any) => any) =>
          callback(this.state.localBets)
        );
      }
      this.listeners.game.activeMode.forEach((callback: (arg0: any) => any) =>
        callback(this.state.game.activeMode)
      );
    }
    if (prevState.gameStatus !== this.state.game.gameStatus) {
      this.listeners.game.gameStatus.forEach((callback: (arg0: any) => any) =>
        callback(this.state.game.gameStatus)
      );
    }
    if (prevState.autoCashout !== this.state.game.autoCashout) {
      this.listeners.game.autoCashout.forEach((callback: (arg0: any) => any) =>
        callback(this.state.game.autoCashout)
      );
    }
    // if(prevState.)
    //TODO: For others states
  }

  getBetState() {
    return this.state.betState;
  }

  setBetState(state: any) {
    this.state.betState = state;
    this.listeners.game.betState.forEach((callback: (arg0: any) => any) =>
      callback(this.state.betState)
    );
  }

  getConfig() {
    return this.state.config;
  }

  getBuyInConfig() {
    return this.state.buyInConfig;
  }

  setBuyInConfig(config: any) {
    this.state.buyInConfig = { ...this.state.buyInConfig, ...config };
    this.listeners.buyInConfig.forEach((callback: (arg0: any) => any) =>
      callback(this.state.buyInConfig)
    );
  }

  setConfig(newConfig: any) {
    this.state.config = { ...this.state.config, ...newConfig };
    this.listeners.config.forEach((callback: (arg0: any) => any) =>
      callback(this.state.config)
    );
  }

  getPlayer() {
    return this.state.player;
  }

  setPlayerState(newPlayerState: any) {
    const prevState = { ...this.state.player };
    this.state.player = { ...this.state.player, ...newPlayerState };

    // Call all player listeners
    this.listeners.player.forEach((callback: (arg0: any) => any) =>
      callback(this.state.player)
    );

    // console.log("prevState", prevState);

    // Call balance-specific listeners only if balance changed
    if (prevState.balance !== this.state.player.balance) {
      this.listeners.playerBalance?.forEach((callback: (arg0: any) => any) =>
        callback(this.state.player.balance)
      );
    }
  }

  setPlayerUsername(username: string, avatar: string): void;
  setPlayerUsername(payload: { userAlias: string; avatar: string }): void;
  setPlayerUsername(
    arg1: string | { userAlias: string; avatar: string },
    arg2?: string
  ) {
    let username: string;
    let avatar: string;
    if (typeof arg1 === "object") {
      username = arg1.userAlias;
      avatar = arg1.avatar;
    } else {
      username = arg1;
      avatar = arg2 as string;
    }
    this.state.player.username = username;
    this.state.player.avatar = avatar;
    this.listeners.player.forEach((callback: (arg0: any) => any) =>
      callback(this.state.player)
    );
  }

  // Subscribe to player changes (username, avatar, etc.)
  onPlayerChange(callback: (player: any) => void) {
    this.listeners.player.push(callback);
  }

  onPlayerBalanceChange(callback: (balance: any) => void) {
    if (!this.listeners.playerBalance) this.listeners.playerBalance = [];
    this.listeners.playerBalance.push(callback);
  }

  getLastRoundHistory() {
    return this.state.roundsHistory;
  }

  setLastRoundHistory(lastRoundHistory: any) {
    const prevState = [...this.state.roundsHistory];
    this.state.roundsHistory = lastRoundHistory;
    this.listeners.roundsHistory.forEach((callback: (arg0: any) => any) =>
      callback(this.state.roundsHistory)
    );
  }

  setActiveModal(modal: string) {
    this.state.activeModal = modal;
    this.listeners.activeModal.forEach((callback: (arg0: any) => any) =>
      callback(this.state.activeModal)
    );
  }

  getBets() {
    return this.state.bets;
  }
  getLocalBets() {
    return this.state.localBets;
  }

  getActiveModal() {
    return this.state.activeModal;
  }

  setBets(bets: any) {
    const prevState = [...this.state.bets];
    this.state.bets = bets;
    this.listeners.bets.forEach((callback: (arg0: any) => any) =>
      callback(this.state.bets)
    );
  }

  setLocalBets(bets: any) {
    const prevState = [...this.state.localBets];
    this.state.localBets = bets;
    this.listeners.localBets.forEach((callback: (arg0: any) => any) =>
      callback(this.state.localBets)
    );
  }
  
  getSharedBetAmount() {
    return this.state.sharedBetAmount;
  }

  getSharedBetAmount2() {
    return this.state.sharedBetAmount2;
  }

  setSharedBetAmount(amount: number | string) {
    const num = Number(amount);
    this.state.sharedBetAmount = num;
    const activeMode = this.state.game?.activeMode;
    const bets = this.state.localBets || [];
    const idx = bets.findIndex((b: any) => b.mode === activeMode);
    if (idx !== -1) {
      const updated = [...bets];
      updated[idx] = { ...updated[idx], betAmount: num };
      this.state.localBets = updated;
      this.listeners.localBets.forEach((callback: (arg0: any) => any) =>
        callback(this.state.localBets)
      );
    }
    this.listeners.sharedBetAmount.forEach((callback: (arg0: any) => any) =>
      callback(this.state.sharedBetAmount)
    );
  }

  setSharedBetAmount2(amount: number | string) {
    const num = Number(amount);
    this.state.sharedBetAmount2 = num;
    this.listeners.sharedBetAmount2.forEach((callback: (arg0: any) => any) =>
      callback(this.state.sharedBetAmount2)
    );
  }

  onSharedBetAmount(callback: (amount: number) => void) {
    this.listeners.sharedBetAmount.push(callback);
  }

  onSharedBetAmount2(callback: (amount: number) => void) {
    this.listeners.sharedBetAmount2.push(callback);
  }

  setButtonStatus(status: string) {
    this.state.buttonStatus = status;
    this.listeners.buttonStatus.forEach((callback: (arg0: any) => any) =>
      callback(this.state.buttonStatus)
    );
  }
  // Listeners
  onModeChange(callback: (newMode: any) => void) {
    this.listeners.game.activeMode.push(callback);
  }
  onGameStatus(callback: (newMode: any) => void) {
    this.listeners.game.gameStatus.push(callback);
  }
  onAutoCashout(callback: (isActive: any) => void) {
    this.listeners.game.autoCashout.push(callback);
  }
  onLastRoundHistory(callback: (newState: any) => void) {
    this.listeners.roundsHistory.push(callback);
  }

  onBets(callback: (bets: any) => void) {
    this.listeners.bets.push(callback);
  }
  onLocalBets(callback: (bets: any) => void) {
    this.listeners.localBets.push(callback);
  }
  onPlayerBalance(callback: (balance: any) => void) {
    this.listeners.player.push(callback);
  }

  onConfigChange(callback: (newConfig: any) => void) {
    this.listeners.config.push(callback);
  }
  onActiveModalChange(callback: (newModal: any) => void) {
    this.listeners.activeModal.push(callback);
  }

  onButtonStatusChange(callback: (status: any) => void) {
    this.listeners.buttonStatus.push(callback);
  }
  onBetStatusChange(callback: (status: any) => void) {
    this.listeners.game.betState.push(callback);
  }

  setButtonState(buttonState: any) {
    const prevState = { ...this.state.buttonState };
    //console.log("prevState11", prevState)
    this.state.buttonState = { prevState, buttonState };
    //console.log("prevState12", this.state.buttonState)
    if (!this.listeners.buttonState) {
      console.warn('[Store] buttonState listeners array not initialized!');
      this.listeners.buttonState = [];
    }
    this.listeners.buttonState.forEach((callback: (arg0: any) => any, index: number) => {
      //console.log(`[Store] Calling listener ${index + 1}/${this.listeners.buttonState.length}`);
      try {
        callback(this.state.buttonState);
      } catch (error) {
        console.error(`[Store] Error calling listener ${index + 1}:`, error);
      }
    });
  }
  
  setButtonState2(buttonState: any) {
    const prevState = { ...this.state.buttonState2 };
    //console.log("prevState2", prevState)
    this.state.buttonState2 = { prevState, buttonState };
    //console.log("nowState2", this.state.buttonState2)
    if (!this.listeners.buttonState2) {
      console.warn('[Store] buttonState2 listeners array not initialized!');
      this.listeners.buttonState2 = [];
    }
    this.listeners.buttonState2.forEach((callback: (arg0: any) => any, index: number) => {
      try {
        callback(this.state.buttonState2);
      } catch (error) {
        console.error(`[Store] Error calling buttonState2 listener ${index + 1}:`, error);
      }
    });
  }
  
  getButtonState() {
    return this.state.buttonState;
  }
  
  getButtonState2() {
    return this.state.buttonState2;
  }
  
  onButtonStateChange(callback: (buttonState: any) => void) {
    if (!this.listeners.buttonState) {
      this.listeners.buttonState = [];
    }
    this.listeners.buttonState.push(callback);    
    if (this.state.buttonState) {
      try {
        callback(this.state.buttonState);
      } catch (error) {
        console.error('[Store] Error calling new listener with current state:', error);
      }
    }
  }
  
  onButtonStateChange2(callback: (buttonState: any) => void) {
    if (!this.listeners.buttonState2) {
      this.listeners.buttonState2 = [];
    }
    this.listeners.buttonState2.push(callback);    
    if (this.state.buttonState2) {
      try {
        callback(this.state.buttonState2);
      } catch (error) {
        console.error('[Store] Error calling new buttonState2 listener with current state:', error);
      }
    }
  }
  
  setModeState(modeState: any) {
  this.state.modeState = { ...this.state.modeState, ...modeState };
  this.listeners.modeState?.forEach((callback: (arg0: any) => any) =>
    callback(this.state.modeState)
  );
}

getModeState() {
  return this.state.modeState;
}

onModeStateChange(callback: (modeState: any) => void) {
  if (!this.listeners.modeState) this.listeners.modeState = [];
  this.listeners.modeState.push(callback);
}
}
