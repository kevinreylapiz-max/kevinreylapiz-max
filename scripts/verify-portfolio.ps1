$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$inv = [System.Globalization.CultureInfo]::InvariantCulture
$repoRoot = Split-Path -Parent $PSScriptRoot
$sep = [string][System.IO.Path]::DirectorySeparatorChar

$allowedDark = @(
    "#0A0C10","#11141B","#171B24","#1E232E","#2A303C","#414957",
    "#F4F3EE","#D0D7E2","#98A2B3","#E89B2D","#2A1F10","#FF5A1F","#34D399","#EF4444","#FFE3B0"
)
$allowedLight = @(
    "#F6F5F1","#FFFFFF","#EEECE5","#E3E0D7","#D3CFC4","#A9A598",
    "#121417","#272C35","#525864","#A8620C","#F7E8D0","#EA4C14","#047857","#DC2626","#B86E11"
)
$bannedCopyRe = '(?i)\b(open\s+to\s+(junior|roles|work|opportunities|hiring)|hire\s+me|looking\s+for\s+a\s+job|available\s+for\s+hire)\b'

$errors = New-Object System.Collections.Generic.List[string]
$minFont = 999.0
$coreMotion = 0
$galleryMotion = 0
$clipChecked = 0

function Try-Dbl {
    param([string]$Val, [ref]$Out)
    if ([string]::IsNullOrWhiteSpace($Val)) { return $false }
    return [double]::TryParse(($Val -replace '(?i)px$', '').Trim(), [System.Globalization.NumberStyles]::Float, $inv, $Out)
}

