from datetime import datetime
from calendar_manager import get_service, create_event

service = get_service()

event = create_event(
    service,
    "Assistant Test Event",
    datetime.now(),
    30
)

print("Created:", event["summary"])