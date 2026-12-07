const { SlashCommandBuilder } = require('discord.js');
const { deliverOrder } = require('../../utils/delivery');

module.exports = {
  data: new SlashCommandBuilder().setName('checkpayment').setDescription('Check payment status / manually confirm').addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
const orderId = interaction.options.getString('order').toUpperCase();
    const order = client.db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) return interaction.reply({ content: '❌ Order not found.', ephemeral: true });
    if (order.status === 'delivered') return interaction.reply({ content: '✅ Already delivered.', ephemeral: true });
    if (order.status === 'paid') { await deliverOrder(client, orderId); return interaction.reply({ content: '✅ Payment confirmed & delivered.', ephemeral: true }); }
    if (interaction.memberPermissions?.has('Administrator')) {
      client.db.prepare(`UPDATE orders SET status = 'paid', paid_at = CURRENT_TIMESTAMP WHERE id = ?`).run(orderId);
      await deliverOrder(client, orderId);
      return interaction.reply({ content: `✅ Order \`${orderId}\` marked as paid and delivered.`, ephemeral: true });
    }
    await interaction.reply({ content: `Current status: **${order.status}**\nWaiting for payment confirmation.`, ephemeral: true });
  }
};

