# PhishLens Demo Video Narration Script (< 3 Minutes)

**Target Duration:** ~2 minutes 15 seconds

1. **[0:00 – 0:20] Problem & Intro (Overview Page)**
   "Every day, people receive suspicious links and urgent messages—like fake delivery fees or 'account suspended' alerts. Existing scanners often ask you to upload private emails to the cloud or give a vague verdict without explaining why. Meet **PhishLens**: a privacy-first phishing detector that runs 100% locally in your browser."

2. **[0:20 – 0:55] Suspicious URL Scanner**
   "Let's open the URL Scanner. PhishLens never visits or fetches the link—it analyzes it purely as text. Let's test a synthetic lookalike link: `http://paypa1-security-update.tk/login/verify`. Immediately, PhishLens scores it **Critical Risk**, highlights the exact evidence in the URL, and explains every finding: the PayPal homoglyph (`1` instead of `l`), unencrypted HTTP, the high-abuse `.tk` TLD, and credential-harvesting keywords—alongside our in-browser ML classifier score."

3. **[0:55 – 1:25] Email & SMS Scanner + Report Export**
   "Next, let's switch to the Email and SMS Scanner and load a synthetic parcel-delivery smishing text. PhishLens flags the artificial urgency, the `$2.99` financial lure, courier impersonation, and automatically extracts and inspects the embedded `.xyz` URL. We can also export a defanged Markdown or JSON security report with one click."

4. **[1:25 – 1:50] Local History & Educational Examples**
   "Every scan is saved strictly in your browser's `localStorage` under History—never sent to a remote server. In the Examples tab, users can practice spotting red flags on safe synthetic fixtures and load any example directly into the scanner."

5. **[1:50 – 2:15] Methodology, Honest Limitations & Closing**
   "Finally, our Methodology page transparently reports our `scikit-learn` TF-IDF + Logistic Regression validation metrics—90.0% accuracy and 0.9032 F1 compared to a 0.6364 keyword baseline—along with clear limitations: static analysis cannot check live DNS or cloaked pages, and a low-risk score never guarantees safety. Thank you for watching!"
