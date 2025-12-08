import { GamePlay } from "./classes/GamePlay";
import "./styles.css";

// Init classes
export let unit: any;
export let unitHeight: any;
export let appWidth: any;
export let appHeight: any;
export let gamePlayClass: GamePlay;
export let isLoaded = false;
export let balancePrompt: any;
export let languagePrompt: any;
export let countryPrompt: any;
export let pidG: any;
export let currencyG: any;
export let nicknameG: any;
export let gameIdG: any;
export let authTokenG: any;

const threshold = 50;

class Game {
  constructor() {
  }

  async init() {
      
      const queryParams = new URLSearchParams(window.location.search);
      //temp 
      const nickname = nicknameG = queryParams.get('nickname'); 
      const balance = balancePrompt = queryParams.get('balance') || '1000'; 
      const language = languagePrompt = queryParams.get('language') || 'en'; 
      const country = countryPrompt = queryParams.get('country') || 'US'; 
      const pid = pidG = queryParams.get('pid'); 
      const currency = currencyG = queryParams.get('currency') || "USD";
      const gameId = gameIdG = "3";
      const authToken = authTokenG = queryParams.get('authToken') || queryParams.get('token'); 
      
      gamePlayClass = new GamePlay();

      isLoaded = true;
      if (/iPad|Tablet|Tab/i.test(navigator.userAgent)) {
        document.body.classList.add('is-tablet');
    } else {
        document.body.classList.add('is-not-tablet');
    }
  }
}

const game = new Game();
window.onload = () => {
  game.init();
};
