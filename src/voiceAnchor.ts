import { joinVoiceChannel, VoiceConnection, entersState, VoiceConnectionStatus, getVoiceConnection, DiscordGatewayAdapterCreator } from '@discordjs/voice';
import { ChannelType, Guild, StageChannel, VoiceChannel } from 'discord.js';
import { sleep } from './utils.js';

export type AnchorState = 'idle' | 'connecting' | 'ready' | 'reconnecting' | 'error';

export class VoiceAnchor {
  private guild: Guild;
  private channelId: string;
  private connection: VoiceConnection | null = null;
  private state: AnchorState = 'idle';
  private lastError: string | null = null;
  private onEndpointUpdate?: (endpoint: string | null) => void;
  

  constructor(guild: Guild, channelId: string, onEndpointUpdate?: (endpoint: string | null) => void) {
    this.guild = guild;
    this.channelId = channelId;
    this.onEndpointUpdate = onEndpointUpdate;
  }

  public getState(): AnchorState {
    return this.state;
  }

  public getLastError(): string | null {
    return this.lastError;
  }

  public getConnection(): VoiceConnection | null {
    return this.connection;
  }

  public getChannelId(): string {
    return this.channelId;
  }

  async ensureConnected(): Promise<void> {
    const channel = await this.fetchChannel();
    if (!channel) throw new Error('Target voice channel not found');

    // Already in the correct channel
    const existing = getVoiceConnection(this.guild.id);
    if (existing && existing.joinConfig.channelId === this.channelId) {
      this.connection = existing;
      if (this.state !== 'ready') {
        try {
          await entersState(existing, VoiceConnectionStatus.Ready, 15_000);
          this.state = 'ready';
        } catch {
          // fall-through to reconnect
        }
      }
    }

    if (!this.connection || this.connection.state.status !== VoiceConnectionStatus.Ready) {
      this.state = this.state === 'idle' ? 'connecting' : 'reconnecting';
      try {
        const adapterCreator: DiscordGatewayAdapterCreator = (methods) => {
          const orig = (this.guild.voiceAdapterCreator as unknown as DiscordGatewayAdapterCreator)({
            ...methods,
            onVoiceServerUpdate: (data) => {
              try { this.onEndpointUpdate?.(data.endpoint ?? null); } catch {/* ignore */}
              methods.onVoiceServerUpdate(data);
            }
          });
          return orig;
        };

        const conn = joinVoiceChannel({
          channelId: this.channelId,
          guildId: this.guild.id,
          adapterCreator,
          selfDeaf: true,
          selfMute: true,
        });
        this.connection = conn;

        await entersState(conn, VoiceConnectionStatus.Ready, 20_000);
        this.state = 'ready';
        this.lastError = null;
      } catch (err) {
        this.state = 'error';
        this.lastError = (err as Error).message;
        throw err;
      }
    }
    
  }

  async disconnect(): Promise<void> {
    if (this.connection) {
      try {
        this.connection.destroy();
      } catch {/* ignore */}
    }
    this.connection = null;
    this.state = 'idle';
  }

  private async fetchChannel(): Promise<VoiceChannel | StageChannel | null> {
    const channel = await this.guild.channels.fetch(this.channelId).catch(() => null);
    if (!channel) return null;
    if (channel?.type === ChannelType.GuildVoice || channel?.type === ChannelType.GuildStageVoice) {
      return channel as VoiceChannel | StageChannel;
    }
    return null;
  }
}


