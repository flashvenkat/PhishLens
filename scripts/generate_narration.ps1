Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice("Microsoft Zira Desktop")
$synth.Rate = 2

$outDir = "C:\Users\mrush\PhishLens\FINAL_SUBMISSION\audio_tmp"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$scenes = @(
  @{ id = "01"; text = "Every day, people receive suspicious links, fake delivery fees, and urgent account alerts. Existing scanners often upload private messages to third-party servers or hide behind opaque verdicts. Meet PhishLens: a privacy-first phishing detector that runs 100 percent locally in your browser." },
  @{ id = "02"; text = "Let us open the Suspicious URL Scanner. PhishLens never visits, fetches, or resolves links. It analyzes URLs purely as text. Let us inspect a synthetic lookalike link: paypa1-security-update dot tk slash login slash verify." },
  @{ id = "03"; text = "PhishLens assigns an explainable risk score from 0 to 100, combining deterministic heuristics with an in-browser machine learning classifier. In the highlighted evidence box, exact suspicious substrings are marked in a safe, non-clickable view." },
  @{ id = "04"; text = "Below, each finding explains why it was flagged: the PayPal homoglyph, unencrypted HTTP, a high-abuse dot-tk domain, and credential-harvesting keywords. Users get clear safe next steps and can export defanged Markdown or JSON security reports." },
  @{ id = "05"; text = "Next, let us switch to the Email and SMS Scanner and load a synthetic parcel delivery smishing message. PhishLens detects artificial urgency, the 2 dollar 99 financial lure, courier impersonation, and automatically extracts and analyzes the embedded dot-xyz URL." },
  @{ id = "06"; text = "The browser-side TF-IDF and Logistic Regression model runs with zero network calls and can be toggled anytime. Every scan is saved strictly in browser localStorage under History, with defanged previews and one-click delete or clear-all controls." },
  @{ id = "07"; text = "In the Educational Examples tab, users can practice spotting real-world social engineering and URL tricks using safe synthetic fixtures, reveal red-flag explanations, and load any example directly into the scanner." },
  @{ id = "08"; text = "On the Methodology page, PhishLens transparently reports its scikit-learn validation on a 120-sample balanced corpus with 90 training and 30 held-out test samples: 90.0 percent accuracy, 87.5 percent precision, 93.3 percent recall, 0.9032 F1, and 86.86 percent 5-fold cross-validation F1, outperforming a 0.6364 keyword baseline." },
  @{ id = "09"; text = "We also communicate clear privacy guarantees and limitations: static text analysis does not perform live DNS, WHOIS, or TLS checks, real-world phishing evolves continuously, and a low-risk score never guarantees safety." },
  @{ id = "10"; text = "Looking ahead, our roadmap includes expanding onto larger openly licensed phishing datasets and adding client-side EML header inspection. Thank you for watching PhishLens." }
)

$meta = @()
$cursorSec = 0.0
$srtLines = @()
$idx = 1

function Format-SrtTime([double]$sec) {
  $ts = [TimeSpan]::FromSeconds($sec)
  return "{0:00}:{1:00}:{2:00},{3:000}" -f $ts.Hours, $ts.Minutes, $ts.Seconds, $ts.Milliseconds
}

foreach ($s in $scenes) {
  $wavPath = Join-Path $outDir ("scene_" + $s.id + ".wav")
  $synth.SetOutputToWaveFile($wavPath)
  $synth.Speak($s.text)
  $synth.SetOutputToNull()

  # Read WAV duration from header (bytes 28..31 = byteRate, fileSize - 44 = dataSize)
  $bytes = [System.IO.File]::ReadAllBytes($wavPath)
  $byteRate = [BitConverter]::ToInt32($bytes, 28)
  $durSec = [Math]::Round(($bytes.Length - 44) / [double]$byteRate, 2)
  $paddedDur = $durSec + 0.6

  $startStr = Format-SrtTime $cursorSec
  $endStr = Format-SrtTime ($cursorSec + $durSec)
  $srtLines += "$idx"
  $srtLines += "$startStr --> $endStr"
  $srtLines += $s.text
  $srtLines += ""
  $idx++

  $meta += [PSCustomObject]@{
    id = $s.id
    wav = $wavPath
    durationSec = $durSec
    paddedSec = $paddedDur
  }
  $cursorSec += $paddedDur
}

$meta | ConvertTo-Json | Set-Content "C:\Users\mrush\PhishLens\FINAL_SUBMISSION\audio_tmp\narration_meta.json" -Encoding UTF8
$srtLines | Set-Content "C:\Users\mrush\PhishLens\FINAL_SUBMISSION\audio_tmp\demo_captions.srt" -Encoding UTF8
Write-Output ("Total narration duration: " + [Math]::Round($cursorSec, 2) + "s")
