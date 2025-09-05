const { useMainPlayer } = require("discord-player");
const { EmbedBuilder } = require("discord.js");
const embedColor = require("../../../config.json").embedColor;

module.exports = async (client, oldState, newState) => {
  // Import 247 mode state
  const getTwoFourSevenMode = require("../../commands/music/247").getTwoFourSevenMode;
  const twoFourSevenMode = getTwoFourSevenMode();
  
  const player = useMainPlayer();
  
  // Check if the bot left a voice channel
  if (oldState.member?.id === client.user.id && oldState.channel && !newState.channel) {
    const guildId = oldState.guild.id;
    const twoFourSevenData = twoFourSevenMode.get(guildId);
    
    if (twoFourSevenData?.enabled) {
      // Bot was disconnected but 247 mode is enabled - reconnect
      setTimeout(async () => {
        try {
          const guild = client.guilds.cache.get(guildId);
          const voiceChannel = guild?.channels.cache.get(twoFourSevenData.voiceChannelId);
          const textChannel = guild?.channels.cache.get(twoFourSevenData.textChannelId);
          
          if (voiceChannel && textChannel) {
            // Check if voice channel still exists and bot has permissions
            const botMember = guild.members.me;
            if (botMember?.permissionsIn(voiceChannel).has(["Connect", "Speak"])) {
              
              // Get current queue to preserve it
              const queue = player.nodes.get(guildId);
              let savedTracks = [];
              let wasPlaying = false;
              let currentTrack = null;
              
              if (queue) {
                wasPlaying = queue.node.isPlaying();
                currentTrack = queue.currentTrack;
                savedTracks = [...queue.tracks];
              }
              
              // Rejoin the voice channel
              await player.play(voiceChannel, "https://www.youtube.com/watch?v=dQw4w9WgXcQ", {
                nodeOptions: {
                  metadata: { 
                    channel: textChannel,
                    twoFourSeven: true
                  },
                  volume: queue?.node.volume || 50,
                  leaveOnEmpty: false,
                  leaveOnEmptyCooldown: 0,
                  leaveOnEnd: false,
                  leaveOnEndCooldown: 0
                },
              });
              
              // Restore queue after rejoining
              setTimeout(async () => {
                const newQueue = player.nodes.get(guildId);
                if (newQueue) {
                  // Remove dummy track
                  newQueue.clear();
                  
                  // Restore previous tracks if any
                  if (currentTrack && wasPlaying) {
                    // Re-add the current track that was playing
                    try {
                      const result = await player.play(voiceChannel, currentTrack.url, {
                        nodeOptions: {
                          metadata: { 
                            channel: textChannel,
                            twoFourSeven: true
                          },
                          volume: queue?.node.volume || 50,
                          leaveOnEmpty: false,
                          leaveOnEmptyCooldown: 0,
                          leaveOnEnd: false,
                          leaveOnEndCooldown: 0
                        },
                      });
                      
                      // Re-add saved tracks to queue
                      for (const track of savedTracks) {
                        newQueue.addTrack(track);
                      }
                      
                    } catch (error) {
                      console.error("Error restoring current track:", error);
                    }
                  } else if (savedTracks.length > 0) {
                    // No current track but had queued tracks
                    try {
                      const result = await player.play(voiceChannel, savedTracks[0].url, {
                        nodeOptions: {
                          metadata: { 
                            channel: textChannel,
                            twoFourSeven: true
                          },
                          volume: queue?.node.volume || 50,
                          leaveOnEmpty: false,
                          leaveOnEmptyCooldown: 0,
                          leaveOnEnd: false,
                          leaveOnEndCooldown: 0
                        },
                      });
                      
                      // Add remaining tracks
                      for (let i = 1; i < savedTracks.length; i++) {
                        newQueue.addTrack(savedTracks[i]);
                      }
                      
                    } catch (error) {
                      console.error("Error restoring queued tracks:", error);
                    }
                  }
                }
              }, 1500);
              
              // Send reconnection message
              const embed = new EmbedBuilder()
                .setColor(embedColor)
                .setDescription(
                  `🔄 **24/7 Auto-Reconnect**\n` +
                  `✅ Reconnected to **${voiceChannel.name}**\n` +
                  `${savedTracks.length > 0 || currentTrack ? '🎵 Queue restored and ready to resume' : '⏸️ Ready to play music'}`
                );
              
              await textChannel.send({ embeds: [embed] });
              
            } else {
              // No permission to rejoin, disable 247 mode
              twoFourSevenMode.delete(guildId);
              
              if (textChannel) {
                const embed = new EmbedBuilder()
                  .setColor(embedColor)
                  .setDescription(
                    `❌ **24/7 Mode Disabled**\n` +
                    `No permission to reconnect to **${voiceChannel.name}**`
                  );
                
                await textChannel.send({ embeds: [embed] });
              }
            }
          } else {
            // Channel not found, disable 247 mode
            twoFourSevenMode.delete(guildId);
          }
        } catch (error) {
          console.error("Error in 247 reconnect:", error);
          
          // Disable 247 mode on error
          twoFourSevenMode.delete(guildId);
          
          const guild = client.guilds.cache.get(guildId);
          const textChannel = guild?.channels.cache.get(twoFourSevenData.textChannelId);
          
          if (textChannel) {
            const embed = new EmbedBuilder()
              .setColor(embedColor)
              .setDescription(
                `❌ **24/7 Auto-Reconnect Failed**\n` +
                `24/7 mode has been disabled due to an error.`
              );
            
            await textChannel.send({ embeds: [embed] });
          }
        }
      }, 2000); // Wait 2 seconds before attempting reconnect
    }
  }
};