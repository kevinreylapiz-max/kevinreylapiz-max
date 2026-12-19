$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$repoRoot = Split-Path -Parent $PSScriptRoot
$sep = [string][System.IO.Path]::DirectorySeparatorChar

$allowedDark = @(
    "#080B12","#0E1420","#141C2B","#1B2436","#222E44","#334566",
    "#F0F6FC","#C6D3E3","#8A9BB5","#38BDF8","#0C2438","#818CF8","#34D399"
)
$allowedLight = @(
    "#F7F9FC","#FFFFFF","#EEF2F8","#E2E8F0","#CBD5E1","#94A3B8",
    "#0F172A","#334155","#475569","#0284C7","#E0F2FE","#4F46E5","#059669"
)
$bannedCopyRe = '(?i)\b(open\s+to\s+(junior|roles|work|opportunities|hiring)|hire\s+me|looking\s+for\s+a\s+job|available\s+for\s+hire)\b'

$errors = New-Object System.Collections.Generic.List[string]
$minFont = 999.0
$coreMotion = 0
$galleryMotion = 0

function Test-SvgFile {
    param([System.IO.FileInfo]$File, [string]$Label, [ref]$MotionRef)
    $raw = [System.IO.File]::ReadAllText($File.FullName, $utf8NoBom)
    try { [void]([xml]$raw) } catch { $errors.Add("Invalid XML in $Label : $($_.Exception.Message)"); return }
    $palette = if ($File.Name -like "*-dark.svg") { $allowedDark } elseif ($File.Name -like "*-light.svg") { $allowedLight } else { $null }
    if ($null -eq $palette) {
        $errors.Add("Unexpected SVG naming (expected -dark/-light): $Label")
    } else {
        foreach ($m in [regex]::Matches($raw, '#[0-9A-Fa-f]{6}')) {
            $hx = $m.Value.ToUpperInvariant()
            if ($palette -notcontains $hx) { $errors.Add("Stray hex $hx in $Label") }
        }
    }
    if ($raw -match '\brgb\s*\(|\brgba\s*\(|\bhsl\s*\(|\bhsla\s*\(') { $errors.Add("Disallowed rgb()/hsl() in $Label") }
    if ($raw -match '<animate') { $errors.Add("Disallowed SMIL <animate> in $Label") }
    if ($raw -match '@keyframes') {
        if ($raw -notmatch 'prefers-reduced-motion:\s*reduce') { $errors.Add("Missing prefers-reduced-motion guard in $Label") }
        else { $MotionRef.Value = $MotionRef.Value + 1 }
    }
    foreach ($fm in [regex]::Matches($raw, 'font-size="([0-9.]+)"')) {
        $sz = [double]$fm.Groups[1].Value
        if ($sz -lt $script:minFont) { $script:minFont = $sz }
        if ($sz -lt 11.5) { $errors.Add("Font size ${sz}px below 11.5px in $Label") }
    }
    if ($raw -match $bannedCopyRe) { $errors.Add("Role-seeking banner wording in $Label") }
}

$assetsDir = Join-Path $repoRoot "assets"
$svgs = @(Get-ChildItem -LiteralPath $assetsDir -Filter "*.svg" -File | Sort-Object Name)
if ($svgs.Count -ne 16) { $errors.Add("Expected 16 SVGs in assets/, found $($svgs.Count)") }
foreach ($f in $svgs) { Test-SvgFile -File $f -Label ("assets/" + $f.Name) -MotionRef ([ref]$coreMotion) }

$galDir = Join-Path $assetsDir "gallery"
$galSvgs = if (Test-Path -LiteralPath $galDir) { @(Get-ChildItem -LiteralPath $galDir -Filter "*.svg" -File | Sort-Object Name) } else { @() }
if ($galSvgs.Count -ne 64) { $errors.Add("Expected 64 SVGs in assets/gallery/, found $($galSvgs.Count)") }
foreach ($gf in $galSvgs) { Test-SvgFile -File $gf -Label ("assets/gallery/" + $gf.Name) -MotionRef ([ref]$galleryMotion) }

$dataPath = Join-Path (Join-Path $repoRoot "data") "contributions.json"
if (-not (Test-Path -LiteralPath $dataPath -PathType Leaf)) {
    $errors.Add("Missing data/contributions.json")
} else {
    try {
        $dObj = [System.IO.File]::ReadAllText($dataPath, $utf8NoBom) | ConvertFrom-Json
        if ($null -eq $dObj.totals -or $dObj.weeks.Count -lt 50) { $errors.Add("Invalid data/contributions.json schema") }
        $flagPath = Join-Path $galDir "32-hybrid-telemetry-pulse-dark.svg"
        if (Test-Path -LiteralPath $flagPath -PathType Leaf) {
            $fRaw = [System.IO.File]::ReadAllText($flagPath, $utf8NoBom)
            $totFmt = ([int]$dObj.totals.total).ToString("N0", [System.Globalization.CultureInfo]::InvariantCulture)
            if ($fRaw -notmatch [regex]::Escape($totFmt)) { $errors.Add("Flagship SVG missing live total $totFmt") }
        }
    } catch { $errors.Add("Failed parsing data/contributions.json: $($_.Exception.Message)") }
}

