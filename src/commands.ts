import { ChatInputCommandInteraction, PermissionsBitField, SlashCommandBuilder, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { FixManager } from './fixManager.js';

export const slashCommands = [
	new SlashCommandBuilder()
		.setName('fix')
		.setDescription('Attempt to seed Dubai for this voice channel (up to 5 attempts)')
		.addChannelOption(o => o.setName('channel').setDescription('Target voice channel (defaults to your current)').setRequired(false)),
	new SlashCommandBuilder()
		.setName('stop')
		.setDescription('Stop an in-progress fix for this channel')
		.addChannelOption(o => o.setName('channel').setDescription('Target voice channel').setRequired(false)),
	new SlashCommandBuilder()
		.setName('status')
		.setDescription('Show current endpoint for this channel')
		.addChannelOption(o => o.setName('channel').setDescription('Target voice channel').setRequired(false))
].map(c => c.toJSON());

function isVoiceLike(ch: any): boolean { return ch?.type === ChannelType.GuildVoice || ch?.type === ChannelType.GuildStageVoice; }

export async function handleInteraction(interaction: ChatInputCommandInteraction, fixer: FixManager) {
	if (!interaction.isChatInputCommand()) return;
	const guildId = interaction.guildId!;
	const member = await interaction.guild?.members.fetch(interaction.user.id).catch(() => null);
	const canManage = member?.permissions.has(PermissionsBitField.Flags.ManageChannels) || member?.permissions.has(PermissionsBitField.Flags.MoveMembers);

	if (interaction.commandName === 'fix') {
		const channel: any = (interaction.options.getChannel('channel') ?? member?.voice?.channel) ?? null;
		if (!isVoiceLike(channel)) { await interaction.reply({ content: 'Specify a voice channel or join one.', ephemeral: true }); return; }
		if (!canManage) { await interaction.reply({ content: 'Need Manage Channels or Move Members.', ephemeral: true }); return; }
		await interaction.deferReply({ ephemeral: true });
		let transcript: string[] = [];
		const onProgress = async (msg: string) => {
			transcript.push(msg);
			await interaction.editReply(transcript.join('\n'));
		};
		const result = await fixer.fixChannel(guildId, channel.id, onProgress);
		const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
			new ButtonBuilder().setCustomId(`retry:${channel.id}`).setStyle(ButtonStyle.Primary).setLabel('Retry'),
			new ButtonBuilder().setCustomId(`stop:${channel.id}`).setStyle(ButtonStyle.Danger).setLabel('Stop')
		);
		await interaction.editReply({ content: transcript.join('\n'), components: result.success ? [] : [row] });
		return;
	}

	if (interaction.commandName === 'stop') {
		const channel: any = (interaction.options.getChannel('channel') ?? member?.voice?.channel) ?? null;
		if (!isVoiceLike(channel)) { await interaction.reply({ content: 'Specify a voice channel or join one.', ephemeral: true }); return; }
		await fixer.stop(guildId, channel.id);
		await interaction.reply({ content: 'Stopped fix (and disconnected anchor if present).', ephemeral: true });
		return;
	}

	if (interaction.commandName === 'status') {
		const channel: any = (interaction.options.getChannel('channel') ?? member?.voice?.channel) ?? null;
		if (!isVoiceLike(channel)) { await interaction.reply({ content: 'Specify a voice channel or join one.', ephemeral: true }); return; }
		const anchored = fixer.isAnchored(guildId, channel.id);
		const endpoint = fixer.getEndpoint(guildId, channel.id) ?? 'n/a';
		await interaction.reply({ content: `Channel <#${channel.id}> – anchored: ${anchored ? 'yes' : 'no'}, endpoint: ${endpoint}. Use /fix to reseed if needed.`, ephemeral: true });
		return;
	}
}


