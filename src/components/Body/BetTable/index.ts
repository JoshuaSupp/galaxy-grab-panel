import { getTranslation, switchFooterTab } from "../../../helpers/helper";
import { chatContent, updateChatMessages } from "../Chat";





export class BetTable {
    constructor() {

    }

    render() {
        const list = `
        <div class="bet-list nonSelect">
            
            
        
            <div id="playersContent" class="content active">
            <table cellspacing="0" cellpadding="0">
            <thead>
                <tr>
                    <th width="28%">${getTranslation('name')}</th>
                    <th  width="20%">${getTranslation('odds')}</th>
                    <th  width="20%">${getTranslation('mode')}</th>
                    <th  width="35%">
                    ${(getTranslation('p/l'))?.toUpperCase()}  
                    </th>
                </tr>
            </thead>
             </table>
             <div class="content-wrapper">
            <table>
                <tbody id="active-players">
                </tbody>
            </table>
    </div>
            </div>
            <div id="chatContent" class="" style="display: none;">
              ${chatContent()}
            </div>

           
        </div>
   
        `;
        return list;
    }
    adjustTableBodyHeight() {
        const betList = document.querySelector('.bet-list') as HTMLElement;
        if (!betList) return;
    
        const maxHeight = betList.offsetHeight * 0.7;
    
        const tbody = document.querySelector('.content-wrapper') as HTMLElement;
        if (tbody) {
            tbody.style.maxHeight = `${maxHeight}px`;
            tbody.style.minHeight = `${maxHeight}px`;

            tbody.style.overflowY = 'scroll';
        }
    }
    initTabSwitching() {
        const playersTab = document.getElementById('playersTab');
        const chatTab = document.getElementById('chatTab');


        playersTab.addEventListener('click', () => {
            switchFooterTab('players');
        }); 

        chatTab.addEventListener('click', () => {
            switchFooterTab('chat');
            const chatMessages = document.getElementById('chatMessages');
            chatMessages?.scrollTo(0, chatMessages.scrollHeight);

        });
    }
    chatAction() {
        updateChatMessages();
    }
}
