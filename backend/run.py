"""Run both API server and Bot simultaneously."""
import asyncio
import sys
import subprocess
import os

def run_api():
    print("🚀 API serverni ishga tushirish...")
    subprocess.run(["uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"], cwd=os.path.dirname(os.path.abspath(__file__)))

def run_bot():
    print("🤖 Telegram botni ishga tushirish...")
    subprocess.run([sys.executable, "-m", "bot.main"], cwd=os.path.dirname(os.path.abspath(__file__)))

def run_all():
    import multiprocessing
    api_process = multiprocessing.Process(target=run_api)
    bot_process = multiprocessing.Process(target=run_bot)
    api_process.start()
    bot_process.start()
    try:
        api_process.join()
        bot_process.join()
    except KeyboardInterrupt:
        api_process.terminate()
        bot_process.terminate()
        print("\n👋 To'xtatildi")

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    if mode == "api":
        run_api()
    elif mode == "bot":
        run_bot()
    else:
        run_all()
