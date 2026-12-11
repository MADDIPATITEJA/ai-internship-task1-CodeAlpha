from flask import Flask, render_template, request, jsonify
import requests

app = Flask(__name__)

LANGUAGES = {
    "English": "en",
    "Hindi": "hi",
    "Telugu": "te",
    "Tamil": "ta",
    "French": "fr",
    "Spanish": "es",
    "German": "de",
    "Japanese": "ja"
}

@app.route("/")
def home():
    return render_template("index.html", languages=LANGUAGES)

@app.route("/translate", methods=["POST"])
def translate():
    data = request.get_json() or {}
    text = data.get("text", "").strip()
    source = data.get("source", "")
    target = data.get("target", "")

    if not text:
        return jsonify({"error": "Please enter text."}), 400
    if source not in LANGUAGES.values() or target not in LANGUAGES.values():
        return jsonify({"error": "Invalid language selection."}), 400
    if source == target:
        return jsonify({"translation": text})

    try:
        response = requests.get(
            "https://api.mymemory.translated.net/get",
            params={"q": text, "langpair": f"{source}|{target}"},
            timeout=20
        )
        response.raise_for_status()
        result = response.json()
        if result.get("responseStatus") != 200:
            return jsonify({"error": result.get("responseDetails", "Translation failed.")}), 502
        return jsonify({"translation": result["responseData"]["translatedText"]})
    except requests.RequestException:
        return jsonify({"error": "Translation service is unavailable."}), 503

if __name__ == "__main__":
    app.run(debug=True)
