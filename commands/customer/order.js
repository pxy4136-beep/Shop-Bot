const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('order')
    .setDescription('Check order status')
    .addStringOption(o => o.setName('id').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
    const orderId = interaction.options.getString('id').toUpperCase();
const order = client.db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) return interaction.reply({ content: '❌ Order not found.', ephemeral: true });
    if (order.user_id !== interaction.user.id && !interaction.memberPermissions?.has('Administrator')) {
      return interaction.reply({ content: '❌ Not your order.', ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle(`Order ${order.id}`)
      .addFields(
        { name: 'Product', value: order.product_name, inline: true },
        { name: 'Price', value: `${client.config.currencySymbol}${order.price}`, inline: true },
        { name: 'Status', value: order.status.toUpperCase(), inline: true },
        { name: 'Created', value: ``, inline: true }
      )
      .setColor(client.config.colors.primary);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

