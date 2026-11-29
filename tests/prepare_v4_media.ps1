$mediaRoot = (Resolve-Path -LiteralPath 'docs/screenshots/v4/videos').Path
$expectedRoot = [IO.Path]::GetFullPath((Join-Path (Get-Location).Path 'docs/screenshots/v4/videos'))
if ($mediaRoot -ne $expectedRoot) { throw 'Unexpected media directory' }
$stripRoot = Join-Path (Split-Path $mediaRoot -Parent) 'filmstrips'
New-Item -ItemType Directory -Path $stripRoot -Force | Out-Null
foreach ($clip in @('projects-heading', 'about-heading', 'skills-heading', 'contact-heading', 'contact-reduced')) {
  $inputClip = Join-Path $mediaRoot ($clip + '.webm')
  $outputClip = Join-Path $mediaRoot ($clip + '.mp4')
  $strip = Join-Path $stripRoot ($clip + '.png')
  if (!(Test-Path -LiteralPath $inputClip)) { throw "Missing capture: $clip" }
  & ffmpeg -hide_banner -loglevel error -ss 7 -i $inputClip -vf 'fps=2.5,scale=640:400,tile=2x4' -frames:v 1 -y $strip
  if ($LASTEXITCODE -ne 0) { throw "Filmstrip failed: $clip" }
  & ffmpeg -hide_banner -loglevel error -i $inputClip -vf 'scale=960:600' -r 24 -c:v libx264 -preset fast -crf 29 -an -movflags +faststart -y $outputClip
  if ($LASTEXITCODE -ne 0) { throw "Encoding failed: $clip" }
  # Remove only the verified, generated intermediate after successful conversion.
  if (!$inputClip.StartsWith($mediaRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'Unexpected intermediate path' }
  Remove-Item -LiteralPath $inputClip
}
# Failed test runs left generated Playwright intermediates in this task-owned directory.
foreach ($temporaryClip in Get-ChildItem -LiteralPath $mediaRoot -File) {
  if ($temporaryClip.Name -match '^page@[0-9a-f]{32}\.webm$') {
    if (!$temporaryClip.FullName.StartsWith($mediaRoot + [IO.Path]::DirectorySeparatorChar)) { throw 'Unexpected temporary path' }
    Remove-Item -LiteralPath $temporaryClip.FullName
  }
}
Get-ChildItem -LiteralPath $mediaRoot -File | Select-Object Name, Length
