import { storeClass } from "../../../classes/GamePlay";
import { getTranslation } from "../../../helpers/helper";


let historyData: any = [];

export const UpdateHistory = (data: any) => {
    historyData = data;  
}

const SadFace = () => {
    return `
        <svg
            width="96"
            height="96"
            viewBox="0 0 96 96"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M48 96C74.4375 96 96 74.625 96 48C96 21.5625 74.4375 0 48 0C21.375 0 0 21.5625 0 48C0 74.625 21.375 96 48 96ZM29.8125 72.9375C29.25 74.625 27.5625 75.375 26.0625 75C24.375 74.4375 23.625 72.75 24 71.25C27.1875 61.3125 36.75 54 48 54C59.0625 54 68.625 61.3125 71.8125 71.25C72.1875 72.75 71.4375 74.4375 69.75 75C68.25 75.375 66.5625 74.625 66 72.9375C63.75 65.625 56.625 60 48 60C39.1875 60 32.0625 65.625 29.8125 72.9375ZM39 39C39 42.375 36.375 45 33 45C29.625 45 27 42.375 27 39C27 35.8125 29.625 33 33 33C36.375 33 39 35.8125 39 39ZM63 45C59.625 45 57 42.375 57 39C57 35.8125 59.625 33 63 33C66.375 33 69 35.8125 69 39C69 42.375 66.375 45 63 45Z"
                fill="#B7ACCB"
            />
        </svg>
    `
}

const historyContent = () => {      
    if(historyData.length === 0) 
    return (
        `<div class="empty_history">
                    <div class="empty_icon">
                        ${SadFace()}
                    </div>
                    <span>${getTranslation('sorry_there_no_bets_history')}</span>
        </div>`
)
 
    let contentHtml = `
        <div class="history-container">`;

    historyData.forEach((item: any) => {
        const date = new Date(item.placedAt); 
        const statusClass = item.closeAmount >= item.openAmount ? 'won' : item.closedAt ?   'lose' : 'open'; 
        // const winningValue = !item.closedAt ? '-' : (item.closeAmount - item.openAmount).toFixed(countDecimals(item.closeAmount))
        contentHtml += `
        <div class="history-row">
                <div class="history-header" dir="ltr">
                <span>${(item?.positionMode) === "SHORT" ? getTranslation("sell") : getTranslation("buy")}</span>
                <span>${(item?.formattedOrderedAt)}</span>
            </div>
            <div class="history-content ${statusClass}">
                <div class="roundDetails-row">
                    <div class="bet">
                        <div>${getTranslation("bet")}</div>
                        <div> ${item.formattedOpenAmount}</div>
                        </div>
                    <div class="odds">
                        <div>${item?.position === "buy" ? 'Cashout' : getTranslation("odds")} </div>
                        <div>${item?.formattedOdds}</div>
                    </div>
                    <div >
                        <div >${getTranslation("profit")}</div>
                        <div class="crash">${item?.formattedProfit} </div>
                    </div>
                </div>
                <div id="openCloseTimes">
                        <div class="openTime">
                        <div >${getTranslation("open_time")}</div>
                        <span>${item?.formattedOpenedAt || '-'}</span>
                        </div>
                        <div class="closeTime">  <div >${getTranslation("close_time")}</div><span>${item?.formattedClosedAt || '-'}</span></div>
                </div>
                <div class="roundStatus">${item?.formattedCloseAmount}</div>
            </div>`;

        contentHtml += `
          
            </div>
            `;
    });

    contentHtml += `</div></div>`; 
    return contentHtml;
};


function generateOddsGridHtml(data: any[]) {
    if(data.length === 0) 
    return (
        `<div class="empty_history">
                    <div class="empty_icon">
                        ${SadFace()}
                    </div>
                    <span>${getTranslation('sorry_there_no_bets_history')}</span>
        </div>`
)
   
    const styles = `
        <style>
     
        </style>
    `;

    let html = '<div class="oddsGridContainer">';

    data.slice(0, 50).forEach(item => {
        if(!item.closeAmount === undefined || !item.closedAt) return

        html += `<div class="oddsItem ${item.closeAmount >= item.openAmount ? 'green' : 'odds_normal'}">${Number(item?.odds).toFixed(2)}x</div>`;
    });

    html += '</div>';

    return styles + html;
}







