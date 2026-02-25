"""Telegram Bot Handlers."""
import os
import tempfile
from aiogram import Router, F, Bot
from aiogram.types import Message, CallbackQuery, BufferedInputFile
from aiogram.filters import Command, CommandStart
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup

from bot.keyboards import (
    main_menu_keyboard, category_keyboard, period_keyboard,
    export_period_keyboard, confirm_keyboard, settings_keyboard, language_keyboard,
)
from database.db import AsyncSessionLocal
from services.user_service import get_or_create_user
from services.expense_service import create_expense, get_user_expenses, get_expense_summary, generate_excel_report
from ai.expense_analyzer import analyze_expense_text, transcribe_voice

router = Router()

CATEGORY_LABELS = {
    "oziq-ovqat": "🍔 Oziq-ovqat", "transport": "🚗 Transport", "uy-joy": "🏠 Uy-joy",
    "kiyim": "👕 Kiyim", "sogliq": "💊 Sog'liq", "talim": "📚 Ta'lim",
    "kongil-ochar": "🎮 Ko'ngil ochar", "aloqa": "📱 Aloqa", "kommunal": "💡 Kommunal", "boshqa": "🛒 Boshqa",
}

class ExpenseStates(StatesGroup):
    waiting_for_amount = State()
    waiting_for_category = State()
    waiting_for_description = State()
    waiting_for_confirm = State()

@router.message(CommandStart())
async def cmd_start(message: Message):
    async with AsyncSessionLocal() as db:
        await get_or_create_user(db, telegram_id=message.from_user.id, first_name=message.from_user.first_name, last_name=message.from_user.last_name)
    welcome_text = (
        f"👋 Assalomu alaykum, {message.from_user.first_name}!\n\n"
        "🧾 **Hisoblayman** — shaxsiy xarajat hisoblagichingiz.\n\n"
        "📝 Xarajatni yozing yoki ovozli xabar yuboring:\n"
        "Masalan: `50000 non va sut`\n\n"
        "Yoki quyidagi tugmalardan foydalaning 👇"
    )
    await message.answer(welcome_text, parse_mode="Markdown", reply_markup=main_menu_keyboard())

@router.message(Command("help"))
@router.message(F.text == "ℹ️ Yordam")
async def cmd_help(message: Message):
    help_text = (
        "📖 **Hisoblayman — Yordam**\n\n"
        "🔹 Matn: `50000 taksi haqi`\n"
        "🔹 Ovozli: Ovozli xabar yuboring\n"
        "🔹 Tugma: ➕ Xarajat qo'shish\n\n"
        "📊 Statistika | 📋 Xarajatlarim | 📥 Excel\n\n"
        "/start - Boshlash | /help - Yordam | /stats - Statistika"
    )
    await message.answer(help_text, parse_mode="Markdown")

@router.message(F.text == "➕ Xarajat qo'shish")
async def start_add_expense(message: Message, state: FSMContext):
    await state.set_state(ExpenseStates.waiting_for_amount)
    await message.answer("💰 Xarajat miqdorini kiriting (so'm):\nMasalan: `50000`", parse_mode="Markdown")

@router.message(ExpenseStates.waiting_for_amount)
async def process_amount(message: Message, state: FSMContext):
    try:
        amount = float(message.text.replace(",", "").replace(" ", ""))
        if amount <= 0:
            raise ValueError
    except (ValueError, TypeError):
        await message.answer("❌ Iltimos, to'g'ri son kiriting. Masalan: `50000`", parse_mode="Markdown")
        return
    await state.update_data(amount=amount)
    await state.set_state(ExpenseStates.waiting_for_category)
    await message.answer(f"💰 Miqdor: **{amount:,.0f} so'm**\n\n📂 Kategoriyani tanlang:", parse_mode="Markdown", reply_markup=category_keyboard())

@router.callback_query(F.data.startswith("cat_"), ExpenseStates.waiting_for_category)
async def process_category(callback: CallbackQuery, state: FSMContext):
    category = callback.data.replace("cat_", "")
    await state.update_data(category=category)
    await state.set_state(ExpenseStates.waiting_for_description)
    await callback.message.edit_text(f"📂 Kategoriya: **{CATEGORY_LABELS.get(category, category)}**\n\n📝 Tavsif yozing (yoki `otkazish`):", parse_mode="Markdown")
    await callback.answer()

