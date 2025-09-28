import { Client, TextChannel, Channel, ChannelType } from 'discord.js';

export class Logger {
  private client: Client;

  constructor(client: Client) {
    this.client = client;
  }

  info(ctx: string, message: string) {
    console.log(`[INFO] [${ctx}] ${message}`);
  }

  warn(ctx: string, message: string) {
    console.warn(`[WARN] [${ctx}] ${message}`);
  }

  error(ctx: string, message: string) {
    console.error(`[ERROR] [${ctx}] ${message}`);
  }

  async post(guildId: string, channelId: string | undefined, message: string): Promise<void> {
    this.info(`G:${guildId}`, message);
    if (!channelId) return;
    try {
      const ch = await this.client.channels.fetch(channelId).catch(() => null);
      if (ch && ch.type === ChannelType.GuildText) {
        await (ch as TextChannel).send(message);
      }
    } catch {/* ignore */}
  }
}


