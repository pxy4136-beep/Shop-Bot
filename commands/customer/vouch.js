const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vouch')
    .setDescription('Leave a vouch after purchase')
    .addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true))
.addIntegerOption(o => o.setName('rating').setDescription('1-5').setRequired(true).setMinValue(1).setMaxValue(5))
    .addStringOption(o => o.setName('comment').setDescription('Your review')),
  async execute(interaction, client) {
    const orderId = interaction.options.getString('order').toUpperCase();
    const rating = interaction.options.getInteger('rating');
    const comment = interaction.options.getString('comment') || '';

    const order = client.db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ? AND status = ?').get(orderId, interaction.user.id, 'delivered');
    if (!order) return interaction.reply({ content: '❌ Valid delivered order not found.', ephemeral: true });

    client.db.prepare('INSERT INTO reviews (order_id, user_id, product_name, rating, comment) VALUES (?, ?, ?, ?, ?)')
      .run(orderId, interaction.user.id, order.product_name, rating, comment);

    await interaction.reply({ content: '✅ Thank you for your vouch!', ephemeral: true });
  }
};

