/**
 * ============================================
 * QUESTION CLASS
 * ============================================
 * 
 * This class handles displaying and interacting with a single question.
 * 
 * PROPERTIES TO CREATE:
 * - quiz (Quiz) - Reference to the Quiz instance
 * - container (HTMLElement) - DOM element to render into
 * - onQuizEnd (Function) - Callback when quiz ends
 * - questionData (object) - Current question from quiz.getCurrentQuestion()
 * - index (number) - Current question index
 * - question (string) - The decoded question text
 * - correctAnswer (string) - The decoded correct answer
 * - category (string) - The decoded category name
 * - wrongAnswers (array) - Decoded incorrect answers
 * - allAnswers (array) - Shuffled array of all answers
 * - answered (boolean) - Has user answered? Starts false
 * - timerInterval (number) - The setInterval ID
 * - timeRemaining (number) - Seconds left, starts at 30 seconds
 * 
 * METHODS TO IMPLEMENT:
 * - constructor(quiz, container, onQuizEnd)
 * - decodeHtml(html) - Decode HTML entities like &amp;
 * - shuffleAnswers() - Shuffle answers randomly
 * - getProgress() - Calculate progress percentage
 * - displayQuestion() - Render the question HTML
 * - addEventListeners() - Add click handlers to answers
 * - removeEventListeners() - Cleanup handlers
 * - startTimer() - Start countdown
 * - stopTimer() - Stop countdown
 * - handleTimeUp() - When timer reaches 0
 * - checkAnswer(choiceElement) - Check if answer is correct
 * - highlightCorrectAnswer() - Show correct answer
 * - getNextQuestion() - Load next or show results
 * - animateQuestion(duration) - Transition to next
 * 
 * HTML ENTITIES:
 * The API returns text with HTML entities like:
 * - &amp; should become &
 * - &quot; should become "
 * - &#039; should become '
 * 
 * Use this trick to decode:
 * const doc = new DOMParser().parseFromString(html, 'text/html');
 * return doc.documentElement.textContent;
 * 
 * SHUFFLE ALGORITHM (Fisher-Yates):
 * for (let i = array.length - 1; i > 0; i--) {
 *   const j = Math.floor(Math.random() * (i + 1));
 *   [array[i], array[j]] = [array[j], array[i]];
 * }
 */

import {
  ANIMATION_DURATION,
  QUESTION_TRANSITION_DELAY,
  TIMER_DURATION,
  TIMER_WARNING_THRESHOLD,
  ANSWER_KEYS,
} from './constants.js';
import { soundManager } from './sounds.js';

export default class Question {
  
  // TODO: Create constructor(quiz, container, onQuizEnd)
  //==============================================================
  constructor(quiz, container, onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;
    this.questionData = quiz.getCurrentQuestion();
    this.index = quiz.currentQuestionIndex;
    this.question = this.decodeHtml(this.questionData.question);
    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
    this.category = this.decodeHtml(this.questionData.category);
    this.wrongAnswers = this.questionData.incorrect_answers.map((a) =>
      this.decodeHtml(a)
    );
    this.allAnswers = this.shuffleAnswers();
    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = TIMER_DURATION;
    this.keyboardHandler = null;
  }
  // 1. Store the three parameters
  // 2. Get question data: this.questionData = quiz.getCurrentQuestion()
  // 3. Store index: this.index = quiz.currentQuestionIndex
  // 4. Decode and store: question, correctAnswer, category
  // 5. Decode wrong answers (use .map())
  // 6. Shuffle all answers
  // 7. Initialize: answered = false, timerInterval = null, timeRemaining
  
  
  // TODO: Create decodeHtml(html) method
   decodeHtml(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.documentElement.textContent;
  }
  // Use DOMParser to decode HTML entities
  
  
  // TODO: Create shuffleAnswers() method
  shuffleAnswers() {
    const allAnswers = [...this.wrongAnswers, this.correctAnswer];

    // Fisher-Yates shuffle algorithm
    for (let i = allAnswers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allAnswers[i], allAnswers[j]] = [allAnswers[j], allAnswers[i]];
    }

