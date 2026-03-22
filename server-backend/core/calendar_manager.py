import os
from datetime import timedelta
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from dateutil.parser import parse

SCOPES = ['https://www.googleapis.com/auth/calendar']

# Get absolute path to server-backend directory
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TOKEN_PATH = os.path.join(BASE_DIR, "token.json")


def get_service():

    if not os.path.exists(TOKEN_PATH):
        raise Exception(
            "token.json not found. Run test_calendar.py once to authenticate."
        )

    creds = Credentials.from_authorized_user_file(
        TOKEN_PATH,
        SCOPES
    )

    service = build('calendar', 'v3', credentials=creds)

    return service


def create_event(service, title, start_time, duration):

    end_time = start_time + timedelta(minutes=duration)

    event = {
        'summary': title,
        'start': {
            'dateTime': start_time.isoformat(),
            'timeZone': 'Asia/Kolkata'
        },
        'end': {
            'dateTime': end_time.isoformat(),
            'timeZone': 'Asia/Kolkata'
        }
    }

    return service.events().insert(
        calendarId='primary',
        body=event
    ).execute()


def get_events(service):

    events = service.events().list(
        calendarId='primary',
        singleEvents=True,
        orderBy='startTime'
    ).execute()

    return events.get('items', [])


def update_event(service, event_id, new_start, new_end):

    event = service.events().get(
        calendarId='primary',
        eventId=event_id
    ).execute()

    event['start']['dateTime'] = new_start.isoformat()
    event['end']['dateTime'] = new_end.isoformat()

    return service.events().update(
        calendarId='primary',
        eventId=event_id,
        body=event
    ).execute()
    
    


def check_conflict(service, new_start, duration):

    events = service.events().list(
        calendarId='primary',
        singleEvents=True,
        orderBy='startTime'
    ).execute().get('items', [])

    new_end = new_start + duration

    for event in events:

        start = parse(event['start']['dateTime'])
        end = parse(event['end']['dateTime'])

        if new_start < end and new_end > start:
            return True

    return False