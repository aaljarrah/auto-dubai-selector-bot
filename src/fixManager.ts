import { ChannelType, Client, GuildMember, VoiceState } from 'discord.js';
import { VoiceAnchor } from './voiceAnchor.js';
import { isDubaiLabel } from './utils.js';

export type FixProgressCallback = (message: string) => Promise<void> | void;

type InProgress = {
  aborted: boolean;
  onVoiceUpdate: (oldState: VoiceState, newState: VoiceState) => Promise<void>;
};

export class FixManager {
  private client: Client;
  private inProgress = new Map<string, InProgress>();
  private anchors = new Map<string, VoiceAnchor>();
  private lastEndpointByKey = new Map<string, string | null>();
  private maxAttempts = 5;

  constructor(client: Client) {
    this.client = client;
  }

  private key(guildId: string, channelId: string): string {
    return `${guildId}:${channelId}`;
  }

  async stop(guildId: string, channelId: string): Promise<void> {
    const k = this.key(guildId, channelId);
    const rec = this.inProgress.get(k);
    if (rec) {
      rec.aborted = true;
      this.client.removeListener('voiceStateUpdate', rec.onVoiceUpdate as any);
      this.inProgress.delete(k);
    }
    const anchor = this.anchors.get(k);
    if (anchor) {
      try { await anchor.disconnect(); } catch {/* ignore */}
      this.anchors.delete(k);
    }
  }

  isRunning(guildId: string, channelId: string): boolean {
    return this.inProgress.has(this.key(guildId, channelId));
  }

  async fixChannel(guildId: string, channelId: string, onProgress: FixProgressCallback): Promise<{ success: boolean; endpoint?: string | null; attempts: number; }>{
    const guild = await this.client.guilds.fetch(guildId);
    const g = await guild.fetch();
    const target = await g.channels.fetch(channelId).catch(() => null);
    if (!target || (target.type !== ChannelType.GuildVoice && target.type !== ChannelType.GuildStageVoice)) {
      await onProgress('Target is not a voice/stage channel.');
      return { success: false, endpoint: null, attempts: 0 };
    }

    const k = this.key(guildId, channelId);
    if (this.inProgress.has(k)) {
      await onProgress('A fix is already running for this channel.');
      return { success: false, endpoint: null, attempts: 0 };
    }

    let lastEndpoint: string | null = null;
    const anchor = new VoiceAnchor(g, channelId, (endpoint) => {
      if (endpoint) {
        lastEndpoint = endpoint;
        this.lastEndpointByKey.set(k, endpoint);
      }
    });

    const onVoiceUpdate = async (oldState: VoiceState, newState: VoiceState) => {
      if (newState.channelId === channelId && !newState.member?.user.bot) {
        try { await newState.disconnect('Fix in progress - please wait'); } catch {/* ignore */}
      }
    };
    const ip: InProgress = { aborted: false, onVoiceUpdate };
    this.inProgress.set(k, ip);
    this.client.on('voiceStateUpdate', onVoiceUpdate);

    let keepAnchor = false;
    try {
      const clientUserId = this.client.user?.id;
      let attempts = 0;
      for (attempts = 1; attempts <= this.maxAttempts; attempts++) {
        if (ip.aborted) { await onProgress('Stopped by user.'); return { success: false, endpoint: lastEndpoint, attempts: attempts - 1 }; }
        await onProgress(`Attempt ${attempts}/${this.maxAttempts}: draining users...`);
        // Drain all non-bot members
        if (target.members?.size) {
          for (const m of target.members.values()) {
            if (m.user.bot && m.user.id === clientUserId) continue;
            try { await m.voice.disconnect('Dubai fix in progress'); } catch {/* ignore */}
          }
        }
        // Wait empty
        const start = Date.now();
        while (Date.now() - start < 5000) {
          const ref = await g.channels.fetch(channelId).catch(() => null);
          const count = (ref && (ref.type === ChannelType.GuildVoice || ref.type === ChannelType.GuildStageVoice)) ? ref.members.size : 0;
          if (count === 0) break;
          await new Promise(r => setTimeout(r, 200));
        }

        // Anchor first join
        await onProgress('Joining as anchor...');
        await anchor.disconnect();
        await new Promise(r => setTimeout(r, 500));
        try {
          await anchor.ensureConnected();
        } catch {
          await onProgress('Failed to connect anchor; retrying...');
          continue;
        }

        // Wait for endpoint and check Dubai
        const initial = lastEndpoint;
        const waitStart = Date.now();
        while (Date.now() - waitStart < 15000) {
          if (lastEndpoint && lastEndpoint !== initial && isDubaiLabel(lastEndpoint)) break;
          if (lastEndpoint && isDubaiLabel(lastEndpoint)) break;
          await new Promise(r => setTimeout(r, 250));
        }
        await onProgress(`Observed endpoint: ${lastEndpoint ?? 'n/a'}`);
        if (lastEndpoint && isDubaiLabel(lastEndpoint)) {
          await onProgress('Success: Dubai endpoint achieved.');
          keepAnchor = true;
          this.anchors.set(k, anchor);
          return { success: true, endpoint: lastEndpoint, attempts };
        }
      }
      await onProgress('Failed to achieve Dubai after maximum attempts.');
      return { success: false, endpoint: lastEndpoint, attempts: this.maxAttempts };
    } finally {
      if (!keepAnchor) {
        try { await anchor.disconnect(); } catch {/* ignore */}
      }
      this.client.removeListener('voiceStateUpdate', onVoiceUpdate as any);
      this.inProgress.delete(k);
    }
  }

  isAnchored(guildId: string, channelId: string): boolean {
    const k = this.key(guildId, channelId);
    return this.anchors.has(k);
  }

  getEndpoint(guildId: string, channelId: string): string | null | undefined {
    return this.lastEndpointByKey.get(this.key(guildId, channelId));
  }
}


