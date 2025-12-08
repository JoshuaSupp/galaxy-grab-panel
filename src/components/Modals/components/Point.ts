import {  getTranslation } from "../../../helpers/helper";

let pointData = {
    closeAmount: 0,
    openAmount: 0,
    status: "",
    positionMode: "",
    currency: "",
    hash: "",
    md5: "",
    position: "",
    odds: "",
    time: "",
    closeTime: "",
    formattedProfit: "",
    formattedOdds: "",
    formattedCloseAmount: "",
};

export const updatePointData = (data: any) => {
    pointData = data;
};

export const pointContent = () => {
    // Determine win or lose based on position mode and amounts
    const isWin = (pointData.positionMode === "SHORT" && pointData.closeAmount < pointData.openAmount) ||
                  (pointData.positionMode === "LONG" && pointData.closeAmount > pointData.openAmount);
    const statusClass = (pointData?.status).toLowerCase() ;
    // Calculate profit based on position mode
    let profit = 0;
    if (pointData.positionMode === "SHORT") {
        profit = pointData.openAmount - pointData.closeAmount;
    } else if (pointData.positionMode === "LONG") {
        profit = pointData.closeAmount - pointData.openAmount;
    }

    return `
    <div class="history-row">
        <div class="history-header" dir="ltr">
            <span>${pointData.positionMode === "SHORT" ? getTranslation("sell") : getTranslation("buy")}</span>
            <span class="close closePoint">&times;</span>
        </div>
        <div class="history-content ${statusClass}">
            <div class="roundDetails-row">
                <div class="bet">
                    <div>${getTranslation("bet")}</div>
                    <div>${pointData.currency} ${pointData.openAmount}</div>
                </div>
                <div class="odds">
                    <div>${pointData.position === "buy" ? 'Cashout' : getTranslation("odds")}</div>
                    <div>${(pointData.formattedOdds)}</div>
                </div>
                <div>
                    <div>${getTranslation("profit")}</div>
                    <div class="crash">${!pointData.closeTime ? '-' : pointData?.formattedProfit}</div>
                </div>
            </div>
            <div id="openCloseTimes">
                <div class="openTime">
                    <div>${getTranslation("open_time")}</div>
                    <span>${pointData.time || '-'}</span>
                </div>
                <div class="closeTime">
                    <div>${getTranslation("close_time")}</div>
                    <span>${pointData.closeTime || '-'}</span>
                </div>
            </div>
            <div class="roundStatus"> ${!pointData.closeTime ? '-' : pointData?.formattedCloseAmount || '-'}</div>
        </div>
    `;
};

export const closePointModal = () => {
    const modal = document.getElementById("myModal") as HTMLElement;
    const span = document.getElementsByClassName("closePoint")[0] as HTMLElement;

    span.onclick = function() {
        modal.style.display = "none";
    };
};
