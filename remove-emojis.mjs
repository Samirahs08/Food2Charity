import fs from 'fs';
import path from 'path';

const srcDir = 'client/src';

// Comprehensive emoji regex
const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2702}-\u{27B0}\u{2600}-\u{26FF}\u{FE0F}\u{200D}\u{20E3}\u{2934}\u{2935}\u{25AA}-\u{25FE}\u{2B05}-\u{2B07}\u{2B1B}\u{2B1C}\u{2B50}\u{2B55}\u{231A}\u{231B}\u{2328}\u{23CF}\u{23E9}-\u{23F3}\u{23F8}-\u{23FA}\u{2122}\u{2139}\u{2194}-\u{21AA}\u{3030}\u{303D}\u{3297}\u{3299}]+/gu;

function walkDir(dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkDir(fullPath));
    } else if (entry.name.endsWith('.jsx') || entry.name.endsWith('.js')) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = walkDir(srcDir);
let totalFiles = 0;
let totalEmojis = 0;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf-8');
  const matches = content.match(emojiRegex);
  
  if (matches) {
    const newContent = content.replace(emojiRegex, '');
    fs.writeFileSync(file, newContent, 'utf-8');
    totalFiles++;
    totalEmojis += matches.length;
    console.log(`Updated: ${file} (${matches.length} emoji occurrences removed)`);
  }
}

console.log(`\nDone! ${totalEmojis} emoji occurrences removed from ${totalFiles} files.`);