$readmePath = Join-Path $repoRoot "README.md"
$readmeText = [System.IO.File]::ReadAllText($readmePath, $utf8NoBom)
$bt3 = ([string][char]96) * 3
$fences = [regex]::Matches($readmeText, [regex]::Escape($bt3)).Count
if ($fences -ne 4) { $errors.Add("Expected 4 Mermaid fence markers in README.md, found $fences") }
if ($readmeText -match $bannedCopyRe) { $errors.Add("Role-seeking wording in README.md") }

$mdFiles = @(
    Get-ChildItem -LiteralPath $repoRoot -Filter "*.md" -File
    Get-ChildItem -LiteralPath (Join-Path $repoRoot "docs") -Filter "*.md" -File
    Get-ChildItem -LiteralPath (Join-Path $repoRoot "evidence") -Filter "*.md" -File
) | Sort-Object FullName

$fenceRx = "(?s)" + [regex]::Escape($bt3) + ".*?" + [regex]::Escape($bt3)
$checkedLinks = 0
$checkedAnchors = 0
foreach ($mf in $mdFiles) {
    $raw = [System.IO.File]::ReadAllText($mf.FullName, $utf8NoBom)
    $rel = $mf.FullName.Substring($repoRoot.Length + 1).Replace($sep, "/")
    $noFences = [regex]::Replace($raw, $fenceRx, "")
    if ($rel -notin @("README.md", "AGENTS.md")) {
        if ($raw -notmatch '<!-- PORTFOLIO-NAV-START -->') { $errors.Add("Missing unified header nav in $rel") }
        if ($raw -notmatch '<!-- PORTFOLIO-FOOTER-START -->') { $errors.Add("Missing unified footer nav in $rel") }
        if ($raw -match 'img\.shields\.io') { $errors.Add("Legacy shields.io badge still present in $rel") }
    }
    $slugs = New-Object System.Collections.Generic.HashSet[string]
    foreach ($hm in [regex]::Matches($noFences, '(?m)^#{1,6}\s+(.+?)\s*$')) {
        $h = $hm.Groups[1].Value.Trim().ToLowerInvariant()
        $h = [regex]::Replace($h, '<[^>]+>', '')
        $slug = (($h -replace '[^a-z0-9\s-]', '') -replace ' ', '-')
        [void]$slugs.Add($slug)
    }
    $targets = New-Object System.Collections.Generic.List[string]
    foreach ($m in [regex]::Matches($noFences, '\[[^\]]*\]\(([^)\s]+)[^)]*\)') ) { $targets.Add($m.Groups[1].Value) }
    foreach ($m in [regex]::Matches($noFences, '(?:href|src|srcset)="([^"]+)"')) { $targets.Add($m.Groups[1].Value) }
    $dir = Split-Path -Parent $mf.FullName
    foreach ($t in $targets) {
        $clean = $t.Trim()
        if (-not $clean -or $clean -match '^(https?:|mailto:)') { continue }
        if ($clean.StartsWith("#")) {
            $checkedAnchors++
            $a = $clean.Substring(1)
            if (-not $slugs.Contains($a)) { $errors.Add("Broken anchor '#$a' in $rel") }
            continue
        }
        $checkedLinks++
        $pPart = ($clean -split '#')[0]
        $normPart = $pPart -replace '[/\\]', $sep
        $resolved = [System.IO.Path]::GetFullPath((Join-Path $dir $normPart))
        if (-not (Test-Path -LiteralPath $resolved)) { $errors.Add("Broken local link '$clean' in $rel") }
    }
}

if ($errors.Count -gt 0) {
    Write-Host "VERIFY: FAIL ($($errors.Count) issues)" -ForegroundColor Red
    foreach ($e in $errors | Select-Object -First 40) { Write-Host "  - $e" -ForegroundColor Red }
    exit 1
}

Write-Host ("VERIFY: PASS | core_svgs={0}/16 | gallery_svgs={1}/64 | min_font={2}px | motion_guards=core:{3}/gal:{4} | docs={5} | links={6} | anchors={7}" -f $svgs.Count, $galSvgs.Count, $minFont, $coreMotion, $galleryMotion, $mdFiles.Count, $checkedLinks, $checkedAnchors) -ForegroundColor Green
exit 0
