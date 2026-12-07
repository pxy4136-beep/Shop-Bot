const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('product')
    .setDescription('View product details')
    .addStringOption(o => o.setName('name').setDescription('Product name').setRequired(true)),
  async execute(interaction, client) {
const name = interaction.options.getString('name');
    const product = client.db.prepare('SELECT * FROM products WHERE name LIKE ? AND active = 1').get(`%${name}%`);
    if (!product) return interaction.reply({ content: '❌ Product not found.', ephemeral: true });

    const embed = new EmbedBuilder()
      .setTitle(product.name)
      .setDescription(product.description || '*No description*')
      .addFields(
        { name: 'Price', value: `${client.config.currencySymbol}${product.price}`, inline: true },
        { name: 'Stock', value: String(product.stock), inline: true },
        { name: 'Category', value: product.category, inline: true }
      )
      .setColor(client.config.colors.primary);
    if (product.thumbnail) embed.setThumbnail(product.thumbnail);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

