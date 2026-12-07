const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('payment-methods').setDescription('Show accepted payment methods'),
async execute(interaction, client) {
    const methods = client.config.paymentMethods || [];
    const embed = new EmbedBuilder().setTitle('💳 Accepted Payment Methods')
      .setDescription(methods.map(m => `• **${m.name}**\n\`${m.address || 'Account Balance'}\``).join('\n\n') || 'No methods configured.')
      .setColor(client.config.colors.primary);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

