/* eslint-disable no-restricted-globals */


let lang;
let isRtl = false;
let currentList = [];
const capitalize = (string) => {
  return string.charAt(0).toUpperCase() + string.slice(1)
}

self.addEventListener('message', function (e) {
  const { action, data } = e.data;
  switch (action) {
    case 'processCurrentRoundBetList':
      const processedData = processData(data?.playersBets, data?.player);
      self.postMessage({ action: 'updateTableBody', data: processedData });

      break;
    case "lang":
      lang = data;
      isRtl = data === 'ur' || data === 'fa' || data === 'ar';
      break;
    case "updateBetList":
      const processedData2 = updateBetList();
      if (processedData2?.length > 0) {
        self.postMessage({ action: 'updateTableBody', data: processedData2 });
      }
      break;
    default:
      break;
  }
});
self.addEventListener('error', (event) => {
});

function getStatusClass(row, player) {
  if (row?.playerId === player.playerId || row?.nickname === player.nickname) return (row.status?.toLowerCase() === 'lost' ? 'player-highlight-lost' : row.status?.toLowerCase() === 'won' ? 'player-highlight-won' : 'player-highlight');
  if (row.status?.toLowerCase() === 'won') return 'trWon';
  if (row.status?.toLowerCase() === 'lost') return 'trLost';
  if (row.status?.toLowerCase() !== 'lost' && row.status?.toLowerCase() !== 'won') return 'trOther';

  return 'trOther';
}

function getOdds(row) {
  return row.status?.toLowerCase() === 'won' ?
    (Number(row.winAmount) / Number(row.betAmount)).toFixed(2) + 'x' : '-';
}

function processData(data, player) {
  const rowsHtml = data.map((row, index) => {
    const statusClass = getStatusClass(row, player);
    const odds = getOdds(row);
    const lastCellDirection = isRtl ? 'rtl' : 'ltr';
    const rowClass = index % 2 === 0 ? 'trEven' : 'trOdd';
    return `



        <tr id="${row.betId}" class="${statusClass} ${rowClass}">
          <td>${row.nickname}</td>
          <td>${odds}</td>
          <td>${capitalize((row.mode))}</td>
          <td dir="${lastCellDirection}" >
<div class=${!isRtl ? 'flip' : ''}>
                                       <div>${row.status?.toLowerCase() === 'won' ? (row?.formattedWinAmount || row.winAmount) : (row?.formattedBetAmount || row.betAmount)}</div>
                                       <span dir="ltr">${(row?.currency || '')}</span>
            </div></td>
        </tr>

 </div>
      `;
  }).join('');

  currentList = rowsHtml;
  return rowsHtml;
}



const updateBetList = () => {
  return currentList;
}