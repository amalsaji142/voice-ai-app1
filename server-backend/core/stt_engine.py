import sounddevice as sd
import numpy as np
import scipy.io.wavfile as wav
from faster_whisper import WhisperModel

# Load whisper model (lightweight CPU-friendly)
model = WhisperModel("base", compute_type="int8")

SAMPLE_RATE = 16000
DURATION = 5  # seconds recording


def record_audio():

    print("Listening...")

    audio = sd.rec(
        int(DURATION * SAMPLE_RATE),
        samplerate=SAMPLE_RATE,
        channels=1,
        dtype="int16"
    )

    sd.wait()

    file_path = "temp_audio.wav"

    wav.write(file_path, SAMPLE_RATE, audio)

    return file_path


def speech_to_text(audio_path):

    segments, _ = model.transcribe(audio_path)

    text = ""

    for segment in segments:
        text += segment.text

    return text.strip()


def listen():

    audio_path = record_audio()

    text = speech_to_text(audio_path)

    print("Recognized:", text)

    return text