@router.message(ExpenseStates.waiting_for_description)
async def process_description(message: Message, state: FSMContext):
    description = message.text if message.text.lower() != "otkazish" else None
    await state.update_data(description=description)
    data = await state.get_data()
    confirm_text = (
        "✅ **Xarajatni tasdiqlang:**\n\n"
        f"💰 Miqdor: **{data['amount']:,.0f} so'm**\n"
        f"📂 Kategoriya: **{CATEGORY_LABELS.get(data['category'], data['category'])}**\n"
        f"📝 Tavsif: {description or 'Yoq'}\n"
    )
    await state.set_state(ExpenseStates.waiting_for_confirm)
    await message.answer(confirm_text, parse_mode="Markdown", reply_markup=confirm_keyboard())

@router.callback_query(F.data == "confirm_yes", ExpenseStates.waiting_for_confirm)
async def confirm_expense(callback: CallbackQuery, state: FSMContext):
    data = await state.get_data()
    async with AsyncSessionLocal() as db:
        user = await get_or_create_user(db, telegram_id=callback.from_user.id)
        await create_expense(db, user_id=user.id, amount=data["amount"], category=data["category"], description=data.get("description"), input_type="manual")
    await state.clear()
    await callback.message.edit_text(f"✅ Saqlandi!\n💰 {data['amount']:,.0f} so'm — {CATEGORY_LABELS.get(data['category'], data['category'])}", parse_mode="Markdown")
    await callback.answer("✅ Saqlandi!")

@router.callback_query(F.data.in_({"confirm_no", "cancel"}))
async def cancel_action(callback: CallbackQuery, state: FSMContext):
    await state.clear()
    await callback.message.edit_text("❌ Bekor qilindi.")
    await callback.answer()

@router.message(F.text & ~F.text.startswith("/") & ~F.text.in_({"➕ Xarajat qo'shish", "📊 Statistika", "📋 Xarajatlarim", "📥 Excel yuklab olish", "⚙️ Sozlamalar", "ℹ️ Yordam"}))
async def handle_text_expense(message: Message, state: FSMContext):
    current_state = await state.get_state()
    if current_state is not None:
        return
    await message.answer("🤖 Tahlil qilinyapti...")
    result = await analyze_expense_text(message.text)
    if result["amount"] <= 0:
        await message.answer("❌ Miqdorni aniqlay olmadim.\nMasalan: `50000 taksi haqi`", parse_mode="Markdown")
        return
    async with AsyncSessionLocal() as db:
        user = await get_or_create_user(db, telegram_id=message.from_user.id)
        await create_expense(db, user_id=user.id, amount=result["amount"], category=result["category"], description=result["description"], input_type="text")
    await message.answer(
        f"✅ Xarajat saqlandi!\n\n💰 **{result['amount']:,.0f} so'm**\n📂 **{CATEGORY_LABELS.get(result['category'], result['category'])}**\n📝 {result['description']}",
        parse_mode="Markdown",
    )

@router.message(F.voice)
async def handle_voice(message: Message, bot: Bot):
    await message.answer("🎤 Ovozli xabar tahlil qilinyapti...")
    file = await bot.get_file(message.voice.file_id)
    with tempfile.NamedTemporaryFile(suffix=".ogg", delete=False) as tmp:
        await bot.download_file(file.file_path, destination=tmp)
        tmp_path = tmp.name
    try:
        text = await transcribe_voice(tmp_path)
        if not text:
            await message.answer("❌ Ovozni taniy olmadim.")
            return
        await message.answer(f"📝 Tushundim: _{text}_", parse_mode="Markdown")
        result = await analyze_expense_text(text)
        if result["amount"] <= 0:
            await message.answer("❌ Miqdorni aniqlay olmadim.")
            return
        async with AsyncSessionLocal() as db:
            user = await get_or_create_user(db, telegram_id=message.from_user.id)
            await create_expense(db, user_id=user.id, amount=result["amount"], category=result["category"], description=result["description"], input_type="voice")
        await message.answer(
            f"✅ Saqlandi!\n\n💰 **{result['amount']:,.0f} so'm**\n📂 **{CATEGORY_LABELS.get(result['category'], result['category'])}**\n📝 {result['description']}",
            parse_mode="Markdown",
        )
    finally:
        os.unlink(tmp_path)

@router.message(F.text == "📊 Statistika")
@router.message(Command("stats"))
async def cmd_stats(message: Message):
    await message.answer("📊 Qaysi davr?", reply_markup=period_keyboard())

