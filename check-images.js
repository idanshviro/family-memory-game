const fs = require('fs');
const path = require('path');

// Read the HTML file
const htmlContent = fs.readFileSync('index.html', 'utf8');

// Extract the foldersData from the HTML
const foldersDataMatch = htmlContent.match(/const foldersData = ({[\s\S]*?});/);
if (!foldersDataMatch) {
  console.error('Could not find foldersData in HTML');
  process.exit(1);
}

// Parse the foldersData
let foldersData;
try {
  // Remove the 'const foldersData = ' part and parse the JSON
  const jsonStr = foldersDataMatch[1];
  foldersData = eval('(' + jsonStr + ')');
} catch (error) {
  console.error('Error parsing foldersData:', error);
  process.exit(1);
}

console.log('🔍 Checking image paths...\n');

let totalImages = 0;
let missingImages = 0;
let existingImages = 0;

for (const [person, images] of Object.entries(foldersData)) {
  console.log(`👤 ${person}:`);
  
  for (const imagePath of images) {
    totalImages++;
    
    if (fs.existsSync(imagePath)) {
      console.log(`  ✅ ${imagePath}`);
      existingImages++;
    } else {
      console.log(`  ❌ ${imagePath} - MISSING!`);
      missingImages++;
    }
  }
  console.log('');
}

console.log('📊 Summary:');
console.log(`  Total images: ${totalImages}`);
console.log(`  Existing: ${existingImages}`);
console.log(`  Missing: ${missingImages}`);

if (missingImages === 0) {
  console.log('\n🎉 All images are connected correctly!');
} else {
  console.log(`\n⚠️  ${missingImages} images are missing. Please check the paths above.`);
}
