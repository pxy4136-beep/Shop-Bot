const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
module.exports={data:new SlashCommandBuilder().setName('sellerpayouts').setDescription('View payouts').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),async execute(interaction){await interaction.reply({content:'Payout tracking can be expanded with a dedicated table later.',ephemeral:true});}};

