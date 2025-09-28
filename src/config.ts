import fs from 'node:fs/promises';
import path from 'node:path';

export type TargetChannelConfig = {
  name: string;
  guildId: string;
  targetChannelId: string;
  lobbyChannelId?: string;
  logChannelId?: string;
};

export type RuntimeEnv = {
  discordToken: string;
};

export type AppConfig = {
  targets: TargetChannelConfig[];
};

export async function loadRuntimeEnv(): Promise<RuntimeEnv> {
  const discordToken = process.env.DISCORD_TOKEN?.trim();
  if (!discordToken) throw new Error('Missing DISCORD_TOKEN in environment');

  return {
    discordToken,
  };
}

export async function loadTargets(configPath: string): Promise<AppConfig> {
  // Stateless mode: no targets file
  return { targets: [] };
}

function validateConfig(value: any): asserts value is AppConfig {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Config root must be an object');
  }
  if (!Array.isArray(value.targets)) {
    throw new Error('Config must have a targets array');
  }
  for (const [idx, t] of value.targets.entries()) {
    if (typeof t !== 'object' || t === null) {
      throw new Error(`targets[${idx}] must be an object`);
    }
    if (!t.name || typeof t.name !== 'string') throw new Error(`targets[${idx}].name is required`);
    if (!t.guildId || typeof t.guildId !== 'string') throw new Error(`targets[${idx}].guildId is required`);
    if (!t.targetChannelId || typeof t.targetChannelId !== 'string') throw new Error(`targets[${idx}].targetChannelId is required`);
    if (t.lobbyChannelId && typeof t.lobbyChannelId !== 'string') throw new Error(`targets[${idx}].lobbyChannelId must be string if provided`);
  }
}


