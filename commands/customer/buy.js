const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { v4: uuidv4 } = require('uuid');
const { ensureUser } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('buy')
    .setDescription('Start a purchase')
    .addStringOption(o => o.setName('product').setDescription('Product name').setRequired(true)),
  async execute(interaction, client) {
const name = interaction.options.getString('product');
    const product = client.db.prepare('SELECT * FROM products WHERE name LIKE ? AND active = 1').get(`%${name}%`);
    if (!product) return interaction.reply({ content: '❌ Product not found.', ephemeral: true });
    if (product.stock < 1) return interaction.reply({ content: '❌ Out of stock.', ephemeral: true });

    const orderId = client.config.orderPrefix + uuidv4().slice(0, 8).toUpperCase();
    const expires = new Date(Date.now() + client.config.paymentTimeoutMinutes * 60000).toISOString();

    client.db.prepare(`
      INSERT INTO orders (id, user_id, product_id, product_name, price, quantity, status, expires_at)
      VALUES (?, ?, ?, ?, ?, 1, 'pending', ?)
    `).run(orderId, interaction.user.id, product.id, product.name, product.price, expires);

    ensureUser(client, interaction.user.id);

    const embed = new EmbedBuilder()
      .setTitle('🛒 Order Created')
      .setDescription(`**Order ID:** \`${orderId}\`\n**Product:** ${product.name}\n**Price:** ${client.config.currencySymbol}${product.price}\n\nUse \`/pay ${orderId}\``)
      .setColor(client.config.colors.success);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

