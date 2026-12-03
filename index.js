require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder
} = require('discord.js');

const config = require('./config.json');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

process.on('unhandledRejection', error => {
  console.error('Unhandled promise rejection:', error);
});

process.on('uncaughtException', error => {
  console.error('Uncaught exception:', error);
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async message => {
  try {
    
    if (message.author.bot) return;

    
    const channelConfig = config.channels[message.channel.id];

    
    if (!channelConfig) return;

   
    await message.delete().catch(error => {
      console.error('Failed to delete message:', error);
    });

 
    const embed = new EmbedBuilder()
      .setColor(0xd4d4d4)
      .setAuthor({
        name: message.author.tag,
        iconURL: message.author.displayAvatarURL({
          extension: 'png',
          size: 256
        })
      })
      .setThumbnail(
        message.author.displayAvatarURL({
          extension: 'png',
          size: 256
        })
      )
      .setDescription(message.content || '\u200B')
      .setTimestamp();

    
    const attachment = message.attachments.first();

  
    if (
      attachment &&
      attachment.contentType &&
      attachment.contentType.startsWith('image/')
    ) {
      embed.setImage(attachment.url);
    }

    
    const sentMessage = await message.channel.send({
      embeds: [embed]
    });

    
    if (Array.isArray(channelConfig.reactions)) {
      for (const emoji of channelConfig.reactions) {
        await sentMessage.react(emoji).catch(error => {
          console.error(`Failed to react with ${emoji}:`, error);
        });
      }
    }

    
    if (channelConfig.reply) {
      await message.channel.send(channelConfig.reply).catch(error => {
        console.error('Failed to send channel reply:', error);
      });
    }

  } catch (error) {
    console.error('Error handling message:', error);
  }
});

if (!process.env.DISCORD_TOKEN) {
  throw new Error('DISCORD_TOKEN is missing from .env');
}


client.login(process.env.DISCORD_TOKEN);
