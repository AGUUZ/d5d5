const { EmbedBuilder } = require("discord.js");
const embedColor = require("../../../config.json").embedColor;

module.exports = async (client, queue) => {
  const textChannel = queue.metadata?.channel;

  // Check if 247 mode is enabled for this guild
  try {
    const getTwoFourSevenMode = require("../../commands/music/247").getTwoFourSevenMode;
    const twoFourSevenMode = getTwoFourSevenMode();
    const guildId = queue.guild?.id;
    
    if (twoFourSevenMode.get(guildId)?.enabled) {
      // 247 mode is enabled, don't leave and send different message
      if (textChannel) {
        await textChannel.send({
          embeds: [
            new EmbedBuilder()
              .setColor(embedColor)
              .setDescription("🔄 **24/7 Mode Active** - Channel is empty but I'm staying connected!"),
          ],
        });
      }
      return; // Don't proceed with leaving
    }
  } catch (error) {
    console.warn("Error checking 247 mode status:", error);
  }

  // Normal behavior - leave when channel is empty
  if (textChannel) {
    await textChannel.send({
      embeds: [
        new EmbedBuilder()
          .setColor(embedColor)
          .setDescription("👋 The channel is empty, I'm leaving..."),
      ],
    });
  } else {
    console.warn("No text channel found in queue metadata.");
  }
};
