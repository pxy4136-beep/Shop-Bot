# Discord Shop Bot (cleaned source)

## Requirements
- Node.js 22 LTS (recommended)
- A Discord application/bot with its token

## Setup on macOS
1. Extract this ZIP and open Terminal.
2. Change into the project folder, for example:
   `cd ~/Downloads/discord-shop-bot`
3. Install dependencies:
   `npm install`
4. Edit `config.json` and replace `YOUR_BOT_TOKEN`, `YOUR_CLIENT_ID`, `YOUR_GUILD_ID`, and `YOUR_USER_ID`. Add your real payment addresses if you intend to display them.
5. In the Discord Developer Portal, enable the Server Members intent only if you later add features that need it; this bot currently requests Guilds, Guild Messages, Direct Messages and Message Content intents. Enable Message Content if required by your app settings.
6. Register slash commands:
   `npm run deploy`
7. Start the bot:
   `npm start`

The SQLite database (`shop.db`) is created automatically on first start. Keep `config.json` private and never share your bot token. If a token has been exposed, reset it in the Discord Developer Portal.

## Important payment limitation
This source does not include a payment-provider API integration. `/checkpayment` allows an administrator to mark an order as paid; it does not independently verify blockchain or payment-provider transactions. Do not advertise automatic payment verification until a real provider integration has been added and tested.
