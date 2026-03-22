from calendar_manager import get_service
from brain import handle_task

service = get_service()

task = {
"title": "AI Assignment",
"time": "2026-03-22T18:00:00",
"duration": 60,
"priority": "medium"
}

handle_task(service, task)