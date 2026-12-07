const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { ensureUser } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder().setName('balance').setDescription('Check your balance'),
  async execute(interaction, client) {
ensureUser(client, interaction.user.id);
    const user = client.db.prepare('SELECT * FROM users WHERE user_id = ?').get(interaction.user.id);

    const embed = new EmbedBuilder()
      .setTitle('💰 Your Balance')
      .addFields(
        { name: 'Available', value: `${client.config.currencySymbol}${user.balance.toFixed(2)}`, inline: true },
        { name: 'Total Spent', value: `${client.config.currencySymbol}${user.total_spent.toFixed(2)}`, inline: true },
        { name: 'Orders', value: String(user.orders_count), inline: true }
      )
      .setColor(client.config.colors.success);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

