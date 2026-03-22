import pyttsx3

engine = pyttsx3.init()

# Optional: adjust voice speed
engine.setProperty("rate", 200)
voices = engine.getProperty('voices')
engine.setProperty('voice', voices[0].id) 


def speak(text):
    """
    Speak text aloud using system TTS
    """
    print("ARIS:", text)

    engine.say(text)
    engine.runAndWait()


def text_to_speech(text, output_path):
    """
    Save speech to file (optional feature)
    """
    engine.save_to_file(text, output_path)
    engine.runAndWait()