$content = Get-Content -Path 'd:\Codes\Winter Arc\Project\SyncSpacee\text'
$maxChars = 4000
$partNum = 1
$currentChunk = ''

foreach ($line in $content) {
    $lineWithNewline = $line + "`r`n"
    if (($currentChunk.Length + $lineWithNewline.Length) -gt $maxChars -and $currentChunk.Length -gt 0) {
        $outFile = "d:\Codes\Winter Arc\Project\SyncSpacee\text_part$partNum.txt"
        Set-Content -Path $outFile -Value $currentChunk.TrimEnd() -NoNewline
        Write-Host "Part $partNum : $($currentChunk.Length) chars"
        $partNum++
        $currentChunk = ''
    }
    $currentChunk += $lineWithNewline
}

# Write remaining
if ($currentChunk.Length -gt 0) {
    $outFile = "d:\Codes\Winter Arc\Project\SyncSpacee\text_part$partNum.txt"
    Set-Content -Path $outFile -Value $currentChunk.TrimEnd() -NoNewline
    Write-Host "Part $partNum : $($currentChunk.Length) chars"
}

Write-Host "`nTotal parts: $partNum"
