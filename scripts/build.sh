#!/bin/bash

# Google Search Shortcuts - Build Script

set -e

echo "🔧 Building Google Search Shortcuts..."

# Clean previous build
if [ -d "dist" ]; then
  echo "🧹 Cleaning previous build..."
  rm -rf dist
fi

# Build with Vite
echo "📦 Building with Vite..."
npm run build

# Copy manifest and assets
echo "📋 Copying manifest and assets..."
cp manifest.json dist/

# Create placeholder icons (you can replace these with actual icons)
mkdir -p dist/icons
echo "Creating placeholder icons..."

# For now, we'll skip icon creation as it requires image generation
# In a real project, you would add actual icon files here

echo "✅ Build completed successfully!"
echo "📁 Output directory: dist/"

# Validate the build
echo "🔍 Validating build..."
if [ ! -f "dist/manifest.json" ]; then
  echo "❌ manifest.json not found in dist/"
  exit 1
fi

if [ ! -f "dist/content-script.js" ]; then
  echo "❌ content-script.js not found in dist/"
  exit 1
fi

echo "✅ Build validation passed!"

# Show build size
echo "📊 Build size:"
du -sh dist/