# Chess Streamer Detector Chrome Extension

A Chrome extension that detects when you're playing chess online and identifies if your opponent is a streamer who might be live.

## Features

- Automatically detects chess games on popular platforms (Chess.com, Lichess, etc.)
- Extracts opponent usernames
- Checks if opponents are streamers on Twitch, YouTube, etc.
- Shows live streaming status
- Non-intrusive popup interface

## Supported Chess Platforms

- Chess.com
- Lichess.org
- Chess24 (planned)

## Supported Streaming Platforms

- Twitch
- YouTube Live
- (More platforms can be added)

## Technical Architecture

### Components

1. **Content Scripts** - Inject into chess websites to detect games and extract usernames
2. **Background Script** - Handle API calls to streaming platforms
3. **Popup UI** - Display streamer information to user
4. **Storage** - Cache streamer data to reduce API calls

### APIs Used

- Twitch API (for streamer verification and live status)
- YouTube Data API (for YouTube streamers)
- Chess platform APIs (where available)

## Development Setup

1. Clone this repository
2. Load the extension in Chrome Developer Mode
3. Navigate to a supported chess platform
4. Start playing a game to see the extension in action

## Privacy

- Only processes usernames visible during active chess games
- No personal data is stored or transmitted
- API calls are made only when necessary