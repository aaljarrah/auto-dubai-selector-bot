## Auto Dubai Selector Bot – Docker Hub Overview

Image: `aaljarrah/auto-dubai-selector-bot:latest`

Anchors Discord voice/stage channels to Dubai by ensuring the bot joins first and keeps the channel active. Stateless operation; invoke via slash commands.

---

### Quick start
```bash
docker run --rm -it \
  -e DISCORD_TOKEN=your_bot_token \
  aaljarrah/auto-dubai-selector-bot:latest
```

Environment variable:
- `DISCORD_TOKEN` (required): Discord bot token.

---

### Docker Compose
```yaml
services:
  auto-dubai-selector-bot:
    image: aaljarrah/auto-dubai-selector-bot:latest
    restart: unless-stopped
    environment:
      - DISCORD_TOKEN=${DISCORD_TOKEN}
```

If your host requires a specific architecture, pin it:
```yaml
services:
  auto-dubai-selector-bot:
    image: aaljarrah/auto-dubai-selector-bot:latest
    platform: linux/amd64 # or linux/arm64/v8
    restart: unless-stopped
    environment:
      - DISCORD_TOKEN=${DISCORD_TOKEN}
```

---

### Permissions and invite
- Scopes: `bot applications.commands`
- Permissions: View Channel, Manage Channels, Move Members, Connect, Speak
- Permission integer: `19923984`

Invite URL template (replace `APPLICATION_ID`):
```
https://discord.com/oauth2/authorize?client_id=APPLICATION_ID&scope=bot%20applications.commands&permissions=19923984
```

---

### Commands
- `/fix [channel?]`: Drain → anchor first → verify Dubai (up to 5 attempts).
- `/stop [channel?]`: Cancel and disconnect the anchor.
- `/status [channel?]`: Show anchor state and last endpoint label.

Best results when voice channel Region Override = Automatic and the host is close to Dubai.

---

### Troubleshooting
- Image fails to pull with "no matching manifest": your host arch is not in the image manifest. Pull for the correct platform or request a multi‑arch tag.
- Bot exits immediately: ensure `DISCORD_TOKEN` is set and valid.
- Not selecting Dubai: ensure channel is empty before `/fix`, Region Override = Automatic, and host is in Gulf compute.

---

### Links
- Source: repository with `README.md` and usage details.
- End‑user guide: see `HOSTED_BOT_USAGE.md` in the repo.


