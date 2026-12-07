const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
module.exports={data:new SlashCommandBuilder().setName('antiscam').setDescription('Configure scam protection').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),async execute(interaction){await interaction.reply({content:'Anti-scam protection (duplicate order detection, amount verification, flagging) is partially implemented in the core system.',ephemeral:true});}};

