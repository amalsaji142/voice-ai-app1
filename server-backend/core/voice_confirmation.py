from core.stt_engine import listen
from core.tts_engine import speak


def confirm_action(question):

    speak(question)

    response = listen()

    print("User confirmation:", response)

    if response is None:
        return False

    response = response.lower()

    if "yes" in response or "yeah" in response or "confirm" in response:
        return True

    if "no" in response or "cancel" in response:
        return False

    speak("I did not understand. Please say yes or no.")

    return confirm_action(question)