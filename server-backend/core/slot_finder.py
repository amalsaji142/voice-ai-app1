from datetime import timedelta
from dateutil.parser import parse


def find_next_available_slot(events, requested_start, duration):

    requested_end = requested_start + duration

    parsed = []

    for e in events:

        start = parse(e['start']['dateTime'])
        end = parse(e['end']['dateTime'])

        parsed.append((start, end))

    parsed.sort()

    for start, end in parsed:

        if requested_start < end and requested_end > start:

            return end  # suggest next free time

    return requested_start