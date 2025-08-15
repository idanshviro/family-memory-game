"use strict";

const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const endScreen = document.getElementById("end-screen");
const progressScreen = document.getElementById("progress-screen");

const difficultyButtons = document.querySelectorAll(".difficulty-btn");
const questionCountButtons = document.querySelectorAll(".question-count-btn");
const startGameBtn = document.getElementById("start-game-btn");
const progressBtn = document.getElementById("progress-btn");
const endProgressBtn = document.getElementById("end-progress-btn");
const progressBackBtn = document.getElementById("progress-back-btn");

const currentScoreSpan = document.getElementById("current-score");
const bestScoreSpan = document.getElementById("best-score");
const questionNumberDiv = document.getElementById("question-number");
const imageContainer = document.getElementById("image-container");
const answersContainer = document.getElementById("answers-container");
const nextBtn = document.getElementById("next-btn");

const finalScoreSpan = document.getElementById("final-score");
const newHighScoreMsg = document.getElementById("new-high-score");

const lastScoresChartCtx = document.getElementById("last-scores-chart").getContext("2d");
const progressChartCtx = document.getElementById("progress-chart").getContext("2d");

const soundCorrect = document.getElementById("sound-correct");
const soundWrong = document.getElementById("sound-wrong");

// Use the foldersData and personNames from the HTML file
let difficulty = null;
let questionCount = null;
let questions = [];
let currentQuestionIndex = 0;
let currentScore = 0;
let bestScores = {}; // saved best scores by key = difficulty_count (e.g. "3_10")
let currentModeKey = "";

let lastScores = []; // array of last scores for current mode

// foldersData and personNames are loaded from the HTML file above

function shuffleArray(array) {
  return array.sort(() => Math.random() - 0.5);
}

function createQuestions() {
  questions = [];
  for (let i = 0; i < questionCount; i++) {
    // Random person
    let person = personNames[Math.floor(Math.random() * personNames.length)];
    // Random image from person
    let imgs = foldersData[person];
    let img = imgs[Math.floor(Math.random() * imgs.length)];
    questions.push({ person, img });
  }
}

function updateBestScoresUI() {
  const container = document.getElementById("best-scores");
  container.innerHTML = "";
  if (Object.keys(bestScores).length === 0) {
    container.textContent = "אין שיאים עדיין";
    return;
  }
  for (const key in bestScores) {
    const [diff, count] = key.split("_");
    const diffText = diff === "3" ? "😎 בינוני" : "🧠 קשה";
    const div = document.createElement("div");
    div.className = "best-score-item";
    div.textContent = `${diffText} / ${count} שאלות: ${bestScores[key]}`;
    container.appendChild(div);
  }
}

function saveBestScore(score) {
  const currentBest = bestScores[currentModeKey] || 0;
  if (score > currentBest) {
    bestScores[currentModeKey] = score;
    localStorage.setItem("bestScores", JSON.stringify(bestScores));
    return true;
  }
  return false;
}

function loadBestScores() {
  const data = localStorage.getItem("bestScores");
  if (data) {
    bestScores = JSON.parse(data);
  }
}

function saveLastScore(score) {
  // Save last 5 scores for current mode
  let scoresData = localStorage.getItem("lastScores_" + currentModeKey);
  let arr = scoresData ? JSON.parse(scoresData) : [];
  arr.push({ score, date: new Date().toISOString() });
  if (arr.length > 20) arr.shift(); // keep max 20
  localStorage.setItem("lastScores_" + currentModeKey, JSON.stringify(arr));
  lastScores = arr;
}

function loadLastScores() {
  let scoresData = localStorage.getItem("lastScores_" + currentModeKey);
  lastScores = scoresData ? JSON.parse(scoresData) : [];
}

function setupStartScreenListeners() {
  difficultyButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      difficultyButtons.forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      difficulty = parseInt(btn.dataset.difficulty, 10);
      checkStartEnabled();
    })
  );
  questionCountButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      questionCountButtons.forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      questionCount = parseInt(btn.dataset.count, 10);
      checkStartEnabled();
    })
  );

  startGameBtn.addEventListener("click", () => {
    if (!difficulty || !questionCount) return;
    startGame();
  });

  progressBtn.addEventListener("click", () => {
    showProgressScreen();
  });

  endProgressBtn.addEventListener("click", () => {
    showProgressScreen();
  });

  progressBackBtn.addEventListener("click", () => {
    progressScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
  });
}

