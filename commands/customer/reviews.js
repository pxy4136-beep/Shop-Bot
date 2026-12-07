const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('reviews').setDescription('View customer reviews'),
  async execute(interaction, client) {
const reviews = client.db.prepare('SELECT * FROM reviews ORDER BY created_at DESC LIMIT 10').all();
    if (!reviews.length) return interaction.reply({ content: 'No reviews yet.', ephemeral: true });

    const embed = new EmbedBuilder().setTitle('⭐ Customer Reviews').setColor(client.config.colors.info);
    let desc = '';
    for (const r of reviews) {
      desc += `**${r.product_name}** — ${'⭐'.repeat(r.rating)}\n${r.comment || '*No comment*'}\n\n`;
    }
    embed.setDescription(desc);
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};

