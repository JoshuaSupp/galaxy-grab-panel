import { Store } from "../store/store";
import { Websocket } from "../websocket";

export let gameStatus = "init";
export let gamePlayStatus = "init";
export let storeClass: Store;

export class GamePlay {
  store: Store;
  ws: Websocket;
  constructor() {
    this.initialize();
  }

  start() {}

  wait() {}

  newRound() {}

  countDown() {}

  totalBets(totalBets: number) {}

  totalPlayers() {}

  betsAreClosed() {}

  gamePlayGuard() {}
  initialize() {
    const initState = {
      activeModal: "",
      game: {
        activeMode: "classic",
        gameStatus: "init",
        autoCashout: true,
        startTime: 0,
      },
      config: {
        opId: 0,
        currency: {
          name: "USD",
          decimals: true,
          decimal: 2,
          symbol: "USD",
          currencyCode: "USD",
        },
        minBetAmount: 1,
        maxBetAmount: 0,
        insurance: false,
        autoChasout: true,
      },
      player: {
        balance: 1,
        nickname: "",
        playerId: 0,
        totalBets: 0,
      },
      sharedBetAmount: 1,
      sharedBetAmount2: 1,
      buttonState: {
        state: "place_bet",
        cashoutAmount: 0,
        currentMultiplier: 1,
        currentBetResult: null as any,
      },
      buttonState2: {
        state: "place_bet",
        cashoutAmount: 0,
        currentMultiplier: 1,
        currentBetResult: null as any,
      },
      timing: {
        betCloseDurationBeforeStartInMilliSeconds: 0,
        countdownDurationInMilliSeconds: 0,
      },
      roundsHistory: [{}],
      localBets: [
        {
          mode: "classic",
          betAmount: 10,
          odds: 2,
          oddsRange: 0,
          playing: false,
        },
        {
          mode: "overUnder",
          betAmount: 20,
          odds: 2,
          oddsRange: 0,
          playing: false,
        },
        {
          mode: "range",
          betAmount: 30,
          odds: 2,
          oddsRange: 3,
          playing: false,
        },
      ],
      buyInConfig: {
        success: false,
        min: 0,
        max: 0,
      },
      modeState: {
        currentMode: 'bet',
        isRestricted: false,
        isStopButtonActive: false,
        isPlaceBetDisabled: false
      },
      bets: [
        {
          mode: "classic",
          betAmount: 20,
          odd: 0,
          oddsRange: 0,
          index: 0,
          playing: false,
        },
        {
          mode: "classic",
          betAmount: 20,
          odd: 0,
          oddsRange: 0,
          index: 1,
          playing: false,
        },
        {
          mode: "over",
          betAmount: 50,
          odd: 0,
          oddsRange: 0,
          index: 0,
          playing: false,
        },
        {
          mode: "under",
          betAmount: 50,
          odd: 0,
          oddsRange: 0,
          index: 0,
          playing: false,
        },
        {
          mode: "range",
          betAmount: 20,
          odd: 0,
          oddsRange: 0,
          index: 0,
          playing: false,
        },
      ],
    };
    this.store = storeClass = new Store(initState);
    storeClass.setSharedBetAmount(storeClass.getConfig().minBetAmount);
    this.ws = new Websocket();
    this.ws.init();
  }
  
  
  switchMode(mode: any) {
    const currentState = this.store.getState();
    this.store.setState({
      ...currentState,
      game: {
        ...currentState.game,
        activeMode: mode,
      },
    });
  }
}