@router.callback_query(F.data.startswith("period_"))
async def show_stats(callback: CallbackQuery):
    period = callback.data.replace("period_", "")
    labels = {"week": "Haftalik", "month": "Oylik", "year": "Yillik"}
    async with AsyncSessionLocal() as db:
        user = await get_or_create_user(db, telegram_id=callback.from_user.id)
        summary = await get_expense_summary(db, user_id=user.id, period=period)
    if summary["total_count"] == 0:
        await callback.message.edit_text(f"📊 **{labels.get(period)} statistika**\n\nBu davrda xarajat topilmadi.", parse_mode="Markdown")
        await callback.answer()
        return
    text = f"📊 **{labels.get(period)} statistika**\n\n💰 Jami: **{summary['total_amount']:,.0f} so'm**\n🔢 Soni: **{summary['total_count']}**\n\n📂 **Kategoriyalar:**\n"
    for cat in summary["categories"]:
        label = CATEGORY_LABELS.get(cat["category"], cat["category"])
        pct = (cat["total"] / summary["total_amount"] * 100) if summary["total_amount"] > 0 else 0
        text += f"  {label}: {cat['total']:,.0f} so'm ({pct:.0f}%)\n"
    await callback.message.edit_text(text, parse_mode="Markdown")
    await callback.answer()

@router.message(F.text == "📋 Xarajatlarim")
async def cmd_expenses(message: Message):
    async with AsyncSessionLocal() as db:
        user = await get_or_create_user(db, telegram_id=message.from_user.id)
        expenses = await get_user_expenses(db, user_id=user.id, limit=10)
    if not expenses:
        await message.answer("📋 Hali xarajat yo'q.")
        return
    text = "📋 **So'nggi 10 ta xarajat:**\n\n"
    for i, exp in enumerate(expenses, 1):
        label = CATEGORY_LABELS.get(exp.category, exp.category)
        date_str = exp.created_at.strftime("%d.%m.%Y %H:%M") if exp.created_at else "-"
        text += f"{i}. {label} — **{exp.amount:,.0f} so'm**\n   📝 {exp.description or '-'} | 📅 {date_str}\n\n"
    await message.answer(text, parse_mode="Markdown")

@router.message(F.text == "📥 Excel yuklab olish")
@router.message(Command("export"))
async def cmd_export(message: Message):
    await message.answer("📥 Qaysi davr?", reply_markup=export_period_keyboard())

@router.callback_query(F.data.startswith("export_"))
async def export_excel(callback: CallbackQuery):
    period = callback.data.replace("export_", "")
    labels = {"week": "Haftalik", "month": "Oylik", "year": "Yillik"}
    await callback.message.edit_text("⏳ Tayyorlanmoqda...")
    async with AsyncSessionLocal() as db:
        user = await get_or_create_user(db, telegram_id=callback.from_user.id)
        excel_data = await generate_excel_report(db, user_id=user.id, period=period)
    if not excel_data:
        await callback.message.edit_text("❌ Ma'lumot topilmadi.")
        await callback.answer()
        return
    file = BufferedInputFile(excel_data, filename=f"hisobot_{period}.xlsx")
    await callback.message.answer_document(file, caption=f"📥 {labels.get(period)} hisobot tayyor!")
    await callback.answer("✅ Tayyor!")

@router.message(F.text == "⚙️ Sozlamalar")
async def cmd_settings(message: Message):
    await message.answer("⚙️ Sozlamalar:", reply_markup=settings_keyboard())

@router.callback_query(F.data == "settings_language")
async def settings_language(callback: CallbackQuery):
    await callback.message.edit_text("🌐 Tilni tanlang:", reply_markup=language_keyboard())
    await callback.answer()

@router.callback_query(F.data.startswith("lang_"))
async def set_language(callback: CallbackQuery):
    from services.user_service import set_user_language
    lang = callback.data.replace("lang_", "")
    lang_names = {"uz": "O'zbek", "ru": "Русский", "en": "English"}
    async with AsyncSessionLocal() as db:
        await set_user_language(db, telegram_id=callback.from_user.id, language=lang)
    await callback.message.edit_text(f"✅ Til: {lang_names.get(lang, lang)}")
    await callback.answer()

@router.callback_query(F.data == "settings_back")
async def settings_back(callback: CallbackQuery):
    await callback.message.delete()
    await callback.answer()
