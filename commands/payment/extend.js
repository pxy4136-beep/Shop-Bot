const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
data: new SlashCommandBuilder().setName('extend').setDescription('Extend payment timer').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
    const orderId = interaction.options.getString('order').toUpperCase();
    const newExpiry = new Date(Date.now() + client.config.paymentTimeoutMinutes * 60000).toISOString();
    client.db.prepare(`UPDATE orders SET expires_at = ? WHERE id = ?`).run(newExpiry, orderId);
    await interaction.reply({ content: `✅ Payment timer extended for \`${orderId}\`.`, ephemeral: true });
  }
};

