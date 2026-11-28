const fs = require('fs');
const path = require('path');

const cssPath = path.join('d:', 'WINNER', 'kirana-storefront', 'frontend', 'src', 'index.css');
let css = fs.readFileSync(cssPath, 'utf8');

css = css.replace(/--bg-main:\s*[^;]+;/, '--bg-main: #f5f5f5;'); // very light silver
css = css.replace(/--ink-900:\s*[^;]+;/, '--ink-900: #333333;'); // dark gray
css = css.replace(/--ink-700:\s*[^;]+;/, '--ink-700: #555555;'); // medium gray
css = css.replace(/--brand-accent:\s*[^;]+;/, '--brand-accent: #d4af37;'); // gold
css = css.replace(/--brand-secondary:\s*[^;]+;/, '--brand-secondary: #a8a9ad;'); // silver
css = css.replace(/--glass-bg:\s*[^;]+;/, '--glass-bg: rgba(255, 255, 255, 0.85);');
css = css.replace(/--glass-border:\s*[^;]+;/, '--glass-border: rgba(212, 175, 55, 0.3);');

css = css.replace(/rgba\(138,\s*214,\s*92,\s*0\.32\)/g, 'rgba(212, 175, 55, 0.15)'); // gold
css = css.replace(/rgba\(39,\s*129,\s*69,\s*0\.18\)/g, 'rgba(168, 169, 173, 0.12)'); // silver
css = css.replace(/rgba\(21,\s*43,\s*26,\s*0\.06\)/g, 'rgba(51, 51, 51, 0.04)'); // dark gray
css = css.replace(/rgba\(255,\s*255,\s*255,\s*0\.05\)/g, 'rgba(0, 0, 0, 0.05)'); // dark inner shadow

fs.writeFileSync(cssPath, css);

const homePath = path.join('d:', 'WINNER', 'kirana-storefront', 'frontend', 'src', 'pages', 'HomePage.jsx');
let home = fs.readFileSync(homePath, 'utf8');

home = home.replace(/text-white/g, 'text-gray-900');
home = home.replace(/text-gray-200/g, 'text-gray-800');
home = home.replace(/text-gray-400/g, 'text-gray-600');
home = home.replace(/bg-\[#0a150f\]\/80/g, 'bg-white/90');
home = home.replace(/border-\[#1a2e20\]/g, 'border-yellow-500/30');

fs.writeFileSync(homePath, home);

const layoutPath = path.join('d:', 'WINNER', 'kirana-storefront', 'frontend', 'src', 'components', 'ReVamPpLayout.jsx');
let layout = fs.readFileSync(layoutPath, 'utf8');

layout = layout.replace(/text-white/g, 'text-gray-900');
layout = layout.replace(/text-gray-300/g, 'text-gray-700');
layout = layout.replace(/text-gray-400/g, 'text-gray-600');
layout = layout.replace(/text-\[#ccff00\]/g, 'text-yellow-600');
layout = layout.replace(/hover:text-white/g, 'hover:text-gray-900');

fs.writeFileSync(layoutPath, layout);

console.log('Fixed CSS and colors.');
