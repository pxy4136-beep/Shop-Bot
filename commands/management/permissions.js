const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
module.exports={data:new SlashCommandBuilder().setName('permissions').setDescription('Configure staff permissions').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),async execute(interaction){await interaction.reply({content:'Staff permissions are currently controlled by Discord Administrator permission. You can expand this later.',ephemeral:true});}};

