const { SlashCommandBuilder } = require('discord.js');
const { ensureUser } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('redeem')
    .setDescription('Redeem a gift/product code')
    .addStringOption(o => o.setName('code').setDescription('Code').setRequired(true)),
async execute(interaction, client) {
    const code = interaction.options.getString('code').toUpperCase();
    const voucher = client.db.prepare('SELECT * FROM vouchers WHERE code = ?').get(code);
    if (!voucher) return interaction.reply({ content: '❌ Invalid code.', ephemeral: true });
    if (voucher.used_by) return interaction.reply({ content: '❌ Code already used.', ephemeral: true });

    ensureUser(client, interaction.user.id);

    if (voucher.type === 'balance') {
      client.db.prepare('UPDATE users SET balance = balance + ? WHERE user_id = ?').run(parseFloat(voucher.value), interaction.user.id);
      client.db.prepare('UPDATE vouchers SET used_by = ?, used_at = CURRENT_TIMESTAMP WHERE code = ?').run(interaction.user.id, code);
      return interaction.reply({ content: `✅ Redeemed! +${client.config.currencySymbol}${voucher.value} added to your balance.`, ephemeral: true });
    }

    await interaction.reply({ content: 'Code type not fully implemented yet.', ephemeral: true });
  }
};