    return allAnswers;
  }
  // 1. Combine wrongAnswers and correctAnswer into one array
  // 2. Shuffle using Fisher-Yates algorithm
  // 3. Return shuffled array
  
  
  // TODO: Create getProgress() method
  getProgress() {
    return Math.round(((this.index + 1) / this.quiz.numberOfQuestions) * 100);
  }
  //Gets the icon for current difficulty level
  getDifficultyIcon() {
    const icons = {
      easy: 'fa-face-smile',
      medium: 'fa-face-meh',
      hard: 'fa-skull',
    };
    return icons[this.quiz.difficulty] || 'fa-gauge-high';
  }
  // Calculate: ((index + 1) / quiz.numberOfQuestions) * 100
  // Round to whole number
  
  
  // TODO: Create displayQuestion() method
   displayQuestion() {
    const questionMarkUp = `
      <div class="game-card question-card" role="region" aria-label="Round ${this.index + 1} of ${this.quiz.numberOfQuestions}">
        
        <!-- XP Progress Bar -->
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
            <span class="xp-value">Round ${this.index + 1}/${this.quiz.numberOfQuestions}</span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width: ${this.getProgress()}%" role="progressbar" aria-valuenow="${this.getProgress()}" aria-valuemin="0" aria-valuemax="100"></div>
          </div>
        </div>

        <!-- Stats Row -->
        <div class="stats-row">
          <div class="stat-badge category">
            <i class="fa-solid fa-bookmark"></i>
            <span>${this.category}</span>
          </div>
          <div class="stat-badge difficulty ${this.quiz.difficulty}">
            <i class="fa-solid ${this.getDifficultyIcon()}"></i>
            <span>${this.quiz.difficulty}</span>
          </div>
          <div class="stat-badge timer" aria-live="polite" aria-label="Time remaining">
            <i class="fa-solid fa-stopwatch"></i>
            <span class="timer-value">${this.timeRemaining}</span>s
          </div>
          <div class="stat-badge counter">
            <i class="fa-solid fa-gamepad"></i>
            <span>${this.index + 1}/${this.quiz.numberOfQuestions}</span>
          </div>
        </div>

        <!-- Question Text -->
        <h2 class="question-text" id="questionText">${this.question}</h2>

        <!-- Answer Grid -->
        <div class="answers-grid" role="listbox" aria-labelledby="questionText">
          ${this.allAnswers
            .map(
              (choice, i) => `
            <button 
              class="answer-btn"
              role="option" 
              tabindex="0" 
              data-index="${i}"
              data-answer="${choice.replace(/"/g, '&quot;')}"
              aria-label="Answer ${i + 1}: ${choice}. Press ${i + 1} to select."
            >
              <span class="answer-key">${i + 1}</span>
              <span class="answer-text">${choice}</span>
            </button>
          `
            )
            .join('')}
        </div>

        <!-- Keyboard Hint -->
        <p class="keyboard-hint">
          <i class="fa-regular fa-keyboard"></i> Press 1-${this.allAnswers.length} to select
        </p>

        <!-- Score Panel -->
        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">Score</div>
            <div class="score-item-value">${this.quiz.score}</div>
          </div>
        </div>
      </div>
    `;

    this.container.innerHTML = questionMarkUp;
    this.addEventListeners();
    this.startTimer();
  }
  // 1. Create HTML string for the question card
  //    (See index.html for the structure to use)
  // 2. Use template literals with ${} for dynamic data
  // 3. Set this.container.innerHTML = yourHTML
  // 4. Call this.addEventListeners()
  // 5. Call this.startTimer()
  
  
  // TODO: Create addEventListeners() method
  addEventListeners() {
    const allChoices = document.querySelectorAll('.answer-btn');

    // Click events
    allChoices.forEach((choice) => {
      choice.addEventListener('click', () => {
        this.checkAnswer(choice);
      });

      // Enter/Space key on focused choice
      choice.addEventListener('keydown', (eventInfo) => {
        if (eventInfo.key === 'Enter' || eventInfo.key === ' ') {
          eventInfo.preventDefault();
          this.checkAnswer(choice);
        }
      });
    });

    // Keyboard number shortcuts (1-4)
    this.keyboardHandler = (eventInfo) => {
      if (ANSWER_KEYS.includes(eventInfo.key)) {
        const index = parseInt(eventInfo.key, 10) - 1;
        if (index < allChoices.length) {
          this.checkAnswer(allChoices[index]);
        }
      }
    };

    document.addEventListener('keydown', this.keyboardHandler);
  }
  // 1. Get all answer buttons: document.querySelectorAll('.answer-btn')
  // 2. Add click event to each: call this.checkAnswer(button)
  // 3. Add keyboard support: listen for keys 1-4
  //    Valid keys are: ['1', '2', '3', '4']
  
  
  // TODO: Create removeEventListeners() method
  removeEventListeners() {
    if (this.keyboardHandler) {
      document.removeEventListener('keydown', this.keyboardHandler);
      this.keyboardHandler = null;
    }
  }
  // Remove any keyboard listeners you added
  
  
  // TODO: Create startTimer() method
   startTimer() {
    const timerDisplay = document.querySelector('.timer-value');
    const timerContainer = document.querySelector('.stat-badge.timer');

    this.timerInterval = setInterval(() => {
      this.timeRemaining -= 1;

      if (timerDisplay) {
        timerDisplay.textContent = this.timeRemaining;
      }

      // Warning state when time is low
      if (this.timeRemaining <= TIMER_WARNING_THRESHOLD) {
        timerContainer?.classList.add('warning');
        soundManager.playWarning();
      }

      // Time's up
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        if (!this.answered) {
          soundManager.playTimeUp();
          this.handleTimeUp();
        }
      }
    }, 1000);
  }
  // 1. Get timer display element
  // 2. Use setInterval to run every 1000ms (1 second)
  // 3. Decrement timeRemaining
  // 4. Update the display
  // 5. If timeRemaining <= 10 seconds, add 'warning' class
  // 6. If timeRemaining <= 0, call stopTimer() and handleTimeUp()
  
  
  // TODO: Create stopTimer() method
   stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }
  // Use clearInterval(this.timerInterval)
  
  
  // TODO: Create handleTimeUp() method
  handleTimeUp() {
    this.answered = true;
    this.removeEventListeners();
    this.quiz.resetStreak();

    // Show correct answer
    const allChoices = document.querySelectorAll('.answer-btn');
    allChoices.forEach((choice) => {
      const choiceText = choice.dataset.answer;
      if (choiceText === this.correctAnswer) {
        choice.classList.add('correct');
      } else {
        choice.classList.add('disabled');
      }
    });

    // Add time's up message
    const questionCard = this.container.querySelector('.question-card');
    if (questionCard) {
      const scorePanel = questionCard.querySelector('.score-panel');
      const timeUpMsg = document.createElement('div');
      timeUpMsg.className = 'time-up-message';
      timeUpMsg.innerHTML = '<i class=\"fa-solid fa-clock\"></i> TIME\'S UP!';
      scorePanel.before(timeUpMsg);
    }

    this.animateQuestion(ANIMATION_DURATION);
  }
  // 1. Set answered = true
  // 2. Call removeEventListeners()
  // 3. Show correct answer (add 'correct' class)
  // 4. Show "TIME'S UP!" message
  // 5. Call animateQuestion() after a delay
  
  
  // TODO: Create checkAnswer(choiceElement) method
  checkAnswer(choiceElement) {
    if (this.answered) return;

    this.answered = true;
    this.stopTimer();
    this.removeEventListeners();

    // Get the answer from data attribute
    const selectedAnswer = choiceElement.dataset.answer;
    const isCorrect = selectedAnswer.toLowerCase() === this.correctAnswer.toLowerCase();

    // Disable all choices
    const allChoices = document.querySelectorAll('.answer-btn');
    allChoices.forEach((choice) => {
      if (choice !== choiceElement) {
        choice.classList.add('disabled');
      }
    });

    if (isCorrect) {
      choiceElement.classList.add('correct');
      this.quiz.incrementScore();
      this.quiz.incrementStreak();
      soundManager.playCorrect();
    } else {
      choiceElement.classList.add('wrong');
      this.quiz.resetStreak();
      soundManager.playWrong();

      // Show the correct answer
      this.highlightCorrectAnswer();
    }

    this.animateQuestion(ANIMATION_DURATION);
  }
  // 1. If already answered, return early
  // 2. Set answered = true
  // 3. Stop the timer
  // 4. Get selected answer from data-answer attribute
  // 5. Compare with correctAnswer (case insensitive)
  // 6. If correct: add 'correct' class, call quiz.incrementScore()
  // 7. If wrong: add 'wrong' class, call highlightCorrectAnswer()
  // 8. Disable other buttons (add 'disabled' class)
  // 9. Call animateQuestion()
  
  
  // TODO: Create highlightCorrectAnswer() method
   highlightCorrectAnswer() {
    const allChoices = document.querySelectorAll('.answer-btn');
    allChoices.forEach((choice) => {
      const choiceText = choice.dataset.answer;
      if (choiceText === this.correctAnswer) {
        choice.classList.add('correct-reveal');
        choice.classList.remove('disabled');
      }
    });
  }
  // Find the button with correct answer and add 'correct-reveal' class
  
  
  // TODO: Create getNextQuestion() method
  getNextQuestion() {
    if (this.quiz.nextQuestion()) {
      const nextQuestion = new Question(this.quiz, this.container, this.onQuizEnd);
      nextQuestion.displayQuestion();
    } else {
      // Quiz complete
      this.container.innerHTML = this.quiz.endQuiz();

      // Add try again event listener
      const tryAgain = document.querySelector('.btn-restart');
      if (tryAgain) {
        tryAgain.addEventListener('click', () => {
          // Add loading state
          tryAgain.classList.add('loading');
          tryAgain.innerHTML = '<i class="fa-solid fa-spinner"></i> Loading...';
          
          // Small delay for visual feedback
          setTimeout(() => {
            this.onQuizEnd();
          }, 500);
        });
      }
    }
  }
  // 1. Call quiz.nextQuestion()
  // 2. If returns true: create new Question and display it
  // 3. If returns false: show results using quiz.endQuiz()
  //    Also add click listener to Play Again button
  
  
  // TODO: Create animateQuestion(duration) method
  animateQuestion(duration) {
    setTimeout(() => {
      const questionCard = this.container.querySelector('.question-card');
      if (questionCard) {
        questionCard.classList.add('exit');
      }

      setTimeout(() => {
        this.getNextQuestion();
      }, duration);
    }, QUESTION_TRANSITION_DELAY);
  }
  // 1. Wait for 1500ms (transition delay)
  // 2. Add 'exit' class to question card
  // 3. Wait for duration
  // 4. Call getNextQuestion()
  
}
