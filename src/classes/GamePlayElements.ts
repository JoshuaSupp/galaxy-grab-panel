export class GamePlayElements {
  constructor() {}

  initGamePlayDom() {
    const gameBody = document.querySelector("#gameplay");
    if (gameBody) {
      gameBody.innerHTML = `
      <style>
      
      </style>
   
        <div class="gameDom"></div>
      
     `;
    }
  }
  innitHistoryItems() {}

  updateGameHistory() {}

  maxGameHistorySlice() {}
}
