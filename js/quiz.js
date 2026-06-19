/**
 * ============================================
 * QUIZ CLASS
 * ============================================
 * 
 * This class manages the entire quiz game state.
 * 
 * PROPERTIES TO CREATE:
 * - category (string) - The selected category ID
 * - difficulty (string) - easy, medium, or hard
 * - numberOfQuestions (number) - How many questions
 * - playerName (string) - The player's name
 * - score (number) - Current score, starts at 0
 * - questions (array) - Questions from API, starts empty
 * - currentQuestionIndex (number) - Which question we're on, starts at 0
 * 
 * METHODS TO IMPLEMENT:
 * - constructor(category, difficulty, numberOfQuestions, playerName)
 * - async getQuestions() - Fetch questions from API
 * - buildApiUrl() - Create the API URL with parameters
 * - incrementScore() - Add 1 to score
 * - getCurrentQuestion() - Get the current question object
 * - nextQuestion() - Move to next question, return true/false
 * - isComplete() - Check if quiz is finished
 * - getScorePercentage() - Calculate percentage (0-100)
 * - saveHighScore() - Save to localStorage
 * - getHighScores() - Load from localStorage
 * - isHighScore() - Check if current score qualifies
 * - endQuiz() - Generate results screen HTML
 * 
 */

import {
  API_BASE_URL,
  API_SUCCESS_CODE,
  STORAGE_KEY_HIGH_SCORES,
  MAX_HIGH_SCORES,
  TIMER_DURATION,
} from './constants.js';
import { soundManager } from './sounds.js';

export default class Quiz {
  
  // TODO: Create constructor
    constructor(category, difficulty, numberOfQuestions, playerName = 'Player') {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = parseInt(numberOfQuestions, 10);
    this.playerName = playerName;
    this.score = 0;
    this.streak = 0;
    this.maxStreak = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
    this.timerDuration = TIMER_DURATION;
    this.startTime = null;
  }

  // Initialize all properties mentioned above
  
  
  // TODO: Create async getQuestions() method
    async getQuestions() {
    try {
      const url = this.buildApiUrl();
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();

      if (data.response_code !== API_SUCCESS_CODE) {
        throw new Error(this.getApiErrorMessage(data.response_code));
      }

      this.questions = data.results;
      this.startTime = Date.now();
      return this.questions;
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      throw error;
    }
  }

  // 1. Build the API URL using buildApiUrl()
  // 2. Use fetch() to get data
  // 3. Check if response.ok, throw error if not
  // 4. Parse JSON: const data = await response.json()
  // 5. Check if data.response_code === 0 (success)
  // 6. Store data.results in this.questions
  // 7. Return this.questions
  
  
  // TODO: Create buildApiUrl() method
    buildApiUrl() {
    const params = new URLSearchParams({
      amount: this.numberOfQuestions,
      difficulty: this.difficulty,
    });

    if (this.category) {
      params.append('category', this.category);
    }

    return `${API_BASE_URL}?${params.toString()}`;
  }
    getApiErrorMessage(code) {
    const errorMessages = {
      1: 'Not enough questions available for your criteria. Try reducing the number or changing category.',
      2: 'Invalid parameter in request.',
      3: 'Session token not found.',
      4: 'Session token exhausted. Please try again.',
    };
    return errorMessages[code] || 'An unknown error occurred.';
  }

  // Use URLSearchParams to build query string
  // Example result: "https://opentdb.com/api.php?amount=10&difficulty=easy"
  
  
  // TODO: Create incrementScore() method
    incrementScore() {
    this.score += 1;
  }

    incrementStreak() {
    this.streak += 1;
    if (this.streak > this.maxStreak) {
      this.maxStreak = this.streak;
    }
  }

    resetStreak() {
    this.streak = 0;
  }


  // Simply add 1 to this.score
  
  
  // TODO: Create getCurrentQuestion() method
    getCurrentQuestion() {
    if (this.currentQuestionIndex < this.questions.length) {
      return this.questions[this.currentQuestionIndex];
    }
    return null;
  }

  // Return this.questions[this.currentQuestionIndex]
  // Return null if index is out of bounds
  
  
  // TODO: Create nextQuestion() method
    nextQuestion() {
    this.currentQuestionIndex += 1;
    return this.currentQuestionIndex < this.questions.length;
  }

