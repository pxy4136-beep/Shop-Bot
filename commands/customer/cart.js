const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('cart').setDescription('View your cart'),
  async execute(interaction, client) {
    const row = client.db.prepare('SELECT items FROM carts WHERE user_id = ?').get(interaction.user.id);
const items = row ? JSON.parse(row.items || '[]') : [];
    if (!items.length) return interaction.reply({ content: 'Your cart is empty.', ephemeral: true });

    const embed = new EmbedBuilder().setTitle('🛒 Your Cart').setColor(client.config.colors.primary);
    let total = 0;
    let desc = '';
    for (const item of items) {
      desc += `• ${item.name} x${item.qty} — ${client.config.currencySymbol}${(item.price * item.qty).toFixed(2)}\n`;
      total += item.price * item.qty;
    }
    embed.setDescription(desc + `\n**Total:** ${client.config.currencySymbol}${total.toFixed(2)}`);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

