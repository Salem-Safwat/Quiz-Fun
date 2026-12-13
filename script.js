var startScreen = document.getElementById("start-screen");
var quizScreen = document.getElementById("quiz-screen");
var resultScreen = document.getElementById("result-screen");
var startButton = document.getElementById("start-btn");
var questionText = document.getElementById("question-text");
var answersContainer = document.getElementById("answers-container");
var currentQuestionSpan = document.getElementById("current-question");
var totalQuestionsSpan = document.getElementById("total-questions");
var scoreSpan = document.getElementById("score");
var finalScoreSpan = document.getElementById("final-score");
var maxScoreSpan = document.getElementById("max-score");
var resultMessage = document.getElementById("result-message");
var restartButton = document.getElementById("restart-btn");
var progressBar = document.getElementById("progress");
var quizQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let answersDisabled = false;
startButton.addEventListener("click", startQuiz);
restartButton.addEventListener("click", restartQuiz);
function decodeHTML(html) {
    var txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}
async function startQuiz() {
    startButton.disabled = true;
    startButton.textContent = "Loading...";
    try {
        var response = await fetch("https://opentdb.com/api.php?amount=10&type=multiple");
        var data = await response.json();
        quizQuestions = data.results.map((item) => {
            var answers = item.incorrect_answers.map((ans) => ({
                text: decodeHTML(ans),
                correct: false,
            }));
            answers.push({
                text: decodeHTML(item.correct_answer),
                correct: true,
            });
            answers.sort(() => Math.random() - 0.5);
            return {
                question: decodeHTML(item.question),
                answers: answers,
            };
        });
        currentQuestionIndex = 0;
        score = 0;
        scoreSpan.textContent = 0;
        totalQuestionsSpan.textContent = quizQuestions.length;
        maxScoreSpan.textContent = quizQuestions.length;
        startScreen.classList.remove("active");
        quizScreen.classList.add("active");
        showQuestion();
    } catch (error) {
        alert("Could not load questions. Check your internet connection.");
    } finally {
        startButton.disabled = false;
        startButton.textContent = "Start Quiz";
    }
}
function showQuestion() {
    answersDisabled = false;
    var currentQuestion = quizQuestions[currentQuestionIndex];
    currentQuestionSpan.textContent = currentQuestionIndex + 1;
    var progressPercent = (currentQuestionIndex / quizQuestions.length) * 100;
    progressBar.style.width = progressPercent + "%";
    questionText.textContent = currentQuestion.question;
    answersContainer.innerHTML = "";
    currentQuestion.answers.forEach((answer) => {
        var button = document.createElement("button");
        button.textContent = answer.text;
        button.classList.add("answer-btn");
        button.dataset.correct = answer.correct;
        button.addEventListener("click", selectAnswer);
        answersContainer.appendChild(button);
    });
}
function selectAnswer(event) {
    if (answersDisabled) return;
    answersDisabled = true;
    var selectedButton = event.target;
    var isCorrect = selectedButton.dataset.correct === "true";
    Array.from(answersContainer.children).forEach((button) => {
        if (button.dataset.correct === "true") {
            button.classList.add("correct");
        } else if (button === selectedButton) {
            button.classList.add("incorrect");
        }
    });
    if (isCorrect) {
        score++;
        scoreSpan.textContent = score;
    }
    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < quizQuestions.length) {
            showQuestion();
        } else {
            showResults();
        }
    }, 1000);
}
function showResults() {
    quizScreen.classList.remove("active");
    resultScreen.classList.add("active");
    finalScoreSpan.textContent = score;
    var percentage = (score / quizQuestions.length) * 100;
    if (percentage === 100) {
        resultMessage.textContent = "Perfect! You're a genius!";
    } else if (percentage >= 80) {
        resultMessage.textContent = "Great job! You know your stuff!";
    } else if (percentage >= 60) {
        resultMessage.textContent = "Good effort! Keep learning!";
    } else if (percentage >= 40) {
        resultMessage.textContent = "Not bad! Try again to improve!";
    } else {
        resultMessage.textContent = "Keep studying! You'll get better!";
    }
}
function restartQuiz() {
    resultScreen.classList.remove("active");
    startQuiz();
}