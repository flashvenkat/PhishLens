# PhishLens Demo Video Narration Script (~2m 26s)

1. **[Scene 01 – Overview & Problem Statement]**
   "Every day, people receive suspicious links, fake delivery fees, and urgent account alerts. Existing scanners often upload private messages to third-party servers or hide behind opaque verdicts. Meet PhishLens: a privacy-first phishing detector that runs 100 percent locally in your browser."

2. **[Scene 02 – URL Scanning]**
   "Let us open the Suspicious URL Scanner. PhishLens never visits, fetches, or resolves links. It analyzes URLs purely as text. Let us inspect a synthetic lookalike link: paypa1-security-update dot tk slash login slash verify."

3. **[Scene 03 – Explainable Risk Scoring & Evidence Highlighting]**
   "PhishLens assigns an explainable risk score from 0 to 100, combining deterministic heuristics with an in-browser machine learning classifier. In the highlighted evidence box, exact suspicious substrings are marked in a safe, non-clickable view."

4. **[Scene 04 – Findings & Report Export]**
   "Below, each finding explains why it was flagged: the PayPal homoglyph, unencrypted HTTP, a high-abuse dot-tk domain, and credential-harvesting keywords. Users get clear safe next steps and can export defanged Markdown or JSON security reports."

5. **[Scene 05 – Email / SMS Phishing Detection]**
   "Next, let us switch to the Email and SMS Scanner and load a synthetic parcel delivery smishing message. PhishLens detects artificial urgency, the 2 dollar 99 financial lure, courier impersonation, and automatically extracts and analyzes the embedded dot-xyz URL."

6. **[Scene 06 – Browser-Side ML & Local History]**
   "The browser-side TF-IDF and Logistic Regression model runs with zero network calls and can be toggled anytime. Every scan is saved strictly in browser localStorage under History, with defanged previews and one-click delete or clear-all controls."

7. **[Scene 07 – Educational Examples]**
   "In the Educational Examples tab, users can practice spotting real-world social engineering and URL tricks using safe synthetic fixtures, reveal red-flag explanations, and load any example directly into the scanner."

8. **[Scene 08 – Model Validation Results]**
   "On the Methodology page, PhishLens transparently reports its scikit-learn validation on a 120-sample balanced corpus with 90 training and 30 held-out test samples: 90.0 percent accuracy, 87.5 percent precision, 93.3 percent recall, 0.9032 F1, and 86.86 percent 5-fold cross-validation F1, outperforming a 0.6364 keyword baseline."

9. **[Scene 09 – Privacy & Limitations]**
   "We also communicate clear privacy guarantees and limitations: static text analysis does not perform live DNS, WHOIS, or TLS checks, real-world phishing evolves continuously, and a low-risk score never guarantees safety."

10. **[Scene 10 – Future Roadmap & Closing]**
    "Looking ahead, our roadmap includes expanding onto larger openly licensed phishing datasets and adding client-side EML header inspection. Thank you for watching PhishLens."
