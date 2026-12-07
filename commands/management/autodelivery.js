const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
module.exports={data:new SlashCommandBuilder().setName('autodelivery').setDescription('Enable/disable automatic delivery').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addBooleanOption(o=>o.setName('enabled').setRequired(true).setDescription('Enable?')),async execute(interaction,client){const enabled=interaction.options.getBoolean('enabled');client.config.autoDelivery=enabled;await interaction.reply({content:`✅ Auto delivery is now **${enabled?'enabled':'disabled'}**.`,ephemeral:true});}};

