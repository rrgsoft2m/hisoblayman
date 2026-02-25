"""AI Expense Analyzer using OpenAI GPT and Whisper."""
import json
import re
import os
from config import OPENAI_API_KEY

SYSTEM_PROMPT = """Sen xarajat tahlilchisisanumiz. Foydalanuvchi matn yuboradi, sen esa quyidagi JSON formatida javob ber:
{"amount": <raqam>, "category": "<kategoriya>", "description": "<tavsif>"}

Kategoriyalar: oziq-ovqat, transport, uy-joy, kiyim, sogliq, talim, kongil-ochar, aloqa, kommunal, boshqa

Misollar:
"50000 taksi" -> {"amount": 50000, "category": "transport", "description": "taksi"}
"non va sut oldim 15000" -> {"amount": 15000, "category": "oziq-ovqat", "description": "non va sut"}
"""

async def analyze_expense_text(text: str) -> dict:
    if OPENAI_API_KEY:
        try:
            from openai import AsyncOpenAI
            client = AsyncOpenAI(api_key=OPENAI_API_KEY)
            response = await client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": text},
                ],
                temperature=0.1,
                max_tokens=200,
            )
            content = response.choices[0].message.content.strip()
            data = json.loads(content)
            return {
                "amount": float(data.get("amount", 0)),
                "category": data.get("category", "boshqa"),
                "description": data.get("description", text),
            }
        except Exception as e:
            print(f"AI error: {e}")
    
    return parse_expense_simple(text)

def parse_expense_simple(text: str) -> dict:
    numbers = re.findall(r'[\d.,]+', text.replace(" ", ""))
    amount = 0
    for n in numbers:
        try:
            val = float(n.replace(",", ""))
            if val > amount:
                amount = val
        except ValueError:
            pass
    
    description = re.sub(r'[\d.,]+', '', text).strip()
    
    keywords = {
        "oziq-ovqat": ["non", "sut", "go'sht", "sabzavot", "meva", "ovqat", "restoran", "choy", "kofe"],
        "transport": ["taksi", "avtobus", "metro", "benzin", "yoqilgi", "poyezd"],
        "uy-joy": ["ijara", "kvartira", "uy", "remont", "mebel"],
        "kiyim": ["kiyim", "poyafzal", "ko'ylak", "shim"],
        "sogliq": ["dorixona", "dori", "shifokor", "kasalxona"],
        "talim": ["kurs", "kitob", "o'qish", "talim"],
        "kommunal": ["gaz", "suv", "elektr", "internet"],
        "aloqa": ["telefon", "mobil", "sms"],
    }
    
    category = "boshqa"
    text_lower = text.lower()
    for cat, words in keywords.items():
        if any(w in text_lower for w in words):
            category = cat
            break
    
    return {"amount": amount, "category": category, "description": description or text}

async def transcribe_voice(file_path: str) -> str:
    if not OPENAI_API_KEY:
        return ""
    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=OPENAI_API_KEY)
        with open(file_path, "rb") as f:
            transcript = await client.audio.transcriptions.create(model="whisper-1", file=f)
        return transcript.text
    except Exception as e:
        print(f"Transcribe error: {e}")
        return ""
