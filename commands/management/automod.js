const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
module.exports={data:new SlashCommandBuilder().setName('automod').setDescription('Configure moderation').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),async execute(interaction){await interaction.reply({content:'Auto-mod features can be expanded here (cooldowns, rate limits, etc.).',ephemeral:true});}};

