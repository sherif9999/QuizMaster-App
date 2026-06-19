/**
 * ============================================
 * MAIN ENTRY POINT (index.js)
 * ============================================
 * 
 * This file is the starting point of your application.
 * It handles:
 * - Getting DOM elements
 * - Form validation
 * - Starting the quiz
 * - Loading/error states
 * 
 * DOM ELEMENTS TO GET:
 * - quizOptionsForm: #quizOptions
 * - playerNameInput: #playerName
 * - categoryInput: #categoryMenu
 * - difficultyOptions: #difficultyOptions
 * - questionsNumber: #questionsNumber
 * - startQuizBtn: #startQuiz
 * - questionsContainer: .questions-container
 * 
 * FUNCTIONS TO IMPLEMENT:
 * - showLoading() - Display loading spinner
 * - hideLoading() - Remove loading spinner
 * - showError(message) - Display error card
 * - validateForm() - Check if form is valid
 * - showFormError(message) - Show error on form
 * - resetToStart() - Reset to initial state
 * - startQuiz() - Main function to start quiz
 */

import Question from './question.js';
import Quiz from './quiz.js';
import { soundManager } from './sounds.js';
import { MIN_QUESTIONS, MAX_QUESTIONS, DEFAULT_DIFFICULTY } from './constants.js';

// ============================================
// TODO: Get DOM Element References
const quizOptionsForm = document.getElementById('quizOptions');
const playerNameInput = document.getElementById('playerName');
const categoryInput = document.getElementById('categoryMenu');
const difficultyOptions = document.getElementById('difficultyOptions');
const questionsNumber = document.getElementById('questionsNumber');
const startQuizBtn = document.getElementById('startQuiz');
const questionsContainer = document.querySelector('.questions-container');
// ============================================
// I Used document.getElementById() and document.querySelector()


// ============================================
// TODO: Create variable to store current quiz

let currentQuiz = null;


// ============================================
// TODO: Create showLoading() function
// ============================================
function showLoading() {
  const loadingHtml = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
  questionsContainer.innerHTML = loadingHtml;
}
// Set questionsContainer.innerHTML to loading HTML


// ============================================
// TODO: Create hideLoading() function
// ============================================
function hideLoading() {
  const loadingOverlay = questionsContainer.querySelector('.loading-overlay');
  if (loadingOverlay) {
    loadingOverlay.remove();
  }
}


// ============================================
// TODO: Create showError(message) function
// ============================================
function showError(message) {
  const errorHtml = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${message}</p>
      <button class="btn-play retry-btn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;
  questionsContainer.innerHTML = errorHtml;

  // Add retry event listener
  const retryBtn = questionsContainer.querySelector('.retry-btn');
  retryBtn?.addEventListener('click', resetToStart);
}
// Set questionsContainer.innerHTML to error HTML
// Include the message parameter in the display
// Add click listener to retry button that calls resetToStart()


// ============================================
// TODO: Create validateForm() function
// ============================================
function validateForm() {
  const numberOfQuestions = parseInt(questionsNumber.value, 10);

  if (!questionsNumber.value || isNaN(numberOfQuestions)) {
    return {
      isValid: false,
      error: 'Please enter the number of questions.',
    };
  }

  if (numberOfQuestions < MIN_QUESTIONS) {
    return {
      isValid: false,
      error: `Minimum ${MIN_QUESTIONS} question required.`,
    };
  }

  if (numberOfQuestions > MAX_QUESTIONS) {
    return {
      isValid: false,
      error: `Maximum ${MAX_QUESTIONS} questions allowed.`,
    };
  }

  return { isValid: true, error: null };
}
// Return object: { isValid: boolean, error: string | null }
// Check:
// 1. questionsNumber has a value
// 2. Value is >= 1 (minimum questions)
// 3. Value is <= 50 (maximum questions)


// ============================================
// TODO: Create showFormError(message) function
// ============================================
function showFormError(message) {
  // Remove existing error
  const existingError = quizOptionsForm.querySelector('.form-error');
  existingError?.remove();

  // Add new error
  const errorDiv = document.createElement('div');
  errorDiv.className = 'form-error';
  errorDiv.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;
  startQuizBtn.parentNode.insertBefore(errorDiv, startQuizBtn);

  // Remove error after 3 seconds
  setTimeout(() => {
    errorDiv.style.opacity = '0';
    errorDiv.style.transform = 'translateY(-10px)';
    setTimeout(() => errorDiv.remove(), 300);
  }, 3000);
}
// Create error div with class 'form-error'
// Insert before the start button
// Remove after 3 seconds with fade effect


// ============================================
// TODO: Create resetToStart() function
// ============================================
function resetToStart() {
  questionsContainer.innerHTML = '';
  categoryInput.value = '';
  difficultyOptions.value = DEFAULT_DIFFICULTY;
  questionsNumber.value = '';
  quizOptionsForm.classList.remove('hidden');
  currentQuiz = null;
}
// 1. Clear questionsContainer
// 2. Reset form values
// 3. Show the form (remove 'hidden' class)
// 4. Set currentQuiz = null


// ============================================
// TODO: Create async startQuiz() function
// ============================================
async function startQuiz() {
  // Validate form
  const validation = validateForm();
  if (!validation.isValid) {
    showFormError(validation.error);
    return;
  }

  // Initialize sound (must be after user interaction)
  soundManager.init();

  // Get form values
  const playerName = playerNameInput.value.trim() || 'Player';
  const category = categoryInput.value;
  const difficulty = difficultyOptions.value;
  const numberOfQuestions = parseInt(questionsNumber.value, 10);

  // Create quiz instance
  currentQuiz = new Quiz(category, difficulty, numberOfQuestions, playerName);

  // Hide form and show loading
  quizOptionsForm.classList.add('hidden');
  showLoading();

  try {
    // Fetch questions
    await currentQuiz.getQuestions();
    hideLoading();

    // Check if we got questions
    if (currentQuiz.questions.length === 0) {
      throw new Error('No questions received from the API.');
    }

    // Display first question
    const firstQuestion = new Question(currentQuiz, questionsContainer, resetToStart);
    firstQuestion.displayQuestion();
  } catch (error) {
    hideLoading();
    showError(error.message || 'Failed to load questions. Please try again.');
  }
}
// This is the main function, called when Start button is clicked
//
// Steps:
// 1. Validate the form
// 2. If not valid, show error and return
// 3. Get form values:
//    - playerName (use 'Player' if empty)
//    - category
//    - difficulty
//    - numberOfQuestions
// 4. Create new Quiz instance
// 5. Hide the form (add 'hidden' class)
// 6. Show loading spinner
// 7. Try to fetch questions:
//    - await currentQuiz.getQuestions()
//    - Hide loading
//    - Check if questions exist
//    - Create first Question and display it
// 8. Catch any errors:
//    - Hide loading
//    - Show error message


// ============================================
// TODO: Add Event Listeners
// ============================================
startQuizBtn.addEventListener('click', startQuiz);

// Add enter key support for the form
questionsNumber.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    startQuiz();
  }
});
// 1. startQuizBtn click -> call startQuiz()
// 2. questionsNumber keydown -> if Enter, call startQuiz()

