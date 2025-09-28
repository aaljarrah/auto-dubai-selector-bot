import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { slashCommands } from '../src/commands.js';
async function main() {
    const token = process.env.DISCORD_TOKEN;
    const appId = process.env.APPLICATION_ID;
    const guildIds = (process.env.GUILD_IDS || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    if (!token || !appId || guildIds.length === 0) {
        console.error('Missing DISCORD_TOKEN, APPLICATION_ID or GUILD_IDS');
        process.exit(1);
    }
    const rest = new REST({ version: '10' }).setToken(token);
    for (const gid of guildIds) {
        try {
            await rest.put(Routes.applicationGuildCommands(appId, gid), { body: slashCommands });
            console.log(`Registered commands to guild ${gid}`);
        }
        catch (err) {
            console.error(`Failed to register commands for guild ${gid}:`, err);
        }
    }
}
main().catch((e) => {
    console.error(e);
    process.exit(1);
});
