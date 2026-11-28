const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');

      // Replace generic grays and whites with dark silver / gold variants
      content = content.replace(/text-gray-\d{3}/g, 'text-[#3f3f3f]');
      content = content.replace(/text-\[#c0c0c0\]/g, 'text-[#4a4a4a]');
      content = content.replace(/text-\[#f0f0f0\]/g, 'text-[#333333]');
      content = content.replace(/text-\[#5c4033\]/g, 'text-[#4a3b1c]'); // Darker goldish brown
      content = content.replace(/text-\[#d4af37\]/g, 'text-[#9c7a1c]'); // Darker gold for text
      content = content.replace(/text-\[#4a4a4a\]/g, 'text-[#333333]');
      
      // bg
      content = content.replace(/bg-white/g, 'bg-[#f5f5f5]');
      content = content.replace(/bg-\[#f0f0f0\]/g, 'bg-[#e5e4e2]');

      fs.writeFileSync(fullPath, content);
    }
  }
}

processDir(path.join('d:', 'WINNER', 'kirana-storefront', 'frontend', 'src'));
console.log('Fixed JSX contrast');
