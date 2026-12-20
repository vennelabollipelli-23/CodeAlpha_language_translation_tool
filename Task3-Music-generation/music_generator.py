import os
import random
import numpy as np
import soundfile as sf

from music21 import stream, note, tempo, instrument

OUTPUT_DIR = "generated_music"
os.makedirs(OUTPUT_DIR, exist_ok=True)

SCALES = {
    "Classical": [60, 62, 64, 65, 67, 69, 71, 72],
    "Ambient": [60, 63, 65, 67, 70, 72, 75, 77],
    "Piano": [60, 62, 64, 67, 69, 72, 74, 76]
}


def generate_music(style="Classical", duration=20):

    scale = SCALES.get(style, SCALES["Classical"])

    random.seed()
    melody = [random.choice(scale) for _ in range(16)]

    music = stream.Stream()
    music.append(instrument.Piano())
    music.append(tempo.MetronomeMark(number=100))

    for pitch in melody:
        music_note = note.Note(pitch)
        music_note.quarterLength = 1
        music.append(music_note)

    midi_path = os.path.join(
        OUTPUT_DIR, "generated_music.mid"
    )

    music.write("midi", fp=midi_path)

    # Generate WAV audio
    sample_rate = 44100
    seconds_per_note = duration / len(melody)

    audio = []

    for pitch in melody:
        frequency = 440 * (2 ** ((pitch - 69) / 12))

        samples = int(sample_rate * seconds_per_note)
        t = np.linspace(
            0, seconds_per_note, samples, endpoint=False
        )

        wave = 0.25 * np.sin(2 * np.pi * frequency * t)

        # Fade the sound in and out
        fade_length = min(1000, samples // 2)
        fade = np.ones(samples)
        fade[:fade_length] = np.linspace(0, 1, fade_length)
        fade[-fade_length:] = np.linspace(1, 0, fade_length)

        audio.extend(wave * fade)

    audio = np.array(audio, dtype=np.float32)

    wav_path = os.path.join(
        OUTPUT_DIR, "generated_music.wav"
    )

    sf.write(wav_path, audio, sample_rate)

    return midi_path, wav_path