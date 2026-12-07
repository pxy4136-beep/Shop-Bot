const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('pay').setDescription('Display payment instructions').addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
const orderId = interaction.options.getString('order').toUpperCase();
    const order = client.db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, interaction.user.id);
    if (!order) return interaction.reply({ content: '❌ Order not found.', ephemeral: true });
    if (order.status !== 'pending') return interaction.reply({ content: `Order is already ${order.status}.`, ephemeral: true });
    const methods = (client.config.paymentMethods || []).map(m => `• **${m.name}**: \`${m.address || 'Balance'}\``).join('\n');
    const embed = new EmbedBuilder().setTitle(`💳 Payment Instructions • ${orderId}`)
      .setDescription(`**Product:** ${order.product_name}\n**Amount:** ${client.config.currencySymbol}${order.price}\n\n**Accepted Methods:**\n${methods}\n\nAfter sending payment use \`/checkpayment ${orderId}\``)
      .setColor(client.config.colors.info);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

