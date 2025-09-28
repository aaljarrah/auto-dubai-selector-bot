import 'dotenv/config';
import { Client, GatewayIntentBits, Events, Interaction, ButtonInteraction } from 'discord.js';
import { loadRuntimeEnv } from './config.js';
import { FixManager } from './fixManager.js';
import { slashCommands, handleInteraction } from './commands.js';
import { REST, Routes, Guild } from 'discord.js';

async function main() {
  const env = await loadRuntimeEnv();

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildVoiceStates,
    ],
  });

  const fixer = new FixManager(client);

  client.once(Events.ClientReady, async () => {
    console.log(`Logged in as ${client.user?.tag}`);
    console.log('Bot is ready. No auto-fix on startup. Use /fix to operate.');
    // Auto-register commands to all guilds the bot is already in
    const rest = new REST({ version: '10' }).setToken(env.discordToken);
    const appId = client.application?.id;
    if (appId) {
      const guilds = await client.guilds.fetch();
      for (const g of guilds.values()) {
        try {
          await rest.put(Routes.applicationGuildCommands(appId, g.id), { body: slashCommands });
          console.log(`Registered commands to guild ${g.id}`);
        } catch (e) {
          console.error('Failed to register commands to guild', g.id, e);
        }
      }
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (interaction.isChatInputCommand()) {
      await handleInteraction(interaction, fixer);
      return;
    }
    if (interaction.isButton()) {
      const btn = interaction as ButtonInteraction;
      const [action, channelId] = btn.customId.split(':');
      const guildId = btn.guildId!;
      if (action === 'retry') {
        await btn.update({ content: 'Retrying...', components: [] });
        await handleInteraction({ ...btn, isChatInputCommand: () => true, commandName: 'fix', options: { getChannel: () => ({ id: channelId, type: 2 }) } } as any, fixer);
      } else if (action === 'stop') {
        await fixer.stop(guildId, channelId);
        await btn.update({ content: 'Stopped.', components: [] });
      }
    }
  });

  // Register commands on guild join
  client.on(Events.GuildCreate, async (guild: Guild) => {
    try {
      const appId = client.application?.id;
      if (!appId) return;
      const rest = new REST({ version: '10' }).setToken(env.discordToken);
      await rest.put(Routes.applicationGuildCommands(appId, guild.id), { body: slashCommands });
      console.log(`Registered commands to new guild ${guild.id}`);
    } catch (e) {
      console.error('Failed to register commands on guild create', e);
    }
  });

  await client.login(env.discordToken);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});


