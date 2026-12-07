const { SlashCommandBuilder } = require('discord.js');

module.exports = {
data: new SlashCommandBuilder().setName('support').setDescription('Open a support ticket'),
  async execute(interaction) {
    await interaction.reply({ 
      content: '🎫 Please create a ticket in the support channel or contact staff directly.', 
      ephemeral: true 
    });
  }
};