  // Increment currentQuestionIndex
  // Return true if there are more questions
  // Return false if quiz is complete
  
  
  // TODO: Create isComplete() method
  isComplete() {
    return this.currentQuestionIndex >= this.questions.length;
  }
  // Return true if currentQuestionIndex >= questions.length
  
  
  // TODO: Create getScorePercentage() method
  getScorePercentage() {
    return Math.round((this.score / this.numberOfQuestions) * 100);
  }
  // Calculate: (score / numberOfQuestions) * 100
  // Round to whole number using Math.round()
  
  
  // TODO: Create saveHighScore() method
    saveHighScore() {
    const highScores = this.getHighScores();
    const newScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      category: this.category || 'Any',
      date: new Date().toLocaleDateString(),
    };

    highScores.push(newScore);
    highScores.sort((a, b) => b.percentage - a.percentage);
    highScores.splice(MAX_HIGH_SCORES);

    localStorage.setItem(STORAGE_KEY_HIGH_SCORES, JSON.stringify(highScores));
  }

  // 1. Get existing high scores using getHighScores()
  // 2. Create new score object: { name, score, total, percentage, difficulty, date }
  // 3. Push to array
  // 4. Sort by percentage (highest first)
  // 5. Keep only top 10
  // 6. Save to localStorage using JSON.stringify()
  
  
  // TODO: Create getHighScores() method
    getHighScores() {
    try {
      const scores = localStorage.getItem(STORAGE_KEY_HIGH_SCORES);
      return scores ? JSON.parse(scores) : [];
    } catch {
      return [];
    }
  }

  // 1. Get from localStorage using 'quizHighScores' key
  // 2. Parse JSON
  // 3. Return array (or empty array if nothing saved)
  // Wrap in try/catch for safety
  
  
  // TODO: Create isHighScore() method
    isHighScore() {
    const highScores = this.getHighScores();
    if (highScores.length < MAX_HIGH_SCORES) return true;
    return this.getScorePercentage() > highScores[highScores.length - 1].percentage;
  }

  // Return true if:
  // - Less than 10 saved, OR
  // - Current percentage beats the lowest saved score
  
  
  // TODO: Create endQuiz() method
    endQuiz() {
    soundManager.playComplete();
    const percentage = this.getScorePercentage();
    const isNewHighScore = this.isHighScore();

    // Save score FIRST so it appears in the leaderboard
    if (isNewHighScore) {
      this.saveHighScore();
    }

    // Get high scores AFTER saving so the new score is included
    const highScores = this.getHighScores();

    const leaderboardMarkup = highScores.length > 0 ? `
      <div class="leaderboard">
        <h4 class="leaderboard-title">
          <i class="fa-solid fa-trophy"></i> Leaderboard
        </h4>
        <ul class="leaderboard-list">
          ${highScores.slice(0, 10).map((hs, i) => {
            let rankClass = '';
            if (i === 0) rankClass = 'gold';
            else if (i === 1) rankClass = 'silver';
            else if (i === 2) rankClass = 'bronze';
            
            return `
              <li class="leaderboard-item ${rankClass}">
                <span class="leaderboard-rank">#${i + 1}</span>
                <span class="leaderboard-name">${hs.name}</span>
                <span class="leaderboard-score">${hs.percentage}%</span>
              </li>
            `;
          }).join('')}
        </ul>
      </div>
    ` : '';

    return `
      <div class="game-card results-card" role="dialog" aria-labelledby="gameResult">
        <h2 id="gameResult" class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.score}/${this.numberOfQuestions}</p>
        <p class="results-percentage">${percentage}% Accuracy</p>
        
        ${isNewHighScore ? `
          <div class="new-record-badge">
            <i class="fa-solid fa-star"></i> New High Score!
          </div>
        ` : ''}
        
        ${leaderboardMarkup}
        
        <div class="action-buttons">
          <button class="btn-restart" aria-label="Play again">
            <i class="fa-solid fa-rotate-right"></i> Play Again
          </button>
        </div>
      </div>
    `;
  }

  // 1. Calculate percentage
  // 2. Check if it's a high score
  // 3. If yes, save it (BEFORE getting high scores for display)
  // 4. Get high scores (AFTER saving)
  // 5. Return HTML string for results screen
  //    (See index.html for the HTML structure to use)
  
}
