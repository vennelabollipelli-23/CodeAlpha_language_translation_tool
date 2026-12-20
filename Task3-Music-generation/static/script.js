async function generateMusic() {
    const style = document.getElementById("style").value;
    const status = document.getElementById("status");
    const button = document.getElementById("generateBtn");
    const result = document.getElementById("result");

    button.disabled = true;
    status.textContent = "Generating your music... Please wait.";
    result.hidden = true;

    try {
        const response = await fetch("/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ style: style })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Generation failed");
        }

        document.getElementById("audioPlayer").src = data.audio;
        document.getElementById("wavDownload").href = data.audio;
        document.getElementById("midiDownload").href = data.midi;

        result.hidden = false;
        status.textContent = "Music generated successfully!";

    } catch (error) {
        status.textContent = "Error: " + error.message;
    } finally {
        button.disabled = false;
    }
}