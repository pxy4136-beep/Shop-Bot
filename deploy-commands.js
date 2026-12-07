const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('./config.json');

const commands = [];
const folders = ['customer', 'payment', 'delivery', 'admin', 'management', 'seller'];

for (const folder of folders) {
  const dir = path.join(__dirname, 'commands', folder);
if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const cmd = require(`./commands/${folder}/${file}`);
    if (cmd.data) commands.push(cmd.data.toJSON());
  }
}

const rest = new REST({ version: '10' }).setToken(config.token);

(async () => {
  try {
    console.log(`Deploying ${commands.length} commands...`);
    await rest.put(
      Routes.applicationGuildCommands(config.clientId, config.guildId),
      { body: commands }
    );
    console.log('✅ All commands deployed successfully!');
  } catch (error) {
    console.error(error);
  }
})();

