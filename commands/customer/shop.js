const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('shop').setDescription('Browse the shop by category'),
  async execute(interaction, client) {
    const categories = client.config.categories;
    const embed = new EmbedBuilder()
.setTitle('🛍️ Shop')
      .setDescription('Select a category below.')
      .setColor(client.config.colors.primary);

    const rows = [];
    let row = new ActionRowBuilder();
    categories.forEach((cat, i) => {
      row.addComponents(new ButtonBuilder().setCustomId(`shop_category_${cat}`).setLabel(cat).setStyle(ButtonStyle.Primary));
      if ((i + 1) % 3 === 0 || i === categories.length - 1) {
        rows.push(row);
        row = new ActionRowBuilder();
      }
    });
    await interaction.reply({ embeds: [embed], components: rows, ephemeral: true });
  }
};

