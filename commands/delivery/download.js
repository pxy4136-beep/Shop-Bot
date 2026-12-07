const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('download').setDescription('Retrieve digital delivery').addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true)),
async execute(interaction, client) {
    const orderId = interaction.options.getString('order').toUpperCase();
    const order = client.db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ? AND status = ?').get(orderId, interaction.user.id, 'delivered');
    if (!order) return interaction.reply({ content: '❌ Delivered order not found.', ephemeral: true });
    const product = client.db.prepare('SELECT * FROM products WHERE id = ?').get(order.product_id);
    await interaction.reply({ content: `**Your delivery for ${order.product_name}:**\n\`\`\`\n${product?.delivery_data || 'Contact support'}\n\`\`\``, ephemeral: true });
  }
};

