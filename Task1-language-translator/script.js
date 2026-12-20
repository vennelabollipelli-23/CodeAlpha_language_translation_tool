const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");
const status = document.getElementById("status");
const translateBtn = document.getElementById("translateBtn");

// Character counter
inputText.addEventListener("input", function () {
    document.getElementById("charCount").textContent =
        inputText.value.length;
});

// Translate text
async function translateText() {

    const text = inputText.value.trim();

    if (!text) {
        status.textContent = "Please enter text to translate.";
        return;
    }

    if (sourceLang.value === targetLang.value) {
        status.textContent = "Choose two different languages.";
        return;
    }

    translateBtn.disabled = true;
    status.textContent = "Translating...";
    outputText.value = "";

    try {
        const url =
            "https://translate.googleapis.com/translate_a/single" +
            "?client=gtx&sl=" + sourceLang.value +
            "&tl=" + targetLang.value +
            "&dt=t&q=" + encodeURIComponent(text);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Translation service error");
        }

        const data = await response.json();

        outputText.value = data[0]
            .map(item => item[0] || "")
            .join("");

        status.textContent = "Translation completed successfully!";

    } catch (error) {
        status.textContent =
            "Translation failed. Check your internet connection.";
        console.error(error);

    } finally {
        translateBtn.disabled = false;
    }
}

// Swap languages
function swapLanguages() {

    if (sourceLang.value === "auto") {
        status.textContent =
            "Please select a source language before swapping.";
        return;
    }

    const oldSource = sourceLang.value;

    sourceLang.value = targetLang.value;
    targetLang.value = oldSource;

    const oldInput = inputText.value;
    inputText.value = outputText.value;
    outputText.value = oldInput;

    document.getElementById("charCount").textContent =
        inputText.value.length;

    status.textContent = "Languages swapped!";
}

// Clear text
function clearText() {
    inputText.value = "";
    outputText.value = "";

    document.getElementById("charCount").textContent = "0";

    status.textContent = "Text cleared!";
}

// Copy translation
async function copyTranslation() {

    if (!outputText.value) {
        status.textContent = "No translation available to copy.";
        return;
    }

    try {
        await navigator.clipboard.writeText(outputText.value);
        status.textContent = "Translation copied!";
    } catch (error) {
        status.textContent = "Unable to copy. Please copy manually.";
    }
}

// Text to speech
function speakTranslation() {

    if (!outputText.value) {
        status.textContent = "Please translate some text first.";
        return;
    }

    if (!("speechSynthesis" in window)) {
        status.textContent = "Speech is not supported in this browser.";
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(outputText.value);

    speech.lang = targetLang.value === "auto"
        ? "en"
        : targetLang.value;

    speech.rate = 1;

    window.speechSynthesis.speak(speech);

    status.textContent = "Playing translated text...";
}