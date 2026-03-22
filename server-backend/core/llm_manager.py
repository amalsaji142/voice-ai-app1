from groq import Groq
from datetime import datetime
from dotenv import load_dotenv
import json
import re
import os

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def extract_json(text):

    match = re.search(r'\{.*?\}', text, re.DOTALL)

    if match:
        return match.group()

    return None


def ask_llm(command):

    today = datetime.now().strftime("%Y-%m-%d")

    prompt = f"""
You are a scheduling assistant.

Today's date is:

{today}

Extract scheduling details from the command.

Return ONLY valid JSON.

No explanation.
No markdown.
No Python code.

Output format:

{{
"title": "",
"time": "",
"duration": 60,
"priority": "medium"
}}

Rules:

If command is NOT scheduling-related return:

{{
"title": null,
"time": null
}}

If user says "now", schedule within the next available future minute.
Assume times like 6.45 or 6 pm refer to the next future occurrence today.

Convert relative time like:
today
tomorrow
now
6 pm
into ISO format correctly.
Convert time into ISO format:
YYYY-MM-DDTHH:MM:SS

Command:

{command}
"""

    response = client.chat.completions.create(

        model="llama-3.1-8b-instant",

        messages=[
            {"role": "system", "content": "Return JSON only."},
            {"role": "user", "content": prompt}
        ],

        temperature=0
    )

    text = response.choices[0].message.content.strip()

    json_text = extract_json(text)

    if not json_text:

        print("LLM ERROR:", text)

        return None

    try:

        parsed = json.loads(json_text)

        if parsed["time"] is None:
            return None

        return parsed

    except:

        print("JSON parsing error:", text)

        return None