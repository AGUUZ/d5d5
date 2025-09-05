# Overview

ZenekBot is a Discord music bot built with discord.js and discord-player that provides music streaming capabilities for Discord servers. The bot allows users to play music from various sources (primarily YouTube) in voice channels with features like queue management, playlist controls, and 24/7 mode for continuous operation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Bot Framework
- **Discord.js v14**: Core Discord API interaction library
- **Discord-player v7**: Music playback engine with queue management
- **YouTube Extractor**: Primary music source integration via discord-player-youtubei

## Command System
- **Prefix-based commands**: Uses configurable prefixes (default: "zenek")
- **Modular command structure**: Commands organized by category (music, settings, other)
- **Event-driven architecture**: Separate handlers for Discord events and player events
- **Command discovery**: Dynamic command loading from filesystem

## Music Engine Architecture
- **Player instance**: Single discord-player instance attached to client
- **Guild-based queues**: Individual music queues per Discord server
- **Track caching**: Temporary solution for current track metadata storage
- **Context-aware execution**: Music commands run within player context

## File Organization
- `src/commands/`: Command modules organized by category
- `src/events/`: Discord client event handlers
- `src/playerEvents/`: Music player-specific event handlers
- `src/handlers/`: Core system handlers (commands, events)
- `src/utils/`: Utility functions and helpers

## Key Features
- **24/7 Mode**: Persistent voice channel connection with auto-reconnect
- **Queue Management**: Add, remove, shuffle, and list tracks
- **Playback Controls**: Play, pause, skip, loop modes
- **Pagination System**: For displaying large lists of content
- **Error Handling**: Comprehensive error catching with user feedback

## Configuration
- **JSON-based config**: Centralized settings in config.json
- **Environment variables**: Sensitive data (bot token) via .env
- **Customizable appearance**: Configurable embed colors and bot behavior

# External Dependencies

## Discord Services
- **Discord Bot API**: Core bot functionality and server integration
- **Discord Voice API**: Voice channel connection and audio streaming

## Music Sources
- **YouTube**: Primary music source via discord-player-youtubei extractor
- **Discord-player extractors**: Extensible system for additional music sources

## Runtime Environment
- **Node.js**: JavaScript runtime environment
- **Docker**: Containerized deployment option
- **File system**: Local storage for configuration and temporary data

## NPM Packages
- **@discordjs/voice**: Voice connection handling
- **@discord-player/extractor**: Music extraction framework
- **dotenv**: Environment variable management
- **discord.js**: Discord API wrapper
- **discord-player**: Music bot framework
- **discord-player-youtubei**: YouTube music extraction

## Development Tools
- **Package.json**: Dependency management and script configuration
- **Dockerfile**: Container deployment configuration