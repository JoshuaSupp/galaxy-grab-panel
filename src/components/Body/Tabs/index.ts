import { storeClass } from "../../../classes/GamePlay";

export class Tabs {
    activeTab: string;

    constructor() {
        this.activeTab = 'Classic'; 
        this.init(); 
    }

    init() {
        document.body.innerHTML = this.render()
        this.bindEvents();
        storeClass?.onModeChange((mode: string) => {
            const tabElement = document.querySelector(`.tabs .tab[data-name="${mode}"]`);
          
        })


    }

    render() {

        const tabsMarkup = `
         
        `;
        return tabsMarkup;
    }

    bindEvents() {
        const tabs = document.querySelectorAll('.tabs .tab'); 
        // tabs.forEach(tab => {
        //     tab.addEventListener('click', () => this.switchTab(tab)); 
        // });
    }

    // switchTab(selectedTab: Element) {
    //     if (!selectedTab.classList.contains('active')) {
    //         document.querySelectorAll('.tabs .tab').forEach(tab => {
    //             tab.classList.remove('active');
    //         });
    //         selectedTab.classList.add('active');
    //         this.activeTab = selectedTab.getAttribute('data-name');
    //         gamePlayClass.switchMode(this.activeTab)


    //     }
    // }
}
