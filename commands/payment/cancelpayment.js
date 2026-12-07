const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
data: new SlashCommandBuilder().setName('cancelpayment').setDescription('Cancel unpaid payment').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
    const orderId = interaction.options.getString('order').toUpperCase();
    client.db.prepare(`UPDATE orders SET status = 'cancelled' WHERE id = ? AND status = 'pending'`).run(orderId);
    await interaction.reply({ content: `✅ Payment cancelled for \`${orderId}\`.`, ephemeral: true });
  }
};

