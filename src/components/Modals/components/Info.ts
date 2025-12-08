import { closeModal } from "..";
import { storeClass } from "../../../classes/GamePlay";

export let infoData: any;


export const fetchInfo = async () => {
    const config = storeClass?.getConfig();
    try {
        const response = await fetch(`https://cmsimoon.imoon.com/api/information-modals?filters[gameId][$eq]=3001&filters[version][$eq]=1&populate=pages&locale=${config?.language}`);
        const data = await response.json();
        infoData = data.data[0]?.attributes
        ; 
    } catch (error) {
        console.error('Failed to fetch data:', error);
    }4
};

const returnIcon = () => {
    return `
    <svg width="20" height="16" viewBox="0 0 20 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14.6875 7.28125C15.0938 7.65625 15.0938 8.3125 14.6875 8.6875L8.6875 14.6875C8.3125 15.0938 7.65625 15.0938 7.28125 14.6875C6.875 14.3125 6.875 13.6562 7.28125 13.2812L12.5625 8L7.28125 2.6875C6.875 2.3125 6.875 1.65625 7.28125 1.28125C7.65625 0.875 8.3125 0.875 8.6875 1.28125L14.6875 7.28125Z" fill="#EDEDF1"/>
    </svg>

    `
}

const backIcon = () => {
    return `
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M1.60156 9.14062C1.09375 9.60938 1.09375 10.4297 1.60156 10.8984L7.85156 17.1484C8.32031 17.6562 9.14062 17.6562 9.60938 17.1484C10.1172 16.6797 10.1172 15.8594 9.60938 15.3906L5.50781 11.25H17.5C18.1641 11.25 18.75 10.7031 18.75 10C18.75 9.33594 18.1641 8.75 17.5 8.75H5.50781L9.60938 4.64844C10.1172 4.17969 10.1172 3.35938 9.60938 2.89062C9.14062 2.38281 8.32031 2.38281 7.85156 2.89062L1.60156 9.14062Z" fill="#A39EB4"/>
    </svg>
    `
}
const replacePlaceholders = (content: string): string => {
    const config = {
        maxBetAmount: storeClass?.getConfig()?.maxStake,
        minBetAmount: storeClass?.getConfig()?.minStake,
        currency: storeClass?.getConfig()?.currency?.currencyCode,
        info_crash_double: "<div class='insufficient-funds-button'><button>test</button></div>"
    } as any;
    return content.replace(/\{\{(\w+)\}\}/g, (match, key) => config[key] || match);
}

const renderTabs = () => {
    let instructuions = `
    <div class="info-instructions">
        ${infoData.content}
    </div> `
    let tabsHtml = `
    ${instructuions}
    <div class="info-tabs">`;
    infoData?.pages?.forEach((page: { title: any; }, index: any) => {
        tabsHtml += `
            <div class="info-tab" id="tab-${index}">
                <span>${page.title}</span>
                <div class="return-arrow">${returnIcon()}</div>
            </div>
        `;
    });
    tabsHtml += ` 
    
    </div>`;

    // infoData?.pages?.forEach((page: { content: any; }, index: any) => {
    //     document.getElementById(`tab-${index}`).addEventListener('click', () => renderContentPage(page.content, index));
    // });
    return tabsHtml;
};


const renderContentPage = (title: string, content: any, index: any) => {
    const container = document.getElementById('infoBody');
    const infoHeader = document.getElementById("infoHeader") as HTMLElement;
    const infoCloseBtn1 = document.getElementById("infoCloseBtn11")
    if(infoHeader) infoHeader.style.display = "none"
    content = replacePlaceholders(content);
    container.innerHTML = `
        <div class="return-row">
        <div id="infoHeaderTitle">
            <div id="returnInfoBtn" class='return-icon'>
                ${backIcon()}
            </div>
            <div class="return-title">
                ${title}
            </div>
        </div>
                <div id="infoCloseBtn11"  class="closeModal" >
                    <img src="./assets/icons/closeIcon.svg" />
                </div>
        </div>
        <div class="page-content">${content}</div>
    `;

    document?.getElementById("returnInfoBtn")?.addEventListener("click", () => {
        container.innerHTML = renderTabs()
        addEventListeners()
        if(infoHeader) infoHeader.style.display = "flex"
    })
    infoCloseBtn1?.addEventListener("click", () => {
        closeModal()
    })
    const closeModalButtons = document.querySelectorAll(".closeModal");
    closeModalButtons.forEach(button => {
        button.addEventListener("click", () => {
            closeModal();
        });
    });
};




export const InfoContent = ()  => {
    return `     
    <div id="infoModal">
    <div id="infoHeader" class='infoHeader' style='display:flex;'>
        <div id="infoHeaderTitle" >
                <div class='info-icon'>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"
                    style="visibility: visible;">
                    <path
                        d="M8 16C12.4062 16 16 12.4375 16 8C16 3.59375 12.4062 0 8 0C3.5625 0 0 3.59375 0 8C0 12.4375 3.5625 16 8 16ZM6.75 10.5H7.5V8.5H6.75C6.3125 8.5 6 8.1875 6 7.75C6 7.34375 6.3125 7 6.75 7H8.25C8.65625 7 9 7.34375 9 7.75V10.5H9.25C9.65625 10.5 10 10.8438 10 11.25C10 11.6875 9.65625 12 9.25 12H6.75C6.3125 12 6 11.6875 6 11.25C6 10.8438 6.3125 10.5 6.75 10.5ZM8 6C7.4375 6 7 5.5625 7 5C7 4.46875 7.4375 4 8 4C8.53125 4 9 4.46875 9 5C9 5.5625 8.53125 6 8 6Z"
                        fill="#7F779E"></path>
                </svg>  
               </div>
                 <div class='info-title'>
                        ${infoData?.title}           
                </div>

        </div>
        <div id="infoCloseBtn" class="closeModal" >
        <img src="./assets/icons/closeIcon.svg" />
    </div>
        
         
    </div>
        <div   id="infoBody" class="info-body">
        
            ${renderTabs()}
            </div>
        </div>  
</div>`
};

export const addEventListeners = () => {
    infoData?.pages?.forEach((page: { content: any; title: string }, index: any) => {
        document.getElementById(`tab-${index}`).addEventListener('click', () => renderContentPage(page.title, page.content, index));
    });

    // Adding a single event listener for all closeModal elements within the modal
    const closeModalButtons = document.querySelectorAll(".closeModal");
    closeModalButtons.forEach(button => {
        button.addEventListener("click", () => {
            closeModal();
        });
    });
}


export const renderContent = () => {

}