const source = document.getElementById("source");
const target = document.getElementById("target");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const status = document.getElementById("status");
const translateBtn = document.getElementById("translateBtn");

translateBtn.addEventListener("click", async () => {
    const text = inputText.value.trim();
    if (!text) {
        status.textContent = "Please enter text first.";
        return;
    }

    translateBtn.disabled = true;
    translateBtn.textContent = "Translating...";
    status.textContent = "";

    try {
        const response = await fetch("/translate", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                text,
                source: source.value,
                target: target.value
            })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Translation failed.");
        outputText.value = data.translation;
        status.textContent = "Translation completed.";
    } catch (error) {
        status.textContent = error.message;
    } finally {
        translateBtn.disabled = false;
        translateBtn.textContent = "Translate";
    }
});

document.getElementById("swap").addEventListener("click", () => {
    [source.value, target.value] = [target.value, source.value];
    [inputText.value, outputText.value] = [outputText.value, inputText.value];
});

document.getElementById("copyBtn").addEventListener("click", async () => {
    if (!outputText.value) {
        status.textContent = "Nothing to copy.";
        return;
    }
    try {
        await navigator.clipboard.writeText(outputText.value);
        status.textContent = "Copied to clipboard.";
    } catch {
        status.textContent = "Copy failed. Check browser permissions.";
    }
});

document.getElementById("speakBtn").addEventListener("click", () => {
    if (!outputText.value) {
        status.textContent = "Nothing to read aloud.";
        return;
    }
    const utterance = new SpeechSynthesisUtterance(outputText.value);
    utterance.lang = target.value;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
});
