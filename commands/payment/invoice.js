const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('invoice').setDescription('View invoice').addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
const orderId = interaction.options.getString('order').toUpperCase();
    const order = client.db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) return interaction.reply({ content: '❌ Order not found.', ephemeral: true });
    const embed = new EmbedBuilder().setTitle(`🧾 Invoice • ${order.id}`).addFields(
      { name: 'Product', value: order.product_name, inline: true },
      { name: 'Amount', value: `${client.config.currencySymbol}${order.price}`, inline: true },
      { name: 'Status', value: order.status, inline: true },
      { name: 'Created', value: order.created_at, inline: true }
    ).setColor(client.config.colors.primary);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

