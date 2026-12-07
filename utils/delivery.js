const { EmbedBuilder } = require('discord.js');

async function deliverOrder(client, orderId) {
  const order = client.db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order || order.status === 'delivered') return false;

  const product = client.db.prepare('SELECT * FROM products WHERE id = ?').get(order.product_id);

  if (product) {
    client.db.prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?')
      .run(order.quantity, product.id, order.quantity);
  }

  client.db.prepare(`
    UPDATE orders 
    SET status = 'delivered', 
delivered_at = CURRENT_TIMESTAMP,
        paid_at = COALESCE(paid_at, CURRENT_TIMESTAMP)
    WHERE id = ?
  `).run(orderId);

  client.db.prepare(`
    UPDATE users 
    SET total_spent = total_spent + ?, 
        orders_count = orders_count + 1 
    WHERE user_id = ?
  `).run(order.price * order.quantity, order.user_id);

  try {
    const user = await client.users.fetch(order.user_id);
    const embed = new EmbedBuilder()
      .setTitle('✅ Order Delivered')
      .setDescription(
        `**Order ID:** \`${order.id}\`\n` +
        `**Product:** ${order.product_name}\n\n` +
        `**Your delivery:**\n\`\`\`\n${product?.delivery_data || 'Please contact support'}\n\`\`\``
      )
      .setColor(client.config.colors.success)
      .setTimestamp();

    await user.send({ embeds: [embed] });
  } catch (err) {
    console.log(`[Delivery] Could not DM user ${order.user_id}`);
  }

  return true;
}

module.exports = { deliverOrder };

