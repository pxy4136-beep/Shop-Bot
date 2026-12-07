const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('stock').setDescription('Show current stock'),
  async execute(interaction, client) {
    const products = client.db.prepare('SELECT name, stock, price, category FROM products WHERE active = 1 ORDER BY category, name').all();
    if (!products.length) return interaction.reply({ content: 'No products available.', ephemeral: true });
const embed = new EmbedBuilder().setTitle('📦 Current Stock').setColor(client.config.colors.info);
    let desc = '';
    let lastCat = '';
    for (const p of products) {
      if (p.category !== lastCat) {
        lastCat = p.category;
        desc += `\n**${lastCat}**\n`;
      }
      desc += `• **${p.name}** — ${client.config.currencySymbol}${p.price} | Stock: **${p.stock}**\n`;
    }
    embed.setDescription(desc.slice(0, 4090));
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