function Test-SvgFile {
    param([System.IO.FileInfo]$File, [string]$Label, [ref]$MotionRef, [bool]$IsGallery)
    $raw = [System.IO.File]::ReadAllText($File.FullName, $utf8NoBom)
    $doc = New-Object System.Xml.XmlDocument
    try { $doc.LoadXml($raw) } catch { $errors.Add("Invalid XML in $Label : $($_.Exception.Message)"); return }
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
    if ($raw -match 'filter\s*:\s*brightness') { $errors.Add("Disallowed css brightness filter in $Label") }
    if ($raw -match '@keyframes') {
        if ($raw -notmatch 'prefers-reduced-motion:\s*reduce') { $errors.Add("Missing prefers-reduced-motion guard in $Label") }
        else { $MotionRef.Value = $MotionRef.Value + 1 }
    }
    if ($raw -match 'scaleY|scale\(|rotate\(' -and $raw -notmatch 'transform-box') {
        $errors.Add("Missing transform-box on CSS transform in $Label")
    }
    foreach ($fm in [regex]::Matches($raw, 'font-size="([0-9.]+)"')) {
        $sz = [double]::Parse($fm.Groups[1].Value, $inv)
        if ($sz -lt $script:minFont) { $script:minFont = $sz }
        if ($sz -lt 11.5) { $errors.Add("Font size ${sz}px below 11.5px in $Label") }
    }
    if ($raw -match $bannedCopyRe) { $errors.Add("Role-seeking banner wording in $Label") }
    if ($IsGallery) {
        $ns = New-Object System.Xml.XmlNamespaceManager($doc.NameTable)
        $ns.AddNamespace("s", "http://www.w3.org/2000/svg")
        if ($doc.SelectNodes("//s:clipPath", $ns).Count -lt 1) { $errors.Add("Missing <clipPath> in $Label") }
        else { $script:clipChecked++ }
        foreach ($ap in $doc.SelectNodes("//*[@class='ms' and @stroke-dasharray]", $ns)) {
            if (-not $ap.HasAttribute("pathLength")) { $errors.Add("Animated stroke-dasharray missing pathLength in $Label") }
        }
        $vbParts = @($doc.DocumentElement.GetAttribute("viewBox") -split '[\s,]+' | Where-Object { $_ -ne "" })
        $vbW = 920.0; $vbH = 260.0
        if ($vbParts.Count -eq 4) { [void](Try-Dbl $vbParts[2] ([ref]$vbW)); [void](Try-Dbl $vbParts[3] ([ref]$vbH)) }
        $footerY = $vbH - 36.0
        foreach ($rc in $doc.SelectNodes("//s:rect", $ns)) {
            $x=0.0; $y=0.0; $w=0.0; $h=0.0
            [void](Try-Dbl $rc.GetAttribute("x") ([ref]$x)); [void](Try-Dbl $rc.GetAttribute("y") ([ref]$y))
            [void](Try-Dbl $rc.GetAttribute("width") ([ref]$w)); [void](Try-Dbl $rc.GetAttribute("height") ([ref]$h))
            if ($w -ge ($vbW - 80) -and $h -ge ($vbH - 80)) { continue }
            if ($x -lt -0.5 -or $y -lt -0.5 -or ($x + $w) -gt ($vbW + 0.5) -or ($y + $h) -gt ($vbH + 0.5)) {
                $errors.Add("Rect outside viewBox in $Label (x=$x y=$y w=$w h=$h)")
            }
            if ($y -gt 48 -and $y -lt 63 -and ($y + $h) -gt 65) { $errors.Add("Rect crosses header divider in $Label") }
            if ($y -lt $footerY -and ($y + $h) -gt ($footerY + 1) -and $h -lt 150) { $errors.Add("Rect crosses footer divider in $Label") }
            if ($x -gt 880 -and ($x + $w) -gt 892.5 -and $y -gt 64 -and $y -lt $footerY -and $w -lt 100) { $errors.Add("Rect past x=892 content lane in $Label") }
        }
        if ($File.Name -like "11-kpi-telemetry-board-*") {
            foreach ($tx in $doc.SelectNodes("//s:text", $ns)) {
                $fs = 12.0; $gy = 0.0
                [void](Try-Dbl $tx.GetAttribute("font-size") ([ref]$fs))
                [void](Try-Dbl $tx.GetAttribute("y") ([ref]$gy))
                if ($fs -ge 20) {
                    foreach ($ln in $doc.SelectNodes("//s:line", $ns)) {
                        $ly1=0.0; $ly2=0.0
                        [void](Try-Dbl $ln.GetAttribute("y1") ([ref]$ly1)); [void](Try-Dbl $ln.GetAttribute("y2") ([ref]$ly2))
                        if ([math]::Abs($ly1 - $ly2) -le 1 -and $ly1 -le $gy -and $ly1 -ge ($gy - $fs * 0.9)) { $errors.Add("Horizontal line slices KPI text in $Label") }
                    }
                }
            }
        }
        if ($File.Name -like "04-monthly-pill-ribbon-*") {
            $mLabels = New-Object System.Collections.Generic.List[string]
            foreach ($tx in $doc.SelectNodes("//s:text", $ns)) {
                $gy = 0.0; [void](Try-Dbl $tx.GetAttribute("y") ([ref]$gy))
                if ([math]::Abs($gy - 206) -lt 2) { $mLabels.Add($tx.InnerText.Trim()) }
            }
            $uniq = @($mLabels | Select-Object -Unique)
            if ($uniq.Count -ne $mLabels.Count) { $errors.Add("Duplicate month labels in $Label") }
        }
    }
}

$assetsDir = Join-Path $repoRoot "assets"
$svgs = @(Get-ChildItem -LiteralPath $assetsDir -Filter "*.svg" -File | Sort-Object Name)
if ($svgs.Count -ne 4) { $errors.Add("Expected 4 SVGs in assets/, found $($svgs.Count)") }
foreach ($f in $svgs) { Test-SvgFile -File $f -Label ("assets/" + $f.Name) -MotionRef ([ref]$coreMotion) -IsGallery $false }

