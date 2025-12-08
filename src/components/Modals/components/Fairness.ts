import { storeClass } from "../../../classes/GamePlay";


const updateLastRoundsHistory = (rounds: any[]) => {
    const lastRoundHistoryDom = document.getElementById('history-selector');
    if(lastRoundHistoryDom && rounds) {
        lastRoundHistoryDom.innerHTML = '';
        rounds?.forEach((round) => {
            const color = round.point >= 1.8 ? 'green' : 'odd_normal';
            const formattedNumber = `${round.point.toFixed(2)}x`;
            const div = document.createElement('div');
            div.classList?.add('oddsItem-header', String(color));
            div.dataset.hash = round.hash;
            div.dataset.md5 = round.md5;
            div.dataset.point = round.point;
            div.dataset.roundIndex = round.roundIndex;
            div.dataset.time = round.time;
            div.textContent = formattedNumber;
            lastRoundHistoryDom.appendChild(div);
        });
    }

}

export const fairnessContent = () => {
    let lastRoundsHistoryShort: any
    storeClass.onLastRoundHistory((rounds) => {
        const isMobile = window.innerWidth < 768;
        lastRoundsHistoryShort = rounds.slice(0, isMobile ? 3 : 5);
       updateLastRoundsHistory(lastRoundsHistoryShort);
    })


    return `
        <div id="fairness-container">
        <div id="history-selector">

        
        </div>

                <div id="fairness-input">
                        <input id="hashInput" type="text" placeholder="Enter Hash" />
                </div>
                <div class="md-hash-container">
                <div id="md5-box">
                         MD5
                 </div>

                    <div id="hash-box">
                            Multiplier    
                    </div>

                </div>
          

                <Button id="calc-button" >
                    Calculate 
                </Button>
        </div>
    
    `

}


export const fairnessEventListeners = () => {
    const historyBtn = document.getElementById('calc-button');
    const hashInput = document.getElementById('hashInput') as HTMLInputElement;
    historyBtn?.addEventListener('click', () => {
        if(hashInput && hashInput.value) {
            historyBtn?.classList.remove('disabled');
        }
    })
   
}