"""Bot keyboards."""
from aiogram.types import ReplyKeyboardMarkup, KeyboardButton, InlineKeyboardMarkup, InlineKeyboardButton

def main_menu_keyboard():
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="➕ Xarajat qo'shish")],
            [KeyboardButton(text="📊 Statistika"), KeyboardButton(text="📋 Xarajatlarim")],
            [KeyboardButton(text="📥 Excel yuklab olish"), KeyboardButton(text="⚙️ Sozlamalar")],
            [KeyboardButton(text="ℹ️ Yordam")],
        ],
        resize_keyboard=True,
    )

def category_keyboard():
    categories = [
        ("🍔 Oziq-ovqat", "cat_oziq-ovqat"), ("🚗 Transport", "cat_transport"),
        ("🏠 Uy-joy", "cat_uy-joy"), ("👕 Kiyim", "cat_kiyim"),
        ("💊 Sog'liq", "cat_sogliq"), ("📚 Ta'lim", "cat_talim"),
        ("🎮 Ko'ngil ochar", "cat_kongil-ochar"), ("📱 Aloqa", "cat_aloqa"),
        ("💡 Kommunal", "cat_kommunal"), ("🛒 Boshqa", "cat_boshqa"),
    ]
    buttons = [[InlineKeyboardButton(text=t, callback_data=d)] for t, d in categories]
    return InlineKeyboardMarkup(inline_keyboard=buttons)

def period_keyboard():
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="📅 Haftalik", callback_data="period_week")],
        [InlineKeyboardButton(text="📅 Oylik", callback_data="period_month")],
        [InlineKeyboardButton(text="📅 Yillik", callback_data="period_year")],
    ])

def export_period_keyboard():
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="📅 Haftalik", callback_data="export_week")],
        [InlineKeyboardButton(text="📅 Oylik", callback_data="export_month")],
        [InlineKeyboardButton(text="📅 Yillik", callback_data="export_year")],
    ])

def confirm_keyboard():
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="✅ Ha", callback_data="confirm_yes"), InlineKeyboardButton(text="❌ Yoq", callback_data="confirm_no")],
    ])

def settings_keyboard():
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="🌐 Til", callback_data="settings_language")],
        [InlineKeyboardButton(text="🔙 Ortga", callback_data="settings_back")],
    ])

def language_keyboard():
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="🇺🇿 O'zbek", callback_data="lang_uz")],
        [InlineKeyboardButton(text="🇷🇺 Русский", callback_data="lang_ru")],
        [InlineKeyboardButton(text="🇬🇧 English", callback_data="lang_en")],
    ])
