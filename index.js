const {
  Client, GatewayIntentBits, Collection, Partials,
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  StringSelectMenuBuilder
} = require('discord.js');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const config = require('./config.json');
const db = require('./database');
const { deliverOrder } = require('./utils/delivery');
const { ensureUser, logAction } = require('./utils/helpers');

const client = new Client({
intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel, Partials.Message]
});

client.commands = new Collection();
client.config = config;
client.db = db;

const folders = ['customer', 'payment', 'delivery', 'admin', 'management', 'seller'];
for (const folder of folders) {
  const dir = path.join(__dirname, 'commands', folder);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const cmd = require(`./commands/${folder}/${file}`);
    if (cmd.data?.name) client.commands.set(cmd.data.name, cmd);
  }
}

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  console.log(`📦 Loaded ${client.commands.size} commands`);
  client.user.setActivity('🛒 /shop', { type: 3 });
});

client.on('interactionCreate', async interaction => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      const userRow = client.db.prepare('SELECT blacklisted FROM users WHERE user_id = ?').get(interaction.user.id);
      if (userRow?.blacklisted === 1 && !['unblacklist', 'userinfo', 'blacklist'].includes(interaction.commandName)) {
        return interaction.reply({ content: '❌ You are blacklisted from this shop.', ephemeral: true });
      }

      await command.execute(interaction, client);
      return;
    }

    if (interaction.isButton() || interaction.isStringSelectMenu()) {
      const id = interaction.customId;

      if (id.startsWith('shop_category_')) {
        const category = id.replace('shop_category_', '');
        const products = client.db.prepare(
          'SELECT * FROM products WHERE category = ? AND active = 1 AND stock > 0 ORDER BY name'
        ).all(category);

        if (!products.length) {
          return interaction.reply({ content: 'No products in this category right now.', ephemeral: true });
        }

        const menu = new StringSelectMenuBuilder()
          .setCustomId('shop_select_product')
          .setPlaceholder('Select a product')
          .addOptions(products.slice(0, 25).map(p => ({
            label: p.name.substring(0, 100),
            description: `${client.config.currencySymbol}${p.price} • Stock: ${p.stock}`.substring(0, 100),
            value: String(p.id)
          })));

        const embed = new EmbedBuilder()
          .setTitle(`🛍️ ${category}`)
          .setDescription('Choose a product from the menu below.')
          .setColor(client.config.colors.primary);

        return interaction.update({
          embeds: [embed],
          components: [new ActionRowBuilder().addComponents(menu)]
        });
      }

      if (id === 'shop_select_product') {
        const product = client.db.prepare('SELECT * FROM products WHERE id = ?').get(interaction.values[0]);
        if (!product) return interaction.reply({ content: 'Product not found.', ephemeral: true });

        const embed = new EmbedBuilder()
          .setTitle(product.name)
          .setDescription(product.description || '*No description*')
          .addFields(
            { name: '💰 Price', value: `${client.config.currencySymbol}${product.price}`, inline: true },
            { name: '📦 Stock', value: String(product.stock), inline: true },
            { name: '📁 Category', value: product.category, inline: true }
          )
          .setColor(client.config.colors.primary);

        if (product.thumbnail) embed.setThumbnail(product.thumbnail);

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`buy_now_${product.id}`).setLabel('🛒 Buy Now').setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId('shop_back').setLabel('← Back').setStyle(ButtonStyle.Secondary)
        );

        return interaction.update({ embeds: [embed], components: [row] });
      }

      if (id === 'shop_back') {
        const categories = client.config.categories;
        const embed = new EmbedBuilder()
          .setTitle('🛍️ Shop')
          .setDescription('Select a category below.')
          .setColor(client.config.colors.primary);

        const rows = [];
        let row = new ActionRowBuilder();
        categories.forEach((cat, i) => {
          row.addComponents(
            new ButtonBuilder().setCustomId(`shop_category_${cat}`).setLabel(cat).setStyle(ButtonStyle.Primary)
          );
          if ((i + 1) % 3 === 0 || i === categories.length - 1) {
            rows.push(row);
            row = new ActionRowBuilder();
          }
        });
        return interaction.update({ embeds: [embed], components: rows });
      }

      if (id.startsWith('buy_now_')) {
        const productId = id.replace('buy_now_', '');
        const product = client.db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
        if (!product || product.stock < 1) {
          return interaction.reply({ content: '❌ Out of stock.', ephemeral: true });
        }

        const orderId = client.config.orderPrefix + uuidv4().slice(0, 8).toUpperCase();
        const expires = new Date(Date.now() + client.config.paymentTimeoutMinutes * 60000).toISOString();

        client.db.prepare(`
          INSERT INTO orders (id, user_id, product_id, product_name, price, quantity, status, expires_at)
          VALUES (?, ?, ?, ?, ?, 1, 'pending', ?)
        `).run(orderId, interaction.user.id, product.id, product.name, product.price, expires);

        ensureUser(client, interaction.user.id);
        logAction(client, 'order_created', interaction.user.id, null, { orderId, product: product.name });

        const embed = new EmbedBuilder()
          .setTitle('🛒 Order Created')
          .setDescription(
            `**Order ID:** \`${orderId}\`\n` +
            `**Product:** ${product.name}\n` +
            `**Price:** ${client.config.currencySymbol}${product.price}\n\n` +
            `Click **Pay Now** or use \`/pay ${orderId}\``
          )
          .setColor(client.config.colors.success);

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`pay_btn_${orderId}`).setLabel('💳 Pay Now').setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId(`cancel_order_${orderId}`).setLabel('Cancel').setStyle(ButtonStyle.Danger)
        );

        return interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
      }

      if (id.startsWith('pay_btn_')) {
        const orderId = id.replace('pay_btn_', '');
        const order = client.db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, interaction.user.id);
        if (!order) return interaction.reply({ content: 'Order not found.', ephemeral: true });
        if (order.status !== 'pending') return interaction.reply({ content: `Order is already ${order.status}.`, ephemeral: true });

        const methods = (client.config.paymentMethods || []).map(m => 
          `• **${m.name}**: \`${m.address || 'Use account balance'}\``
        ).join('\n');

        const embed = new EmbedBuilder()
          .setTitle(`💳 Payment • ${orderId}`)
          .setDescription(
            `**Product:** ${order.product_name}\n` +
            `**Amount due:** ${client.config.currencySymbol}${order.price}\n\n` +
            `**Payment Methods:**\n${methods}\n\n` +
            `After payment use \`/checkpayment ${orderId}\``
          )
          .setColor(client.config.colors.info)
          .setFooter({ text: `Expires in ${client.config.paymentTimeoutMinutes} minutes` });

        return interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (id.startsWith('cancel_order_')) {
        const orderId = id.replace('cancel_order_', '');
        const order = client.db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, interaction.user.id);
        if (!order) return interaction.reply({ content: 'Order not found.', ephemeral: true });
        if (order.status !== 'pending') return interaction.reply({ content: 'Only pending orders can be cancelled.', ephemeral: true });

        client.db.prepare(`UPDATE orders SET status = 'cancelled' WHERE id = ?`).run(orderId);
        return interaction.reply({ content: `✅ Order \`${orderId}\` cancelled.`, ephemeral: true });
      }
    }
  } catch (err) {
    console.error(err);
    const reply = { content: '❌ An error occurred.', ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(reply).catch(() => {});
    else await interaction.reply(reply).catch(() => {});
  }
});

client.login(config.token);