$contribDir = Join-Path $assetsDir "contrib"
$contribSvgs = if (Test-Path -LiteralPath $contribDir) { @(Get-ChildItem -LiteralPath $contribDir -Filter "*.svg" -File | Sort-Object Name) } else { @() }
if ($contribSvgs.Count -ne 2) { $errors.Add("Expected exactly 2 SVGs in assets/contrib/, found $($contribSvgs.Count)") }
foreach ($cname in @("active-dark.svg", "active-light.svg")) {
    $cf = Join-Path $contribDir $cname
    if (-not (Test-Path -LiteralPath $cf -PathType Leaf)) {
        $errors.Add("Missing contribution graph SVG: assets/contrib/$cname")
    } else {
        Test-SvgFile -File (Get-Item -LiteralPath $cf) -Label ("assets/contrib/" + $cname) -MotionRef ([ref]$galleryMotion) -IsGallery $true
        $cItem = Get-Item -LiteralPath $cf
        if ($cItem.Length -lt 4000) { $errors.Add("Contrib SVG unexpectedly small ($($cItem.Length) B) in assets/contrib/$cname") }
        $cRaw = [System.IO.File]::ReadAllText($cItem.FullName, [System.Text.Encoding]::UTF8)
        if ($cRaw -notmatch 'clip-path=') { $errors.Add("Contrib SVG missing rendered body clip-path in assets/contrib/$cname") }
        if ($cRaw -match '<text[^>]*>[^<]*(\bundefined\b|\bNaN\b|\[object Object\])') { $errors.Add("Contrib SVG contains placeholder text in assets/contrib/$cname") }
    }
}

$dataPath = Join-Path (Join-Path $repoRoot "data") "contributions.json"
if (-not (Test-Path -LiteralPath $dataPath -PathType Leaf)) {
    $errors.Add("Missing data/contributions.json")
} else {
    try {
        $dObj = [System.IO.File]::ReadAllText($dataPath, $utf8NoBom) | ConvertFrom-Json
        if ($null -eq $dObj.totals -or $dObj.weeks.Count -lt 50) { $errors.Add("Invalid data/contributions.json schema") }
        $daySum = 0
        foreach ($wk in $dObj.weeks) { foreach ($dy in $wk.days) { $daySum += [int]$dy.count } }
        $totFmt = ([int]$dObj.totals.total).ToString("N0", $inv)
        $flagPath = Join-Path $contribDir "active-dark.svg"
        if (Test-Path -LiteralPath $flagPath -PathType Leaf) {
            $fRaw = [System.IO.File]::ReadAllText($flagPath, $utf8NoBom)
            if ($fRaw -notmatch [regex]::Escape($totFmt)) { $errors.Add("Flagship SVG missing live total $totFmt") }
        } else { $errors.Add("Missing assets/contrib/active-dark.svg") }
        $nnPath = Join-Path $contribDir "15-neural-weight-network-dark.svg"
        if (Test-Path -LiteralPath $nnPath -PathType Leaf) {
            $nnRaw = [System.IO.File]::ReadAllText($nnPath, $utf8NoBom)
            $qSum = 0; $qFound = 0
            foreach ($qm in [regex]::Matches($nnRaw, '>Q[1-4]:(\d+)<')) { $qSum += [int]$qm.Groups[1].Value; $qFound++ }
            if ($qFound -ne 4 -or $qSum -ne $daySum) { $errors.Add("Neural DAG quarter sum mismatch (got=$qSum found=$qFound expected=$daySum)") }
        }
    } catch { $errors.Add("Failed parsing data/contributions.json: $($_.Exception.Message)") }
}

$readmePath = Join-Path $repoRoot "README.md"
$readmeText = [System.IO.File]::ReadAllText($readmePath, $utf8NoBom)
$bt3 = ([string][char]96) * 3
$fences = [regex]::Matches($readmeText, [regex]::Escape($bt3)).Count
if ($fences -ne 4) { $errors.Add("Expected 4 Mermaid fence markers in README.md, found $fences") }
if ($readmeText -match $bannedCopyRe) { $errors.Add("Role-seeking wording in README.md") }
if ($readmeText -match '32-hybrid-telemetry-pulse') { $errors.Add("Stale 32-hybrid-telemetry-pulse link in README.md") }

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

Write-Host ("VERIFY: PASS | core_svgs={0}/4 | contrib_svgs={1}/2 | clip={2}/2 | min_font={3}px | motion_guards=core:{4}/gal:{5} | docs={6} | links={7} | anchors={8}" -f $svgs.Count, $contribSvgs.Count, $clipChecked, $minFont, $coreMotion, $galleryMotion, $mdFiles.Count, $checkedLinks, $checkedAnchors) -ForegroundColor Green
exit 0
