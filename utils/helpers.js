const { EmbedBuilder } = require('discord.js');

function createEmbed(title, description, color, client) {
  return new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color || client.config.colors.primary)
.setTimestamp();
}

function logAction(client, type, userId, staffId, data) {
  client.db.prepare(
    'INSERT INTO logs (type, user_id, staff_id, data) VALUES (?, ?, ?, ?)'
  ).run(type, userId || null, staffId || null, JSON.stringify(data || {}));
}

function ensureUser(client, userId) {
  client.db.prepare('INSERT OR IGNORE INTO users (user_id) VALUES (?)').run(userId);
}

module.exports = { createEmbed, logAction, ensureUser };

