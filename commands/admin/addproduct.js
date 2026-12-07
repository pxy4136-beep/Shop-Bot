const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('addproduct').setDescription('Add a new product').setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(o => o.setName('name').setRequired(true).setDescription('Name')).addNumberOption(o => o.setName('price').setRequired(true).setDescription('Price'))
.addStringOption(o => o.setName('category').setRequired(true).setDescription('Category')).addIntegerOption(o => o.setName('stock').setRequired(true).setDescription('Stock'))
    .addStringOption(o => o.setName('description').setDescription('Description')).addStringOption(o => o.setName('delivery').setDescription('What to deliver')),
  async execute(interaction, client) {
    const name=interaction.options.getString('name'), price=interaction.options.getNumber('price'), category=interaction.options.getString('category').toUpperCase(), stock=interaction.options.getInteger('stock'), description=interaction.options.getString('description')||'', delivery=interaction.options.getString('delivery')||'';
    try { client.db.prepare(`INSERT INTO products (name, price, category, stock, description, delivery_data) VALUES (?, ?, ?, ?, ?, ?)`).run(name,price,category,stock,description,delivery); await interaction.reply({content:`✅ **${name}** added | Price: ${client.config.currencySymbol}${price} | Stock: ${stock}`,ephemeral:true}); }
    catch { await interaction.reply({content:'❌ Failed (name may already exist).',ephemeral:true}); }
  }
};

