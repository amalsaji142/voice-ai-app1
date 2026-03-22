from datetime import datetime, timedelta
from core.llm_manager import ask_llm
from core.calendar_manager import create_event, get_events, check_conflict
from core.slot_finder import find_next_available_slot
from core.voice_confirmation import confirm_action
from core.tts_engine import speak
import pytz


def process_text(user_text: str) -> str:
    """
    Decides whether to use a local hardcoded command or 
    the local Llama model.
    """
    text = user_text.lower().strip()

    if not text:
        return "I am standing by, sir."

    # --- LOCAL FAST COMMANDS ---
    if "time" in text:
        return f"The current time is {datetime.now().strftime('%I:%M %p')}."

    if "how are you" in text:
        return "All systems are nominal. My core temperature is stable."

    # --- LOCAL AI FALLBACK ---
    return ask_llm(user_text)


def handle_task(service, task):

    if not task:

        speak("I could not understand the task")
        return

    if not task.get("time"):

        speak("No scheduling information found")
        return

    try:

        india_tz = pytz.timezone("Asia/Kolkata")

        start_time = datetime.fromisoformat(task["time"])

        if start_time.tzinfo is None:
            start_time = india_tz.localize(start_time)

        duration = timedelta(minutes=task["duration"])

        if check_conflict(service, start_time, duration):

            speak("You already have another event at that time")

            events = get_events(service)

            suggested_time = find_next_available_slot(
                events,
                start_time,
                duration
            )

            speak(
                f"You are free at {suggested_time.strftime('%I:%M %p')}. Should I schedule it then?"
            )

            if confirm_action("Should I schedule it at the new time?"):

                create_event(
                    service,
                    task["title"],
                    suggested_time,
                    task["duration"]
                )

                speak("Task scheduled successfully")

            else:

                speak("Okay, I did not schedule it")

            return

        create_event(
            service,
            task["title"],
            start_time,
            task["duration"]
        )

        speak("Task scheduled successfully")

    except Exception as e:

        print(e)

        speak("Error scheduling task")