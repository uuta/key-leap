#!/usr/bin/env node

/**
 * Create placeholder icons for Chrome extension
 * This creates simple colored squares as placeholders
 */

const fs = require('fs');
const path = require('path');

// Simple SVG template for icons
const createSVG = (size, backgroundColor = '#4285f4', textColor = '#ffffff') => `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="${backgroundColor}" rx="4"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" 
        fill="${textColor}" font-family="Arial, sans-serif" 
        font-size="${Math.floor(size * 0.6)}" font-weight="bold">K</text>
</svg>`;

// Create icons directory
const iconsDir = path.join(__dirname, '../assets/icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Create SVG icons
const sizes = [16, 48, 128];
sizes.forEach(size => {
  const svgContent = createSVG(size);
  const fileName = `icon${size}.svg`;
  const filePath = path.join(iconsDir, fileName);
  
  fs.writeFileSync(filePath, svgContent);
  console.log(`Created ${fileName}`);
});

console.log('✅ Placeholder icons created successfully!');
console.log('💡 For production, replace these with proper PNG icons.');
console.log('📁 Icons location: assets/icons/');