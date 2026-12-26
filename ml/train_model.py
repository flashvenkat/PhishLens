"""
Train a lightweight, reproducible TF-IDF + Logistic Regression phishing classifier
and export its weights to src/data/mlModelWeights.json for 100% browser-side inference.

Also evaluates a simple keyword-count baseline for honest benchmarking and writes
exact validation metrics (precision, recall, F1, confusion matrix) to ml/model_report.json.
"""

import json
import os
from pathlib import Path
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, train_test_split
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    roc_auc_score,
)
from dataset import DATASET

ROOT = Path(__file__).resolve().parent.parent
WEIGHTS_OUT = ROOT / "src" / "data" / "mlModelWeights.json"
REPORT_OUT = Path(__file__).resolve().parent / "model_report.json"

BASELINE_KEYWORDS = [
    "urgent", "verify", "suspended", "immediately", "click", "password",
    "bank", "refund", "claim", "confirm", "expired", "locked", "ssn",
    "cvv", "seed", "gift card", "wire", ".tk", ".xyz", ".top", ".ml",
]


def baseline_predict(texts):
    preds = []
    for t in texts:
        low = t.lower()
        hits = sum(1 for kw in BASELINE_KEYWORDS if kw in low)
        preds.append(1 if hits >= 2 else 0)
    return np.array(preds)


def main():
    texts = [item[0] for item in DATASET]
    labels = np.array([item[1] for item in DATASET])

    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.25, random_state=42, stratify=labels
    )

    # Word + char_wb TF-IDF for capturing both social-engineering words and URL patterns
    vectorizer = TfidfVectorizer(
        lowercase=True,
        analyzer="char_wb",
        ngram_range=(3, 5),
        max_features=800,
        sublinear_tf=True,
    )

    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    clf = LogisticRegression(C=2.0, max_iter=1000, random_state=42)
    clf.fit(X_train_vec, y_train)

    y_pred = clf.predict(X_test_vec)
    y_prob = clf.predict_proba(X_test_vec)[:, 1]

    # Simple keyword baseline on the exact same test split
    y_base = baseline_predict(X_test)

    # 5-fold cross-validation on full dataset
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_f1s = []
    for tr_idx, va_idx in skf.split(texts, labels):
        v = TfidfVectorizer(
            lowercase=True, analyzer="char_wb", ngram_range=(3, 5),
            max_features=800, sublinear_tf=True
        )
        m = LogisticRegression(C=2.0, max_iter=1000, random_state=42)
        X_tr = v.fit_transform([texts[i] for i in tr_idx])
        X_va = v.transform([texts[i] for i in va_idx])
        m.fit(X_tr, labels[tr_idx])
        cv_f1s.append(float(f1_score(labels[va_idx], m.predict(X_va))))

    cm = confusion_matrix(y_test, y_pred).tolist()
    base_cm = confusion_matrix(y_test, y_base).tolist()

    report = {
        "model_type": "TF-IDF (char_wb 3-5 grams, max 800 features) + LogisticRegression",
        "dataset_size": len(DATASET),
        "phishing_samples": int(labels.sum()),
        "legitimate_samples": int((1 - labels).sum()),
        "train_size": len(X_train),
        "test_size": len(X_test),
        "test_metrics": {
            "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
            "precision": round(float(precision_score(y_test, y_pred)), 4),
            "recall": round(float(recall_score(y_test, y_pred)), 4),
            "f1_score": round(float(f1_score(y_test, y_pred)), 4),
            "roc_auc": round(float(roc_auc_score(y_test, y_prob)), 4),
            "confusion_matrix": {
                "tn": cm[0][0], "fp": cm[0][1],
                "fn": cm[1][0], "tp": cm[1][1],
            },
        },
        "five_fold_cv_f1_mean": round(float(np.mean(cv_f1s)), 4),
        "five_fold_cv_f1_std": round(float(np.std(cv_f1s)), 4),
        "baseline_keyword_rule": {
            "description": "Flags text containing >= 2 hardcoded phishing keywords",
            "accuracy": round(float(accuracy_score(y_test, y_base)), 4),
            "precision": round(float(precision_score(y_test, y_base, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, y_base, zero_division=0)), 4),
            "f1_score": round(float(f1_score(y_test, y_base, zero_division=0)), 4),
            "confusion_matrix": {
                "tn": base_cm[0][0], "fp": base_cm[0][1],
                "fn": base_cm[1][0], "tp": base_cm[1][1],
            },
        },
        "limitations": [
            "Trained on a compact 120-sample synthetic + public-pattern corpus; real-world phishing evolves continuously (concept drift).",
            "Character n-gram TF-IDF does not perform live DNS, WHOIS, TLS certificate, or page DOM inspection.",
            "Short or ambiguous texts (e.g., single words or benign security newsletters discussing phishing) may cause false positives or false negatives.",
            "A low ML probability never guarantees a URL or message is safe."
        ],
    }

    # Export weights for browser-side TypeScript inference
    vocab = {k: int(v) for k, v in vectorizer.vocabulary_.items()}
    idf = [round(float(x), 6) for x in vectorizer.idf_]
    coef = [round(float(x), 6) for x in clf.coef_[0]]
    intercept = round(float(clf.intercept_[0]), 6)

    weights_payload = {
        "version": "1.0.0",
        "ngramMin": 3,
        "ngramMax": 5,
        "sublinearTf": True,
        "intercept": intercept,
        "vocab": vocab,
        "idf": idf,
        "coef": coef,
        "metrics": report["test_metrics"],
    }

    os.makedirs(WEIGHTS_OUT.parent, exist_ok=True)
    with open(WEIGHTS_OUT, "w", encoding="utf-8") as f:
        json.dump(weights_payload, f, separators=(",", ":"))

    with open(REPORT_OUT, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    print("Trained PhishLens ML model successfully!")
    print(json.dumps(report["test_metrics"], indent=2))
    print("Baseline F1:", report["baseline_keyword_rule"]["f1_score"])


if __name__ == "__main__":
    main()
