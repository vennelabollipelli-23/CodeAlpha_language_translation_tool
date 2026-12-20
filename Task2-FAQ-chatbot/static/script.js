const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

function addMessage(message, sender) {

    const messageDiv = document.createElement("div");
    messageDiv.className = "message " + sender + "-message";

    const content = document.createElement("div");
    content.className = "message-content";

    // Safely display text without interpreting HTML
    content.textContent = message;

    if (sender === "bot") {
        const avatar = document.createElement("div");
        avatar.className = "avatar";
        avatar.textContent = "🤖";

        messageDiv.appendChild(avatar);
    }

    messageDiv.appendChild(content);
    chatBox.appendChild(messageDiv);

    chatBox.scrollTop = chatBox.scrollHeight;
}


async function sendMessage() {

    const question = userInput.value.trim();

    if (!question) {
        userInput.focus();
        return;
    }

    addMessage(question, "user");

    userInput.value = "";
    sendBtn.disabled = true;

    const loading = document.createElement("div");
    loading.className = "message bot-message";

    const loadingText = document.createElement("div");
    loadingText.className = "message-content";
    loadingText.textContent = "Thinking...";

    loading.appendChild(loadingText);
    chatBox.appendChild(loading);

    chatBox.scrollTop = chatBox.scrollHeight;

    try {

        const response = await fetch("/ask", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        if (!response.ok) {
            throw new Error("Server error");
        }

        const data = await response.json();

        loading.remove();

        addMessage(data.answer, "bot");

    } catch (error) {

        loading.remove();

        addMessage(
            "Unable to connect to the chatbot. Please try again.",
            "bot"
        );

        console.error(error);

    } finally {
        sendBtn.disabled = false;
        userInput.focus();
    }
}


function askSuggestion(question) {
    userInput.value = question;
    sendMessage();
}


// Send message using Enter key
userInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});