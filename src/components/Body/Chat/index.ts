
let messages: any[] = [];

const updateMessages = (message: any) => {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.classList.add(message?.data?.owner ? 'message-owner' : 'message');
    messageDiv.innerHTML = `<span>${String(message?.data?.message)}</span>`;
    chatMessages?.appendChild(messageDiv);

    chatMessages?.scrollTo(0, chatMessages.scrollHeight);
}

export const chatContent = () => {
 
    return `
        <div class="chat-container">
            <div class="chat-content">
                <div id="chatMessages">
                </div>
                <div id="chatInput">
                    <form id="chatForm">
                        <input type="text" />
                    </form>
                    <div id="sendIcon">
                        <img src="./assets/icons/sendIcon.svg" />
                    </div>
                </div>
            </div>
        </div>
    `;
}

export const updateChatMessages = () => {
    const chatInput = document.getElementById('chatInput');
    const sendIcon = document.getElementById('sendIcon');
    const chatForm = document.getElementById('chatForm');

    if (sendIcon) {
        sendIcon.addEventListener('click', () => {
            const input = chatInput?.querySelector('input');
            if (input) {
                const message = input.value;
                if (message.length >= 1) {
                    input.value = '';
                }
            }
        });

        chatForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = chatInput?.querySelector('input');
            if (input) {
                const message = input.value;
                if (message.length >= 1) {
                    input.value = '';
                }
            }
        });
    }
}
