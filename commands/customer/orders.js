const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('orders').setDescription('View your previous orders'),
  async execute(interaction, client) {
const orders = client.db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 15').all(interaction.user.id);
    if (!orders.length) return interaction.reply({ content: 'You have no orders.', ephemeral: true });

    const embed = new EmbedBuilder().setTitle('📜 Your Orders').setColor(client.config.colors.info);
    let desc = '';
    for (const o of orders) {
      desc += `**${o.id}** — ${o.product_name}\n${client.config.currencySymbol}${o.price} | \`${o.status}\`\n\n`;
    }
    embed.setDescription(desc);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

