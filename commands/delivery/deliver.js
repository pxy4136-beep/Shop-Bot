const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { deliverOrder } = require('../../utils/delivery');
module.exports = {
data: new SlashCommandBuilder().setName('deliver').setDescription('Manually deliver an order').setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addStringOption(o => o.setName('order').setDescription('Order ID').setRequired(true)),
  async execute(interaction, client) {
    const orderId = interaction.options.getString('order').toUpperCase();
    const success = await deliverOrder(client, orderId);
    await interaction.reply({ content: success ? `✅ Order \`${orderId}\` delivered.` : `❌ Could not deliver \`${orderId}\`.`, ephemeral: true });
  }
};

