const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('redeliver').setDescription('Resend purchased product').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
    const orderId = interaction.options.getString('order').toUpperCase();
const order = client.db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) return interaction.reply({ content: '❌ Order not found.', ephemeral: true });
    const product = client.db.prepare('SELECT * FROM products WHERE id = ?').get(order.product_id);
    try {
      const user = await client.users.fetch(order.user_id);
      const embed = new EmbedBuilder().setTitle('📦 Redelivery').setDescription(`**Order:** \`${order.id}\`\n**Product:** ${order.product_name}\n\n\`\`\`\n${product?.delivery_data || 'Contact support'}\n\`\`\``).setColor(client.config.colors.info);
      await user.send({ embeds: [embed] });
      await interaction.reply({ content: '✅ Redelivered successfully.', ephemeral: true });
    } catch { await interaction.reply({ content: '❌ Could not DM the user.', ephemeral: true }); }
  }
};

