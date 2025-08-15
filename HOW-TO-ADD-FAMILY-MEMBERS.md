# How to Add New Family Members 🆕👨‍👩‍👧‍👦

## Quick Start Guide

### 1. Create a New Folder 📁
In the `images/` directory, create a new folder with the person's name in Hebrew:
```
images/
├── יעל אמא שלך/          ← NEW FOLDER
├── דני הבן שלך/           ← NEW FOLDER  
├── רותי אחותך/           ← NEW FOLDER
└── [existing folders...]
```

### 2. Add Photos 📸
Put photos in the new folder:
```
images/יעל אמא שלך/
├── 1.jpg
├── 2.jpg
├── 3.jpg
├── 4.jpg
└── 5.jpg
```

**Supported formats**: .jpg, .jpeg, .png, .gif, .bmp, .webp

### 3. Update the Game 🔄

**Windows users:**
- Double-click `update-game.bat`

**Mac/Linux users:**
- Double-click `update-game.sh` (or run `./update-game.sh` in terminal)

**Manual (if you have Node.js):**
```bash
node generate-html-data.js
```

### 4. Play! 🎮
- Double-click `index.html` to start the game
- Your new family member will appear in the game!

## Example: Adding "יעל אמא שלך"

1. **Create folder**: `images/יעל אמא שלך/`
2. **Add photos**: Copy 5 photos into the folder
3. **Update game**: Run the update script
4. **Play**: Open `index.html` and start a new game

## What Happens Behind the Scenes

The update script:
- ✅ Scans all folders in `images/`
- ✅ Finds all photos in each folder
- ✅ Generates the game data automatically
- ✅ Embeds everything into `index.html`
- ✅ Creates a completely standalone game

## Tips 💡

- **Photo names**: Use simple names like `1.jpg`, `2.jpg` (avoid spaces and special characters)
- **Photo count**: Add at least 3-5 photos per person for variety
- **Photo quality**: Use clear, recognizable photos
- **Update regularly**: Run the update script whenever you add new photos

## Troubleshooting 🔧

**Photos not showing?**
- Check file extensions (.jpg, .png, etc.)
- Make sure photos are actually in the folder
- Run the update script again

**Game not working?**
- Verify `index.html` exists and is not corrupted
- Check that you have photos in the `images/` directory
- Try refreshing the browser

---

**That's it! The game automatically includes all family members from the `images/` folder.** 🎉 