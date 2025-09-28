## Developer Guide – Building and Publishing to Docker Hub

Internal developer notes for building, publishing, and consuming the image, including multi‑arch support (amd64 and arm64).

---

### Image name
- Replace `yourname` with your Docker Hub username in commands below, e.g. `yourname/auto-dubai-selector-bot:latest`.

---

### Build locally (single-arch)
- Apple Silicon (arm64):
```bash
docker build --platform linux/arm64/v8 -t yourname/auto-dubai-selector-bot:latest .
```
- Intel/AMD (amd64):
```bash
docker build --platform linux/amd64 -t yourname/auto-dubai-selector-bot:latest .
```

Run locally:
```bash
docker run --rm -it \
  -e DISCORD_TOKEN=your_token_here \
  yourname/auto-dubai-selector-bot:latest
```

---

### Build and push multi‑arch (recommended)
Push a manifest that supports both `linux/amd64` and `linux/arm64` so your image runs on Macs and x86 servers.
```bash
docker buildx create --use --name multiarch || true
docker buildx build \
  --platform linux/amd64,linux/arm64/v8 \
  -t yourname/auto-dubai-selector-bot:latest \
  --push \
  .
```

Verify manifests:
```bash
docker buildx imagetools inspect yourname/auto-dubai-selector-bot:latest | cat
```

---

### Pull and run from Docker Hub
```bash
docker run --rm -it \
  -e DISCORD_TOKEN=your_token_here \
  yourname/auto-dubai-selector-bot:latest
```

Environment variable:
- `DISCORD_TOKEN` (required): Bot token from the Discord Developer Portal.

---

### Docker Compose examples

Local dev on Apple Silicon (build from source):
```yaml
services:
  auto-dubai-selector-bot:
    build: .
    platform: linux/arm64/v8
    restart: unless-stopped
    environment:
      - DISCORD_TOKEN=${DISCORD_TOKEN}
```

Consume from Docker Hub (no local build):
```yaml
services:
  auto-dubai-selector-bot:
    image: yourname/auto-dubai-selector-bot:latest
    restart: unless-stopped
    environment:
      - DISCORD_TOKEN=${DISCORD_TOKEN}
```

Pin a specific platform when pulling (if needed):
```yaml
services:
  auto-dubai-selector-bot:
    image: yourname/auto-dubai-selector-bot:latest
    platform: linux/amd64 # or linux/arm64/v8
    restart: unless-stopped
    environment:
      - DISCORD_TOKEN=${DISCORD_TOKEN}
```

---

### Troubleshooting
- "no matching manifest for linux/amd64":
  - Publish a multi‑arch image (see buildx section), or set `platform` to an available architecture.
- Container exits immediately:
  - Ensure `DISCORD_TOKEN` is set and valid.
- Connectivity/permission issues:
  - Invite the bot with scopes `bot applications.commands` and permissions `19923984`.


