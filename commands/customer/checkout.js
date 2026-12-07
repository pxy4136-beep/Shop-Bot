const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('checkout').setDescription('Create payment from cart'),
  async execute(interaction) {
    await interaction.reply({ content: 'Cart system is simplified. Please use `/buy` or the shop buttons for now.', ephemeral: true });
  }
};

