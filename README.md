## Auto Dubai Selector Bot (Stateless / On‑Demand)

On‑demand tool to seed any voice/stage channel to Dubai using the anchor‑first joiner pattern. No config files, no stored targets, no background loops. You invoke `/fix` in a server and the bot drains → joins first → verifies endpoint (up to 5 attempts). On success, it stays as an anchor; `/stop` disconnects it.

---

### What you’ll set up
- A Discord application and bot user (with token)
- Invite the bot with needed permissions
- Voice channels kept on Region Override = Automatic
- Host bot in Gulf compute (close to Dubai)

---

## 1) Create your Discord application and bot
1. Open the Developer Portal: `https://discord.com/developers/applications`
2. New Application → name it (e.g., "Auto Dubai Selector Bot").
3. In the application → Bot → Add Bot → Confirm.
4. Copy the bot token:
   - Bot → Reset Token → Copy. Keep it secret.
5. Intents:
   - No privileged intents are required for this bot. Leave defaults on.

### Invite the bot to your server
You need scopes `bot applications.commands` and these permissions:
- View Channel
- Manage Channels
- Move Members
- Connect
- Speak

Permission integer: `19923984`

Invite URL template (replace `APPLICATION_ID`):
```
https://discord.com/oauth2/authorize?client_id=APPLICATION_ID&scope=bot%20applications.commands&permissions=19923984
```

Grant the invite in the server where you’ll run Dubai anchoring.

---

## 2) Server preconditions
1. Bot permissions in target guild:
   - Ensure the bot’s role has: Manage Channels, Move Members, Connect, Speak.
2. Region Override must be Automatic:
   - Right‑click the target voice/stage channel → Edit Channel → Overview → Region Override → Automatic.
   - Do NOT set a manual region. Automatic (programmatically `rtcRegion = null`) allows Dubai to be selected.
3. Enable Developer Mode to copy IDs:
   - Discord app → User Settings → Advanced → Developer Mode → On.
   - Right‑click your guild → Copy ID (for `guildId`).
   - Right‑click each target voice channel → Copy ID (for `targetChannelId`).
   - Optional: create a lobby voice channel → Copy ID (for `lobbyChannelId`).

---

## 3) Host location (critical for Dubai)
Run the bot in Gulf compute with low RTT to Dubai POP. Examples:
- AWS: `me-central-1` (UAE)
- Azure: `UAE North`
- Google Cloud: `me-central2` (Doha)
- Oracle Cloud: `me-dubai-1`

Closer = more reliably selected Dubai when the anchor joins first.

---

## 4) Install prerequisites
- Node.js 20+: `winget install OpenJS.NodeJS` (or download from `https://nodejs.org`)
- PowerShell with internet access

---

## 5) Configure the bot
1. Copy env template:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Fill `.env`:
   - `DISCORD_TOKEN`: your bot token
   - `APPLICATION_ID`: your application ID
   - `GUILD_IDS`: comma‑separated guild IDs to register commands for instant availability

---

## 6) Install, build, run
```powershell
npm install
npm run build
npm start
```

Bot will log in and wait. On startup and on joining a new guild, the bot auto-registers its slash commands for that guild.

---

## 7) Commands (stateless)
- `/fix [channel?]` – Drains humans (needs Move Members), joins first as anchor, checks endpoint up to 5 attempts, shows live progress. On success, bot stays as anchor.
- `/stop [channel?]` – Cancels a running fix and disconnects the anchor.
- `/status [channel?]` – Shows whether the channel is anchored and the last observed endpoint.

---

## 8) Behavior notes
- The bot never auto‑fixes on startup.
- No files or DB are used to store target channels.
- Successful `/fix` leaves the bot anchored until you run `/stop`.

---

## 9) Monitoring and commands
- `/status` – shows each target’s anchor state, last observed endpoint, and a Dubai check.
- Automatic checks:
  - The bot reads the voice server endpoint label; if it doesn’t include “dubai” and `AUTO_RESEED_WHEN_NOT_DUBAI=true`, it triggers reseed.
  - Lobby guard (if enabled) moves joiners to the lobby until the anchor is ready, protecting the first‑joiner invariant.

---

## 9) Run 24/7 (optional service)
On Windows or Linux, a process manager keeps the bot running:
- PM2 (Node.js):
  ```powershell
  npm i -g pm2
  pm2 start npm --name auto-dubai -- start
  pm2 save
  ```
- Or use a cloud provider’s startup scripts/systemd on a Gulf VM.

---

## 10) Troubleshooting
- Bot online but not Dubai:
  - Confirm the channel was empty before the anchor joined.
  - Ensure Region Override = Automatic (no manual override).
  - Host is far from Dubai; relocate bot to Gulf compute.
- Cannot move members during reseed:
  - Grant the bot “Move Members” and ensure its role is above members being moved.
- Bot fails to set Automatic:
  - Grant “Manage Channels” to the bot.
- Slash commands missing:
  - Re‑run `npm run register:commands` and ensure `GUILD_IDS` contains the correct guild.
- Voice connect fails:
  - Ensure “Connect” and “Speak” are allowed and the channel has capacity/user limits.
- Node errors:
  - Use Node 20+. `node -v` to check.

---

## 11) FAQs
- Why not set Dubai manually?
  - Dubai typically isn’t listed in Region Override. Automatic picks based on first joiner; this bot controls that.
- Does the bot change the region override?
  - It ensures `rtcRegion = null` (Automatic). It does not pin a manual override.
- Will this bypass ISP/VoIP blocks?
  - No. If an ISP blocks/limits VoIP, pinning Dubai won’t bypass it.

---

## Design facts (what this relies on)
- Automatic region is chosen from the first user who joins an empty channel and remains fixed until the channel empties again.
- Programmatically, Automatic means `rtcRegion = null` (no manual override).
- Dubai exists as a backend region but usually isn’t exposed in the manual override list. You’ll only see it if Automatic selects it.

---

## 12) Docker / Docker Compose

### Docker
```bash
docker build -t auto-dubai-selector-bot .
docker run -e DISCORD_TOKEN=your_token -it --rm auto-dubai-selector-bot
```

### Docker Compose
1. Ensure `.env` contains `DISCORD_TOKEN`.
2. Run:
```bash
docker compose up -d --build
```

### Publish to Docker Hub
1. Choose an image name, e.g. `yourname/auto-dubai-selector-bot:latest`.
2. Build and tag:
```bash
docker build -t yourname/auto-dubai-selector-bot:latest .
```
3. Login and push:
```bash
docker login
docker push yourname/auto-dubai-selector-bot:latest
```
4. Run from Hub:
```bash
docker run -e DISCORD_TOKEN=your_token -it --rm yourname/auto-dubai-selector-bot:latest
```

### Using with Compose from Hub
```yaml
services:
  auto-dubai-selector-bot:
    image: yourname/auto-dubai-selector-bot:latest
    restart: unless-stopped
    environment:
      - DISCORD_TOKEN=${DISCORD_TOKEN}
```

For more details and updates, see the repository documentation.

