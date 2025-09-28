## Auto Dubai Selector Bot – Hosted Usage Guide

This guide explains how to use the already‑hosted bot on your Discord server. You do not need to run any code—just invite the bot and use its slash commands.

---

### 1) Invite the bot
Ask the owner for the invite link or follow these steps:
- The bot needs scopes `bot applications.commands`.
- Required permissions: View Channel, Manage Channels, Move Members, Connect, Speak.
- Permission integer: `19923984`.

After inviting, ensure the bot’s role is high enough in the server role list to move members.

---

### 2) Server setup checklist
- Voice channels should have Region Override = Automatic.
  - Right‑click channel → Edit Channel → Overview → Region Override → Automatic.
- Ensure the bot’s role has:
  - Manage Channels
  - Move Members
  - Connect
  - Speak

These are required so the bot can reseed channels and anchor first to select Dubai.

---

### 3) Commands
- `/fix [channel?]`
  - Drains members (needs Move Members), joins first as anchor, checks the voice server endpoint up to 5 attempts, and reports progress.
  - If the channel is empty and the bot joins first, Dubai is typically selected when your server is hosted close to Dubai.
  - If `channel` is omitted, the bot will prompt you to select one.

- `/stop [channel?]`
  - Cancels a running fix and disconnects the anchor bot from the target channel.

- `/status [channel?]`
  - Shows whether a channel is currently anchored and the last observed endpoint label.

Notes:
- Successful `/fix` leaves the bot connected as the anchor until `/stop` is used or the channel empties.
- The region remains fixed while the channel is occupied; it resets when the channel empties.

---

### 4) Best practices for reliable Dubai
- Ensure the target channel is empty before running `/fix`.
- Run the bot in compute close to Dubai (the hosted bot should already be).
- Avoid manual region overrides; keep it Automatic.
- If many users rush in, use a lobby channel and move them after the anchor is ready.

---

### 5) Troubleshooting
- The endpoint isn’t Dubai after `/fix`:
  - Confirm the channel was empty and the bot joined first.
  - Check that Region Override is Automatic (no manual override set).
  - Latency matters—Dubai selection is more reliable when the bot’s host is in the Gulf.

- Slash commands don’t appear:
  - Re‑invite the bot, or ask the owner to ensure commands are registered for your guild.

- Bot can’t move members:
  - Ensure the bot’s role has Move Members and is above members you want moved.

---

### 6) Privacy and data
- The bot is stateless for targeting; it does not store your channel IDs or history.
- Standard Discord audit logs apply for channel edits and moves performed by the bot.

---

### 7) Support
If you need help using the hosted bot or want it added to more servers, contact the host/owner directly.


