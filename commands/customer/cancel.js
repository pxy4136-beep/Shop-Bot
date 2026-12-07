const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cancel')
.setDescription('Cancel current pending order')
    .addStringOption(o => o.setName('id').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
    const orderId = interaction.options.getString('id').toUpperCase();
    const order = client.db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, interaction.user.id);
    if (!order) return interaction.reply({ content: '❌ Order not found.', ephemeral: true });
    if (order.status !== 'pending') return interaction.reply({ content: '❌ Only pending orders can be cancelled.', ephemeral: true });

    client.db.prepare(`UPDATE orders SET status = 'cancelled' WHERE id = ?`).run(orderId);
    await interaction.reply({ content: `✅ Order \`${orderId}\` cancelled.`, ephemeral: true });
  }
};

