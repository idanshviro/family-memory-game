const fs = require('fs');
const path = require('path');

// Function to recursively scan directories and build foldersData
function scanImagesDirectory(dirPath) {
  const foldersData = {};
  
  try {
    // Read the images directory
    const items = fs.readdirSync(dirPath);
    
    items.forEach(item => {
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        // This is a person's folder
        const personName = item;
        const images = [];
        
        // Read all files in the person's folder
        const personFiles = fs.readdirSync(fullPath);
        personFiles.forEach(file => {
          const filePath = path.join(fullPath, file);
          const fileStat = fs.statSync(filePath);
          
          if (fileStat.isFile()) {
            // Check if it's an image file
            const ext = path.extname(file).toLowerCase();
            if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'].includes(ext)) {
              // Convert to relative path from images/ directory
              const relativePath = path.relative('images', filePath).replace(/\\/g, '/');
              images.push(`images/${relativePath}`);
            }
          }
        });
        
        if (images.length > 0) {
          foldersData[personName] = images;
        }
      }
    });
    
    return foldersData;
  } catch (error) {
    console.error('Error scanning images directory:', error);
    return {};
  }
}

// Read the game.js file to embed it
function readGameJS() {
  try {
    return fs.readFileSync('js/game.js', 'utf8');
  } catch (error) {
    console.error('Error reading game.js:', error);
    return '// Error: Could not load game.js';
  }
}

// Read the style.css file to embed it
function readStyleCSS() {
  try {
    return fs.readFileSync('css/style.css', 'utf8');
  } catch (error) {
    console.error('Error reading style.css:', error);
    return '/* Error: Could not load style.css */';
  }
}

// Generate the data
const imagesDir = path.join(__dirname, 'images');
const foldersData = scanImagesDirectory(imagesDir);

// Create the JavaScript code that will be embedded in HTML
const jsCode = `// Auto-generated foldersData - DO NOT EDIT MANUALLY
// Generated on: ${new Date().toISOString()}
// Run 'node generate-html-data.js' to regenerate

const foldersData = ${JSON.stringify(foldersData, null, 2)};
const personNames = Object.keys(foldersData);

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { foldersData, personNames };
}`;

// Create the complete standalone HTML with embedded CSS and JS
const standaloneHtml = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>משחק זיכרון משפחתי</title>
<style>
${readStyleCSS()}
</style>
</head>
<body>

<div id="start-screen" class="screen">
  <h1>משחק זיכרון משפחתי 🧠🎉</h1>

  <div class="option-group">
    <h2>דרגת קושי</h2>
    <button class="difficulty-btn" data-difficulty="3">😎 בינוני (3 תשובות)</button>
    <button class="difficulty-btn" data-difficulty="4">🧠 קשה (4 תשובות)</button>
  </div>

  <div class="option-group">
    <h2>כמה שאלות?</h2>
    <button class="question-count-btn" data-count="10">10 שאלות</button>
    <button class="question-count-btn" data-count="20">20 שאלות</button>
    <button class="question-count-btn" data-count="40">40 שאלות</button>
  </div>

  <div id="best-scores-container">
    <h2>השיאים שלך 📊</h2>
    <div id="best-scores"></div>
  </div>

  <button id="start-game-btn" disabled>▶️ התחל משחק</button>
  <button id="progress-btn">📈 טבלת התקדמות</button>
</div>

<div id="game-screen" class="screen hidden">
  <div id="scoreboard">
    <div>ניקוד: <span id="current-score">0</span></div>
    <div>השיא במצב זה: <span id="best-score">0</span></div>
  </div>
  <div id="question-number"></div>
  <div id="image-container"></div>
  <div id="answers-container"></div>
  <button id="next-btn" class="hidden">הבא ➡️</button>
</div>

<div id="end-screen" class="screen hidden">
  <h1>🎉 המשחק נגמר! 🎉</h1>
  <p>הניקוד שלך: <span id="final-score"></span></p>
  <p id="new-high-score" class="hidden">👏 שיא חדש! 👏</p>

  <canvas id="last-scores-chart" width="400" height="200"></canvas>

  <button id="play-again-btn">🔄 שחק שוב</button>
  <button id="end-progress-btn">📈 טבלת התקדמות</button>
</div>

<div id="progress-screen" class="screen hidden">
  <h2>טבלת התקדמות</h2>
  <div class="filter-group">
    <label for="filter-difficulty">בחר דרגת קושי:</label>
    <select id="filter-difficulty">
      <option value="all">הכל</option>
      <option value="3">😎 בינוני</option>
      <option value="4">🧠 קשה</option>
    </select>

    <label for="filter-count">בחר מספר שאלות:</label>
    <select id="filter-count">
      <option value="all">הכל</option>
      <option value="10">10</option>
      <option value="20">20</option>
      <option value="40">40</option>
    </select>
  </div>

  <canvas id="progress-chart" width="600" height="300"></canvas>
  <button id="progress-back-btn">⬅️ חזור</button>
</div>

<audio id="sound-correct" src="sounds/correct.mp3"></audio>
<audio id="sound-wrong" src="sounds/wrong.mp3"></audio>

<script src="js/chart.min.js"></script>
<script>
${jsCode}
</script>
<script>
${readGameJS()}
</script>

</body>
</html>`;

// Write the standalone HTML file
fs.writeFileSync('index.html', standaloneHtml);

console.log('✅ Generated complete standalone HTML successfully!');
console.log('📁 Found folders:', Object.keys(foldersData));
console.log('🖼️  Total images:', Object.values(foldersData).flat().length);
console.log('\n📄 Files created:');
console.log('  - index.html (complete standalone game)');
console.log('\n💡 To regenerate, run: node generate-html-data.js');
console.log('🌐 The game now works completely offline - just double-click index.html!');
console.log('📱 All CSS and JavaScript is embedded in the HTML file'); 