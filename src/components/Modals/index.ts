import { isMobile } from "pixi.js";
import { isRtl as gameRtl } from "../../helpers/helper";

let dismissibleState = true;
export function createModal() {
    const modalHTML = `
        <div id="myModal" class="modal-backdrop ${gameRtl ? 'rtl-font' : 'ltr-font'}"  dir=${gameRtl ? "rtl" : "ltr"}>
          
            <div class="modal-content" id="modalContent" style="height: fit-content;">
                 <div id="modal-header" class="modal-header">
                    <div id="header-title">
                        
                    </div>
                    <span class="close" id="closeSelector">&times;</span>
                </div>
                <div id="modal-body">
                       
                </div>
            </div>
        </div>
    `;

    document.getElementById('modal-root').innerHTML = modalHTML;
    const modal = document.getElementById("myModal") as HTMLElement;
    const span = document.getElementsByClassName("close")[0] as HTMLElement;

    span.onclick = function() {
        if(dismissibleState) {
            modal.style.display = "none";
        }
    }
    window.onclick = function(event) {
        if (event.target === modal) {
            if(dismissibleState) {
                modal.style.display = "none";
            }
        }
    }
}

export function showModal(content: string, dismissible: boolean = true, header: boolean = true, height?: number, width?: number, mobileFullHeight?: boolean, headerTitle?: string) {
    const headerTitleDom = document.getElementById("header-title")
    const closeSelector = document.getElementById("closeSelector") as HTMLElement;
    if(dismissible) {
        dismissibleState = true;
        if(closeSelector) closeSelector.style.display = "block";

    }else{
        dismissibleState = false;
        if(headerTitle) {
            if(closeSelector) closeSelector.style.display = "none";
        }else{
            if(closeSelector) closeSelector.style.display = "block";

        }

    }
    document.getElementById('modal-body').innerHTML = content;
    document.getElementById('myModal').style.display = "block";
    // document.getElementById('myMoebsodal').style.display = "block";
    

    if(!header ) {
        const modalHeader = document.getElementById("modal-header") as HTMLElement
        modalHeader.style.display = "none";
    }else{
        const modalHeader = document.getElementById("modal-header") as HTMLElement
        modalHeader.style.display = "block";
    
    }

    if(height) {
            const modalContent = document.getElementById('modalContent') as HTMLElement;
            if(modalContent)  modalContent.style.height = `${height}px`;
            if(isMobile && mobileFullHeight) {
                if(modalContent)  modalContent.style.maxHeight = ``;

                    return
            } else{
                if(modalContent)  modalContent.style.maxHeight = `${height}px`;
            }

    }else{
        const modalContent = document.getElementById('modalContent') as HTMLElement;
        if(modalContent) { modalContent.style.height = `fit-content`;
        modalContent.style.maxHeight = ``;
        }

    }
    if(width) {
       const modalContent = document.getElementById('modalContent') as HTMLElement;
        if(modalContent)  modalContent.style.maxWidth = `${width}px`;
    }else{ 
        const modalContent = document.getElementById('modalContent') as HTMLElement;
        if(modalContent)  modalContent.style.maxWidth = `100%`;
    
    }
    if(headerTitle?.length) {
        if(headerTitleDom)
            headerTitleDom.innerText = headerTitle
    }else{
        if(headerTitleDom)
            headerTitleDom.innerText = ""
    }
}

export function closeModal() {
    document.getElementById('myModal').style.display = "none";
}






