from flask import Flask, render_template, request, send_from_directory, jsonify
from music_generator import generate_music
import os

app = Flask(__name__)

OUTPUT_DIR = os.path.join(app.root_path, "generated_music")
os.makedirs(OUTPUT_DIR, exist_ok=True)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate():
    try:
        data = request.get_json()
        style = data.get("style", "Classical")

        if style not in ["Classical", "Ambient", "Piano"]:
            return jsonify({"error": "Invalid music style"}), 400

        midi_path, wav_path = generate_music(style, 20)

        return jsonify({
            "success": True,
            "audio": "/files/generated_music.wav",
            "midi": "/files/generated_music.mid"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/files/<filename>")
def download_file(filename):
    if filename not in ["generated_music.wav", "generated_music.mid"]:
        return "File not found", 404

    return send_from_directory(
        OUTPUT_DIR,
        filename,
        as_attachment=True
    )


if __name__ == "__main__":
    app.run(debug=True)