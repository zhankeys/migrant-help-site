@echo off
rem Site + chat server for Windows. Put your bot token and chat id below (see server\README.md).
set TELEGRAM_BOT_TOKEN=PASTE_BOT_TOKEN
set TELEGRAM_CHAT_ID=PASTE_CHAT_ID
set STATIC_DIR=%~dp0..\dist
set PORT=8080
node "%~dp0chat-server.mjs"
