const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('deliverylog').setDescription('Staff view of delivery history').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
    const orderId = interaction.options.getString('order').toUpperCase();
const order = client.db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) return interaction.reply({ content: '❌ Order not found.', ephemeral: true });
    const embed = new EmbedBuilder().setTitle(`Delivery Log • ${order.id}`).addFields(
      { name: 'User', value: `<@${order.user_id}>`, inline: true }, { name: 'Product', value: order.product_name, inline: true },
      { name: 'Status', value: order.status, inline: true }, { name: 'Paid At', value: order.paid_at || 'N/A', inline: true },
      { name: 'Delivered At', value: order.delivered_at || 'N/A', inline: true }
    ).setColor(client.config.colors.info);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

