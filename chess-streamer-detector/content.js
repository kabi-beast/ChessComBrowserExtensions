// Content script for detecting chess games and extracting opponent usernames

class ChessGameDetector {
  constructor() {
    this.currentOpponent = null;
    this.gameActive = false;
    this.platform = this.detectPlatform();
    this.init();
  }

  detectPlatform() {
    const hostname = window.location.hostname;
    if (hostname.includes('chess.com')) return 'chess.com';
    if (hostname.includes('lichess.org')) return 'lichess';
    return 'unknown';
  }

  init() {
    console.log(`Chess Streamer Detector: Initialized on ${this.platform}`);
    
    // Start monitoring for games
    this.startGameMonitoring();
    
    // Listen for messages from background script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'getGameStatus') {
        sendResponse({
          gameActive: this.gameActive,
          opponent: this.currentOpponent,
          platform: this.platform
        });
      }
    });
  }

  startGameMonitoring() {
    // Use MutationObserver to detect DOM changes
    const observer = new MutationObserver(() => {
      this.checkForGame();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true
    });

    // Initial check
    this.checkForGame();
    
    // Periodic check as backup
    setInterval(() => this.checkForGame(), 5000);
  }

  checkForGame() {
    let opponent = null;
    let gameActive = false;

    try {
      if (this.platform === 'chess.com') {
        opponent = this.extractChessComOpponent();
        gameActive = this.isChessComGameActive();
      } else if (this.platform === 'lichess') {
        opponent = this.extractLichessOpponent();
        gameActive = this.isLichessGameActive();
      }

      // Only update if there's a change
      if (opponent !== this.currentOpponent || gameActive !== this.gameActive) {
        this.currentOpponent = opponent;
        this.gameActive = gameActive;
        
        if (gameActive && opponent) {
          console.log(`Chess Streamer Detector: Game detected against ${opponent}`);
          this.notifyBackgroundScript(opponent);
        }
      }
    } catch (error) {
      console.error('Chess Streamer Detector: Error checking for game:', error);
    }
  }

  extractChessComOpponent() {
    // Try multiple selectors for Chess.com
    const selectors = [
      '.player-component .player-username',
      '.game-players .player-username',
      '[data-cy="player-username"]',
      '.username',
      '.player-info .username'
    ];

    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      if (elements.length >= 2) {
        // Find the opponent (not the current user)
        for (const element of elements) {
          const username = element.textContent.trim();
          if (username && !this.isCurrentUser(username)) {
            return username;
          }
        }
      }
    }

    // Alternative approach: look for opponent in game info
    const gameInfo = document.querySelector('.game-info, .player-info');
    if (gameInfo) {
      const usernameElements = gameInfo.querySelectorAll('[class*="username"], [class*="player"]');
      for (const element of usernameElements) {
        const username = element.textContent.trim();
        if (username && !this.isCurrentUser(username)) {
          return username;
        }
      }
    }

    return null;
  }

  extractLichessOpponent() {
    // Try multiple selectors for Lichess
    const selectors = [
      '.ruser .user-link',
      '.player .user-link',
      '.game__meta .user-link',
      'a[href*="/"]'
    ];

    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      for (const element of elements) {
        const href = element.getAttribute('href');
        if (href && href.startsWith('/@')) {
          const username = href.substring(2);
          if (username && !this.isCurrentUser(username)) {
            return username;
          }
        }
      }
    }

    // Alternative: look for username in text content
    const playerElements = document.querySelectorAll('.player, .ruser');
    for (const element of playerElements) {
      const username = element.textContent.trim();
      if (username && !this.isCurrentUser(username)) {
        return username;
      }
    }

    return null;
  }

  isChessComGameActive() {
    // Check for active game indicators on Chess.com
    const indicators = [
      '.game-board',
      '.board',
      '[class*="game-playing"]',
      '.live-game',
      '.game-time-white, .game-time-black'
    ];

    return indicators.some(selector => document.querySelector(selector) !== null);
  }

  isLichessGameActive() {
    // Check for active game indicators on Lichess
    const indicators = [
      '.cg-wrap',
      '.game__board',
      '.rclock',
      '.game-playing'
    ];

    return indicators.some(selector => document.querySelector(selector) !== null);
  }

  isCurrentUser(username) {
    // Try to determine if this is the current user's username
    // This is a basic implementation - might need refinement
    const currentUserSelectors = [
      '.user-username',
      '.my-username',
      '[data-cy="user-username"]'
    ];

    for (const selector of currentUserSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim() === username) {
        return true;
      }
    }

    return false;
  }

  notifyBackgroundScript(opponent) {
    chrome.runtime.sendMessage({
      action: 'opponentDetected',
      opponent: opponent,
      platform: this.platform,
      url: window.location.href
    });
  }
}

// Initialize the detector when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ChessGameDetector();
  });
} else {
  new ChessGameDetector();
}