// Add play again button functionality
document.getElementById("play-again-btn").addEventListener("click", () => {
  endScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
  // Reset selections
  difficultyButtons.forEach(btn => btn.classList.remove("selected"));
  questionCountButtons.forEach(btn => btn.classList.remove("selected"));
  difficulty = null;
  questionCount = null;
  checkStartEnabled();
});

function checkStartEnabled() {
  startGameBtn.disabled = !(difficulty && questionCount);
}

function startGame() {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  endScreen.classList.add("hidden");
  progressScreen.classList.add("hidden");

  currentScore = 0;
  currentQuestionIndex = 0;
  currentModeKey = `${difficulty}_${questionCount}`;
  loadBestScores();
  loadLastScores();

  updateBestScoresUI();

  bestScoreSpan.textContent = bestScores[currentModeKey] || 0;
  currentScoreSpan.textContent = currentScore;

  createQuestions();

  showQuestion();
}

function showQuestion() {
  if (currentQuestionIndex >= questionCount) {
    endGame();
    return;
  }
  questionNumberDiv.textContent = `שאלה ${currentQuestionIndex + 1} מתוך ${questionCount}`;

  const q = questions[currentQuestionIndex];
  
  // Fix image path - ensure it exists and handle errors
  const img = document.createElement('img');
  img.src = q.img;
  img.alt = `תמונה של ${q.person}`;
  img.loading = "lazy";
  img.onerror = function() {
    this.style.display = 'none';
    imageContainer.innerHTML = '<div style="color: white; font-size: 1.2rem; padding: 40px;">תמונה לא זמינה</div>';
  };
  imageContainer.innerHTML = '';
  imageContainer.appendChild(img);

  // Build answer options - ensure we get the right number of answers
  let options = [q.person]; // Start with correct answer
  let others = personNames.filter((p) => p !== q.person);
  
  // Shuffle and take the right number of wrong answers
  others = shuffleArray(others);
  const wrongAnswersNeeded = difficulty - 1; // difficulty is 3 or 4, so we need 2 or 3 wrong answers
  const wrongAnswers = others.slice(0, wrongAnswersNeeded);
  
  // Combine correct + wrong answers and shuffle
  options = [q.person, ...wrongAnswers];
  options = shuffleArray(options);

  answersContainer.innerHTML = "";
  options.forEach((name) => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.textContent = name;
    btn.onclick = () => answerQuestion(name, btn);
    answersContainer.appendChild(btn);
  });

  nextBtn.classList.add("hidden");
}

function answerQuestion(selected, btn) {
  const correctPerson = questions[currentQuestionIndex].person;
  // Disable all buttons after answering
  Array.from(answersContainer.children).forEach((b) => (b.disabled = true));

  if (selected === correctPerson) {
    btn.classList.add("correct");
    currentScore++;
    currentScoreSpan.textContent = currentScore;
    soundCorrect.currentTime = 0;
    soundCorrect.play();
  } else {
    btn.classList.add("wrong");
    soundWrong.currentTime = 0;
    soundWrong.play();
    // Highlight correct answer
    Array.from(answersContainer.children).forEach((b) => {
      if (b.textContent === correctPerson) b.classList.add("correct");
    });
  }
  bestScoreSpan.textContent = bestScores[currentModeKey] || 0;
  nextBtn.classList.remove("hidden");
}

nextBtn.addEventListener("click", () => {
  currentQuestionIndex++;
  showQuestion();
});

function endGame() {
  gameScreen.classList.add("hidden");
  endScreen.classList.remove("hidden");

  finalScoreSpan.textContent = currentScore;
  let isNewHigh = saveBestScore(currentScore);
  if (isNewHigh) {
    newHighScoreMsg.classList.remove("hidden");
    createConfetti();
  } else {
    newHighScoreMsg.classList.add("hidden");
  }

  saveLastScore(currentScore);
  loadLastScores();
  showLastScoresChart();
}