export const roundsHistory = () => {
    return `
        <div id="roundsHistories">
            <div class='headerWrapper' style='display:flex;'>
                <div id="header-history">
                    <div id="resultsTab" class='tab '>
                        <img id="trendImg" src="./assets/icons/trend.svg" />
                        <span>${getTranslation("result")}</span>
                    </div>
                    <div id="historyTab" class='tab active'> 
                    <svg id="historyActive" width="17" height="21" viewBox="0 0 17 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M3.09375 4.86182C4.53125 3.42432 6.53125 2.51807 8.75 2.51807C13.1562 2.51807 16.75 6.11182 16.75 10.5181C16.75 14.9556 13.1562 18.5181 8.75 18.5181C7.03125 18.5181 5.46875 17.9868 4.15625 17.1118C3.71875 16.7681 3.59375 16.1431 3.90625 15.7056C4.21875 15.2368 4.84375 15.1431 5.3125 15.4556C6.28125 16.1431 7.46875 16.5181 8.75 16.5181C12.0625 16.5181 14.75 13.8306 14.75 10.5181C14.75 7.20557 12.0625 4.51807 8.75 4.51807C7.09375 4.51807 5.59375 5.20557 4.5 6.29932L5.46875 7.23682C5.9375 7.73682 5.59375 8.51807 4.9375 8.51807H1.5C1.0625 8.51807 0.75 8.20557 0.75 7.76807V4.33057C0.75 3.67432 1.53125 3.33057 2.03125 3.79932L3.09375 4.86182ZM8.75 6.51807H8.71875C9.15625 6.51807 9.46875 6.86182 9.46875 7.26807V10.2368L11.5 12.2681C11.8125 12.5493 11.8125 13.0181 11.5 13.2993C11.2188 13.6118 10.75 13.6118 10.4688 13.2993L8.21875 11.0493C8.0625 10.9243 8 10.7368 8 10.5181V7.26807C8 6.86182 8.3125 6.51807 8.75 6.51807Z"
                        fill="#fff" />
                </svg>
                        <span>${getTranslation("history")}</span>
                    </div>
                </div>
            </div>
            <div id="resultsContent" class="content" style="display: none;">
                ${generateOddsGridHtml(storeClass.getLastRoundHistory())}
            </div>
            <div id="historyContent" class="content" >${historyContent()}</div>
        </div>
    `;
}


export const updateLastRoundHistory = (historyData: any[]) => {
    const historyContent = document.getElementById('resultsContent');
    if(historyContent) {
        historyContent.innerHTML = generateOddsGridHtml(historyData);
    }


}

export const initializeTabs = () => {
    const resultsTab = document.getElementById('resultsTab');
    const historyTab = document.getElementById('historyTab');
    const resultsContent = document.getElementById('resultsContent');
    const historyContent = document.getElementById('historyContent');
    const trendImg = document.getElementById('trendImg') as HTMLImageElement;
    const historyActive = document.getElementById('historyActive') as HTMLImageElement;
    resultsTab?.addEventListener('click', () => {
        historyTab?.classList.remove('active');
        resultsTab?.classList.add('active');
        // @ts-ignore
        historyContent.style.display = 'none';
        // @ts-ignore
        trendImg.src = './assets/icons/trend-active.svg';
        historyActive.src = './assets/icons/history-clock.svg';

        resultsContent.style.display = 'block';
    });

    historyTab?.addEventListener('click', () => {
      
        resultsTab?.classList.remove('active');
        historyTab?.classList.add('active');
        // @ts-ignore
        historyActive.src = './assets/icons/history-clock-active.svg';
        trendImg.src = './assets/icons/trend.svg';
        resultsContent.style.display = 'none';
        // @ts-ignore
        historyContent.style.display = 'block';
    });
}


