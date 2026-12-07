const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
module.exports={data:new SlashCommandBuilder().setName('restore').setDescription('Restore configuration').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),async execute(interaction){await interaction.reply({content:'Restore feature: place a backup JSON and load it manually for now.',ephemeral:true});}};

