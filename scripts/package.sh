#!/bin/bash

# Google Search Shortcuts - Package Script

set -e

echo "📦 Packaging Google Search Shortcuts for Chrome Web Store..."

# Run build first
echo "🔧 Running build..."
./scripts/build.sh

# Create package
PACKAGE_NAME="google-search-shortcuts-$(date +%Y%m%d-%H%M%S).zip"

echo "🗜️  Creating package: $PACKAGE_NAME"

# Create zip file
cd dist
zip -r "../$PACKAGE_NAME" .
cd ..

echo "✅ Package created successfully!"
echo "📦 Package file: $PACKAGE_NAME"

# Show package info
echo "📊 Package info:"
ls -lh "$PACKAGE_NAME"
echo ""

echo "🚀 Ready for Chrome Web Store upload!"
echo ""
echo "Next steps:"
echo "1. Go to Chrome Developer Dashboard"
echo "2. Upload $PACKAGE_NAME"
echo "3. Fill in store listing details"
echo "4. Submit for review"