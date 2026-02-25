import os
from dotenv import load_dotenv

load_dotenv()

# Bot
BOT_TOKEN = os.getenv("BOT_TOKEN", "")

# OpenAI
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")

# Database
DATABASE_URL = os.getenv("DATABASE_URL", "")

# JWT
JWT_SECRET = os.getenv("JWT_SECRET", "supersecretkey")

# Admin
ADMIN_USER = os.getenv("ADMIN_USER", "admin")
ADMIN_PASS = os.getenv("ADMIN_PASS", "admin123")

# Expense categories
CATEGORIES = [
    "oziq-ovqat", "transport", "uy-joy", "kiyim", "sogliq",
    "talim", "kongil-ochar", "aloqa", "kommunal", "boshqa",
]
