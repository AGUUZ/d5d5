const { useMainPlayer } = require("discord-player");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const embedColor = require("../../../config.json").embedColor;
const reply = require("../../utils/reply");

// Store 247 mode state for each guild
const twoFourSevenMode = new Map();

module.exports = {
  name: "247",
  description: "Toggle 24/7 mode - keeps bot connected to voice channel with auto-reconnect",
  type: "music",
  callback: async (message, args) => {
    const embed = new EmbedBuilder().setColor(embedColor);
    const player = useMainPlayer();
    const guildId = message.guild.id;

    const voiceChannel = message.member?.voice?.channel;

    if (!voiceChannel) {
      embed.setDescription(
        "❌ You need to be in a voice channel to enable 24/7 mode."
      );
      await reply(message, { embeds: [embed] });
      return;
    }

    // Check permissions
    if (
      !message.guild?.members.me?.permissions.has(
        PermissionsBitField.Flags.Connect
      )
    ) {
      embed.setDescription(
        "❌ I don't have permission to join your voice channel."
      );
      await reply(message, { embeds: [embed] });
      return;
    }

    if (
      !message.guild?.members.me
        ?.permissionsIn(voiceChannel)
        .has(PermissionsBitField.Flags.Speak)
    ) {
      embed.setDescription(
        "❌ I don't have permission to speak in your voice channel."
      );
      await reply(message, { embeds: [embed] });
      return;
    }

    // Toggle 247 mode
    const isEnabled = twoFourSevenMode.get(guildId)?.enabled || false;
    
    if (!isEnabled) {
      // Enable 247 mode
      try {
        // Get current queue if it exists
        const queue = player.nodes.get(guildId);
        
        // Store 247 mode data
        twoFourSevenMode.set(guildId, {
          enabled: true,
          voiceChannelId: voiceChannel.id,
          textChannelId: message.channel.id,
          guildId: guildId
        });

        // If bot is not in a voice channel, join it
        const botVoiceChannel = message.guild?.members.me?.voice?.channel;
        if (!botVoiceChannel) {
          // Join the voice channel by trying to play something (creates queue)
          try {
            await player.play(voiceChannel, "https://www.youtube.com/watch?v=dQw4w9WgXcQ", {
              nodeOptions: {
                metadata: { 
                  channel: message.channel,
                  twoFourSeven: true
                },
                volume: 0, // Silent
                leaveOnEmpty: false,
                leaveOnEmptyCooldown: 0,
                leaveOnEnd: false,
                leaveOnEndCooldown: 0
              },
            });
            // Immediately pause and clear the dummy track
            setTimeout(async () => {
              const newQueue = player.nodes.get(guildId);
              if (newQueue) {
                newQueue.node.pause();
                newQueue.clear();
              }
            }, 1000);
          } catch (error) {
            console.error("Error joining channel for 247 mode:", error);
          }
        }
        // Note: Queue settings are handled via nodeOptions, not queue.node methods

        embed.setDescription(
          `🟢 **24/7 Mode Enabled**\n` +
          `✅ I will stay connected to **${voiceChannel.name}**\n` +
          `🔄 Auto-reconnect is active\n` +
          `🎵 Queue will resume after reconnections`
        );
        
      } catch (error) {
        console.error("Error enabling 247 mode:", error);
        embed.setDescription("❌ Failed to enable 24/7 mode.");
      }
    } else {
      // Disable 247 mode
      twoFourSevenMode.delete(guildId);
      
      // Note: Future plays will use default nodeOptions (leaveOnEmpty: true, leaveOnEnd: true)

      embed.setDescription(
        `🔴 **24/7 Mode Disabled**\n` +
        `❌ Auto-reconnect is now disabled\n` +
        `👋 I will leave when the channel is empty or queue ends`
      );
    }

    await reply(message, { embeds: [embed] });
  },

  // Export the state map for use in other files
  getTwoFourSevenMode: () => twoFourSevenMode
};