from core.stt_engine import listen
from core.llm_manager import ask_llm
from core.brain import handle_task
from core.calendar_manager import get_service
from core.scheduler_monitor import monitor
from apscheduler.schedulers.background import BackgroundScheduler
from core.tts_engine import speak

service = get_service()

print("Assistant started. Speak now...")

while True:

    text = listen()

    if not text:
        continue

    print("User:", text)
    
    if "stop" in text.lower() or "exit" in text.lower() or "bye" in text.lower():

        speak("Goodbye. Stopping assistant.")

        break

    task = ask_llm(text)

    print("Parsed Task:", task)

    handle_task(service, task)