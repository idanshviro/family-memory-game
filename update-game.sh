#!/bin/bash

echo "🎉 Updating Family Memory Game... 🎉"
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    echo
    echo "📥 To install Node.js:"
    echo "   1. Go to https://nodejs.org/"
    echo "   2. Download and install the LTS version"
    echo "   3. Restart this script"
    echo
    read -p "Press Enter to continue..."
    exit 1
fi

echo "✅ Node.js found! Generating game data..."
echo

# Run the generation script
node generate-html-data.js

if [ $? -eq 0 ]; then
    echo
    echo "🎯 Game updated successfully!"
    echo "🌐 You can now double-click index.html to play"
    echo
    echo "💡 To add new family members:"
    echo "   1. Create a new folder in the images/ directory"
    echo "   2. Add photos to that folder"
    echo "   3. Run this script again"
    echo
else
    echo
    echo "❌ Error updating game. Please check the error messages above."
    echo
fi

read -p "Press Enter to continue..." 