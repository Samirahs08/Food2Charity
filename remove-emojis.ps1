# Remove emojis from all JSX/JS files in client/src
# This script replaces emoji characters with empty strings while preserving text

$srcPath = "c:\Users\H S SAMIRA\Food2Charity\client\src"

# Get all .jsx and .js files
$files = Get-ChildItem -Path $srcPath -Recurse -Include *.jsx, *.js

# Comprehensive emoji regex pattern covering all Unicode emoji ranges
# This matches:
# - Emoticons (U+1F600-1F64F)
# - Misc Symbols & Pictographs (U+1F300-1F5FF)
# - Transport & Map (U+1F680-1F6FF)
# - Supplemental Symbols (U+1F900-1F9FF)
# - Additional Symbols (U+1FA00-1FAD6)
# - Dingbats subset (U+2702-27B0)
# - Misc symbols (U+2600-26FF)
# - Various individual symbols
# - Variation selectors and ZWJ sequences

$emojiPattern = '[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2702}-\u{27B0}\u{2600}-\u{26FF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{2934}\u{2935}\u{25AA}-\u{25FE}\u{2B05}-\u{2B07}\u{2B1B}\u{2B1C}\u{2B50}\u{2B55}\u{231A}\u{231B}\u{2328}\u{23CF}\u{23E9}-\u{23F3}\u{23F8}-\u{23FA}\u{2122}\u{2139}\u{2194}-\u{21AA}\u{3030}\u{303D}\u{3297}\u{3299}]+'

$totalReplacements = 0

foreach ($file in $files) {
    $content = [System.IO.File]::ReadAllText($file.FullName)
    $newContent = [regex]::Replace($content, $emojiPattern, '')
    
    if ($content -ne $newContent) {
        # Count replacements
        $matches = [regex]::Matches($content, $emojiPattern)
        $totalReplacements += $matches.Count
        
        [System.IO.File]::WriteAllText($file.FullName, $newContent)
        Write-Host "Updated: $($file.FullName) ($($matches.Count) emojis removed)"
    }
}

Write-Host "`nDone! Total emojis removed: $totalReplacements"
