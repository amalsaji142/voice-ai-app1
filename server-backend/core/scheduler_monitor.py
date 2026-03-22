from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime
from dateutil.parser import parse

from core.calendar_manager import get_service, get_events, update_event
from core.slot_finder import find_next_available_slot
from core.tts_engine import speak
from core.voice_confirmation import confirm_action


def monitor():

    service = get_service()

    events = get_events(service)

    now = datetime.now().astimezone()

    for event in events:

        end = parse(event['end']['dateTime'])

        if end < now:

            speak(f"You missed {event['summary']}")

            slots = find_next_available_slot(events)

            if not slots:

                speak("No free slots available")

                continue

            best = slots[0]

            speak(
                f"You are free from {best[0].strftime('%I:%M %p')} to {best[1].strftime('%I:%M %p')}"
            )

            if confirm_action("Should I reschedule it?"):

                duration = parse(event['end']['dateTime']) - parse(event['start']['dateTime'])

                new_start = best[0]
                new_end = new_start + duration

                update_event(service, event['id'], new_start, new_end)

                speak("Task rescheduled successfully")

            else:

                speak("Okay, I will not reschedule it.")


scheduler = BackgroundScheduler()

scheduler.add_job(monitor, 'interval', minutes=2)

scheduler.start()

