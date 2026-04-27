# Step 1: Transform the text
$lines = Get-Content -Path 'd:\Codes\Winter Arc\Project\SyncSpacee\text'
$result = @()
$lastDate = ''

foreach ($line in $lines) {
    # Skip lines with <Media omitted>
    if ($line -match '<Media omitted>') { continue }
    # Skip system messages (security code changes, timer updates, empty dated lines)
    if ($line -match 'Your security code with') { continue }
    if ($line -match 'The message timer was updated') { continue }
    if ($line -match 'turned off disappearing messages') { continue }

    # Extract date from the line if it has the date/time pattern
    if ($line -match '^(\d{2}/\d{2}/\d{2}), \d{2}:\d{2} - ') {
        $currentDate = $Matches[1]
        if ($currentDate -ne $lastDate) {
            if ($lastDate -ne '') {
                $result += ''
            }
            $result += "--- $currentDate ---"
            $lastDate = $currentDate
        }
        $line = $line -replace '^\d{2}/\d{2}/\d{2}, \d{2}:\d{2} - ', ''
    }

    # Replace names
    $line = $line -replace 'Parth Soni:', 'p:'
    $line = $line -replace 'Mumal:', 'm:'

    $result += $line
}

$result | Set-Content -Path 'd:\Codes\Winter Arc\Project\SyncSpacee\text'
Write-Host "Transform done. Total lines: $($result.Count)"

# Step 2: Clean up old split files
Get-ChildItem 'd:\Codes\Winter Arc\Project\SyncSpacee' -Filter 'text_part*.txt' | Remove-Item -Force
# Clean up old month folders if they exist
$monthNames = @('Dec_2024','Jan_2025','Feb_2025','Mar_2025','Apr_2025','May_2025','Jun_2025','Oct_2025','Nov_2025','Jan_2026','Feb_2026','Mar_2026')
foreach ($m in $monthNames) {
    $dir = Join-Path 'd:\Codes\Winter Arc\Project\SyncSpacee' $m
    if (Test-Path $dir) { Remove-Item $dir -Recurse -Force }
}

# Step 3: Split by month into folders, with 4000 char limit per file
$transformed = Get-Content -Path 'd:\Codes\Winter Arc\Project\SyncSpacee\text'
$monthMap = @{}  # month_key -> list of lines
$currentMonth = 'unknown'

# Map month numbers to names
$monthLookup = @{
    '01' = 'Jan'; '02' = 'Feb'; '03' = 'Mar'; '04' = 'Apr';
    '05' = 'May'; '06' = 'Jun'; '07' = 'Jul'; '08' = 'Aug';
    '09' = 'Sep'; '10' = 'Oct'; '11' = 'Nov'; '12' = 'Dec'
}

foreach ($line in $transformed) {
    # Detect date divider to determine month
    if ($line -match '^--- (\d{2})/(\d{2})/(\d{2}) ---$') {
        $day = $Matches[1]
        $monthNum = $Matches[2]
        $yearShort = $Matches[3]
        $yearFull = "20$yearShort"
        $monthName = $monthLookup[$monthNum]
        $currentMonth = "${monthName}_${yearFull}"
    }

    if (-not $monthMap.ContainsKey($currentMonth)) {
        $monthMap[$currentMonth] = @()
    }
    $monthMap[$currentMonth] += $line
}

# Now split each month's content into 4000-char files
$baseDir = 'd:\Codes\Winter Arc\Project\SyncSpacee'
foreach ($month in $monthMap.Keys | Sort-Object) {
    $monthDir = Join-Path $baseDir $month
    if (-not (Test-Path $monthDir)) {
        New-Item -ItemType Directory -Path $monthDir | Out-Null
    }

    $lines = $monthMap[$month]
    $partNum = 1
    $currentChunk = ''
    $maxChars = 4000

    foreach ($line in $lines) {
        $lineWithNewline = $line + "`r`n"
        if (($currentChunk.Length + $lineWithNewline.Length) -gt $maxChars -and $currentChunk.Length -gt 0) {
            $outFile = Join-Path $monthDir "part$partNum.txt"
            Set-Content -Path $outFile -Value $currentChunk.TrimEnd() -NoNewline
            Write-Host "$month/part$partNum.txt : $($currentChunk.Length) chars"
            $partNum++
            $currentChunk = ''
        }
        $currentChunk += $lineWithNewline
    }

    if ($currentChunk.Length -gt 0) {
        $outFile = Join-Path $monthDir "part$partNum.txt"
        Set-Content -Path $outFile -Value $currentChunk.TrimEnd() -NoNewline
        Write-Host "$month/part$partNum.txt : $($currentChunk.Length) chars"
    }
}

Write-Host "`nDone!"