function showLastScoresChart() {
  const ctx = lastScoresChartCtx;
  const canvas = document.getElementById("last-scores-chart");
  
  // Clear previous chart
  if (window.lastScoresChart) {
    window.lastScoresChart.destroy();
  }

  if (lastScores.length === 0) {
    canvas.style.display = "none";
    return;
  }

  canvas.style.display = "block";
  
  const labels = lastScores.slice(-5).map((_, i) => `משחק ${i + 1}`);
  const data = lastScores.slice(-5).map(s => s.score);

  window.lastScoresChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'ניקוד',
        data: data,
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: Math.max(...data) + 2
        }
      }
    }
  });
}

function showProgressScreen() {
  startScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
  endScreen.classList.add("hidden");
  progressScreen.classList.remove("hidden");
  
  showProgressChart();
}

function showProgressChart() {
  const ctx = progressChartCtx;
  const canvas = document.getElementById("progress-chart");
  
  // Clear previous chart
  if (window.progressChart) {
    window.progressChart.destroy();
  }

  // Get all scores data
  let allScores = [];
  for (let key in localStorage) {
    if (key.startsWith('lastScores_')) {
      const scores = JSON.parse(localStorage.getItem(key));
      allScores = allScores.concat(scores);
    }
  }

  // Filter by selected options
  const filterDiff = document.getElementById("filter-difficulty").value;
  const filterCount = document.getElementById("filter-count").value;
  
  let filteredScores = allScores;
  
  if (filterDiff !== 'all') {
    filteredScores = filteredScores.filter(s => {
      const modeKey = Object.keys(localStorage).find(k => 
        k.startsWith('lastScores_') && 
        localStorage.getItem(k).includes(JSON.stringify(s))
      );
      return modeKey && modeKey.split('_')[1] === filterDiff;
    });
  }
  
  if (filterCount !== 'all') {
    filteredScores = filteredScores.filter(s => {
      const modeKey = Object.keys(localStorage).find(k => 
        k.startsWith('lastScores_') && 
        localStorage.getItem(k).includes(JSON.stringify(s))
      );
      return modeKey && modeKey.split('_')[2] === filterCount;
    });
  }

  if (filteredScores.length === 0) {
    canvas.style.display = "none";
    return;
  }

  canvas.style.display = "block";

  // Group by date (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const groupedScores = {};
  filteredScores.forEach(score => {
    const date = new Date(score.date);
    if (date >= thirtyDaysAgo) {
      const dateStr = date.toLocaleDateString('he-IL');
      if (!groupedScores[dateStr]) {
        groupedScores[dateStr] = [];
      }
      groupedScores[dateStr].push(score.score);
    }
  });

  const labels = Object.keys(groupedScores).sort();
  const data = labels.map(date => {
    const scores = groupedScores[date];
    return scores.reduce((a, b) => a + b, 0) / scores.length; // Average score per day
  });

  window.progressChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'ניקוד ממוצע',
        data: data,
        borderColor: '#4caf50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

function createConfetti() {
  // Simple confetti effect
  for (let i = 0; i < 50; i++) {
    setTimeout(() => {
      const confetti = document.createElement('div');
      confetti.style.position = 'fixed';
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.top = '-10px';
      confetti.style.width = '10px';
      confetti.style.height = '10px';
      confetti.style.backgroundColor = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'][Math.floor(Math.random() * 6)];
      confetti.style.borderRadius = '50%';
      confetti.style.pointerEvents = 'none';
      confetti.style.zIndex = '1000';
      confetti.style.animation = 'fall 3s linear forwards';
      
      document.body.appendChild(confetti);
      
      setTimeout(() => {
        document.body.removeChild(confetti);
      }, 3000);
    }, i * 100);
  }
}

// Add CSS animation for confetti
const style = document.createElement('style');
style.textContent = `
  @keyframes fall {
    to {
      transform: translateY(100vh) rotate(360deg);
    }
  }
`;
document.head.appendChild(style);

// Wait for DOM to be fully loaded before initializing
document.addEventListener('DOMContentLoaded', function() {
  // Debug: Check if data is loaded
  console.log('Folders data loaded:', foldersData);
  console.log('Person names loaded:', personNames);
  
  // Setup event listeners
  setupStartScreenListeners();

  // Load best scores on startup
  loadBestScores();
  updateBestScoresUI();

  // Setup progress screen filters
  document.getElementById("filter-difficulty").addEventListener("change", showProgressChart);
  document.getElementById("filter-count").addEventListener("change", showProgressChart);
});

