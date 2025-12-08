import { storeClass } from "../../../classes/GamePlay";
import { getTranslation } from "../../../helpers/helper";
import { gameSDKV2 } from "../../../websocket";
import { showLoader } from "./Loading";

export const nickNameContent = () => {


    return `
        <div id="nickname-container">
            <div>
            <div class="nickname-label">
            <span>${getTranslation("enter_name")}</span>
         </div>   
        <div id="nickname-input">
    <form id="nicknameForm">
    <input id="nicknameInput" type="text" placeholder="" maxlength="100" />
    </form>
        </div>
            </div>
               
                <div class="nickname-button">
                    ${getTranslation("submit")}
                </div>
        </div>
    
    `

}


export const nicknameSubmit = () => {
    const nicknameButton = document.getElementById('nicknameForm');
    const nicknameButton2 = document.querySelector('.nickname-button');

    if (nicknameButton) {
        nicknameButton.addEventListener('submit', (e) => {
         e.preventDefault();
            const input = nicknameButton?.querySelector('input');
            if (input) {
                if(input.value.length >= 1) {
                    gameSDKV2.setNickname(input.value);
                    storeClass.setActiveModal("")
                    showLoader()
                    nicknameButton2?.classList.add('disabled');
                }
            }
        })
    }

}

const preventSpacesWhileTyping = () => {
    const inputElement = document.getElementById('nicknameInput') as HTMLInputElement;
    if (inputElement) {
        inputElement.addEventListener('input', () => {
            inputElement.value = inputElement.value.replace(/\s+/g, '');
        });
    }
};

export const handleNickNameModal = () => {
    const nicknameContainer = document.getElementById('nickname-container');
    const nicknameInput = document.getElementById('nickname-input');
    const nicknameButton = document.querySelector('.nickname-button');

    nicknameSubmit()

    if (nicknameButton) {
        nicknameInput?.focus();
        nicknameButton.addEventListener('click', () => {
            const input = nicknameInput?.querySelector('input');
            if (input) {
                if(input.value.length >= 1) {
                    gameSDKV2.setNickname(input.value);
                    nicknameButton?.classList.add('disabled');
                    storeClass.setActiveModal("")
                    showLoader()
                }
            }
        })
    }
    preventSpacesWhileTyping();
}

