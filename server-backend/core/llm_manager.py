<<<<<<< HEAD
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

=======
import ollama
from datetime import datetime  # Added this import

# This list stays in RAM while the server is running.
chat_history = []

def get_aries_response(user_text: str) -> str:
    global chat_history
    """
    Communicates with Ollama using a sliding window memory 
    and a search-triggering system prompt.
    """
>>>>>>> 3b19a3a740dada4f939fa004deb03abbfaa06f64
    try:

<<<<<<< HEAD
        parsed = json.loads(json_text)

        if parsed["time"] is None:
            return None

        return parsed

    except:
=======
        # Get current date for temporal grounding
        today_date = datetime.now().strftime("%B %d, %Y")

        # 1. Add current user input to memory
        chat_history.append({'role': 'user', 'content': user_text})

        # 2. Memory Management: Keep only the last 10 messages
        if len(chat_history) > 10:
            chat_history = chat_history[-10:]

        # 3. Updated System Instructions with Dynamic Date
        system_prompt = {
            'role': 'system',
            'content': (
                "You are Aries, a witty and advanced AI assistant inspired by JARVIS. "
                "TECHNICAL CONTEXT: You are running LOCALLY on the user's RTX 3050 GPU. "
                "PERSONALITY: Be slightly formal but witty. Refer to the user as 'Sir'. "
                f"CURRENT DATE: {today_date}. "  # 1. Dynamic date injected here
                "IMPORTANT: You are currently in the year 2026. "
                "SEARCH PROTOCOL: If the user asks about events in 2025 or 2026, current news, weather, live data, "
                "or details you do not have in your local offline training, you MUST respond strictly "
                "with SEARCH[query]. Do not guess. Do not be poetic. Just SEARCH."
                "CONSTRAINTS: Keep final responses to 1 or 2 sentences max."
            )
        }

        # 4. Construct the full message list
        messages_to_send = [system_prompt] + chat_history
>>>>>>> 3b19a3a740dada4f939fa004deb03abbfaa06f64

        print("JSON parsing error:", text)

<<<<<<< HEAD
        return None
=======
        # 5. Add Aries' response to history
        chat_history.append({'role': 'assistant', 'content': ai_message})

        print(f"[LOCAL AI] Response generated.")
        return ai_message
        
    except Exception as e:
        print(f"[LOCAL AI ERROR] Connection to Ollama failed: {e}")
        return "My memory banks are currently inaccessible, Sir. Please check the local engine."
>>>>>>> 3b19a3a740dada4f939fa004deb03abbfaa06f64
