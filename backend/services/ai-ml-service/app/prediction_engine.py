"""
Prediction Engine
==================
XGBoost model that predicts student failure risk.
- Uses REAL student data from the DB (via API call to core-api).
- Falls back to synthetic data when DB has fewer than 50 students.
- Saves the trained model to disk for reuse.
"""
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score
import xgboost as xgb
import httpx
import os

MODEL_PATH = "xgboost_model.json"
CORE_API_URL = os.getenv("CORE_API_URL", "http://localhost:8000")


# ─────────────────────────────────────────
# Data Loading
# ─────────────────────────────────────────

def load_real_data_from_api() -> pd.DataFrame | None:
    """
    Fetches real student records from the core-api.
    Returns a DataFrame ready for XGBoost training, or None if unavailable.
    """
    try:
        resp = httpx.get(f"{CORE_API_URL}/api/v1/students/", timeout=10.0)
        resp.raise_for_status()
        students = resp.json()

        if len(students) < 10:
            print(f"Only {len(students)} students found — need at least 10 for real training. Using synthetic data.")
            return None

        rows = []
        for s in students:
            rows.append({
                "attendance_rate": s.get("attendance_percentage", 80) / 100.0,
                "reading_time_mins": 60,           # TODO: pull from activity_logs
                "quiz_taken_count": 3,             # TODO: pull from test_attempts count
                "login_days_last_week": 5,         # TODO: pull from activity_logs
                "assignment_completion_rate": min(s.get("academic_score", 50) / 100.0, 1.0),
                # Target: failure risk (1 = at risk, 0 = safe)
                "failure_risk": 1 if s.get("risk_level", "Low") == "High" else 0
            })

        df = pd.DataFrame(rows)
        print(f"Loaded {len(df)} real students from DB for training.")
        return df

    except Exception as e:
        print(f"Could not load real data from core-api: {e}")
        return None


def generate_synthetic_data(n_samples: int = 1000) -> pd.DataFrame:
    """
    Generates realistic synthetic student data for training when real data is scarce.
    Mirrors the same feature schema as real data.
    """
    np.random.seed(42)
    data = {
        "attendance_rate": np.random.uniform(0.4, 1.0, n_samples),
        "reading_time_mins": np.random.randint(5, 300, n_samples),
        "quiz_taken_count": np.random.randint(0, 15, n_samples),
        "login_days_last_week": np.random.randint(1, 8, n_samples),
        "assignment_completion_rate": np.random.uniform(0.2, 1.0, n_samples)
    }
    df = pd.DataFrame(data)

    # Target: 1 if failure risk, 0 otherwise
    # Weighted formula representing educational research patterns
    risk_score = (
        (1.0 - df["attendance_rate"]) * 0.35 +
        (1.0 - df["assignment_completion_rate"]) * 0.35 +
        (1.0 - np.clip(df["reading_time_mins"] / 120, 0, 1)) * 0.15 +
        (1.0 - df["login_days_last_week"] / 7) * 0.10 +
        (1.0 - np.clip(df["quiz_taken_count"] / 10, 0, 1)) * 0.05
    )
    df["failure_risk"] = (risk_score > 0.45).astype(int)
    print(f"Generated {n_samples} synthetic student records. Failure rate: {df['failure_risk'].mean():.1%}")
    return df


# ─────────────────────────────────────────
# Training
# ─────────────────────────────────────────

FEATURE_COLUMNS = [
    "attendance_rate",
    "reading_time_mins",
    "quiz_taken_count",
    "login_days_last_week",
    "assignment_completion_rate"
]


def train_model() -> dict:
    """
    Trains XGBoost model on real or synthetic data.
    Returns accuracy & AUC metrics.
    """
    # Try real data first
    df = load_real_data_from_api()
    using_real = df is not None and len(df) >= 10

    if not using_real:
        df = generate_synthetic_data(1000)

    X = df[FEATURE_COLUMNS]
    y = df["failure_risk"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    print("Training XGBoost classifier...")
    model = xgb.XGBClassifier(
        use_label_encoder=False,
        eval_metric="logloss",
        n_estimators=100,
        max_depth=4,
        learning_rate=0.1,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=42,
        verbosity=0
    )
    model.fit(X_train, y_train, eval_set=[(X_test, y_test)], verbose=False)

    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]
    acc = accuracy_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_prob)

    model.save_model(MODEL_PATH)
    print(f"Model saved → {MODEL_PATH} | Accuracy: {acc:.3f} | AUC: {auc:.3f}")

    return {
        "accuracy": float(acc),
        "auc": float(auc),
        "data_source": "real_db" if using_real else "synthetic",
        "training_samples": len(df)
    }


def get_model() -> xgb.XGBClassifier:
    """Loads saved model or trains a new one."""
    m = xgb.XGBClassifier(verbosity=0)
    if os.path.exists(MODEL_PATH):
        print("Loading saved XGBoost model...")
        m.load_model(MODEL_PATH)
    else:
        print("No saved model found — training now...")
        train_model()
        m.load_model(MODEL_PATH)
    return m


# ─────────────────────────────────────────
# Prediction
# ─────────────────────────────────────────

def predict_risk(features: dict) -> dict:
    """
    Predicts failure risk for a single student based on their features.

    Args:
        features: dict with keys matching FEATURE_COLUMNS

    Returns:
        failure_risk_probability, risk_level, feature_importance, recommendations
    """
    model = get_model()

    df = pd.DataFrame([features], columns=FEATURE_COLUMNS)
    prob = float(model.predict_proba(df)[0][1])  # Probability of being at-risk

    # Feature importance
    importance = model.get_booster().get_score(importance_type="weight")
    total = sum(importance.values()) if importance else 1
    normalized_importance = {k: round(v / total, 3) for k, v in importance.items()}

    # Determine risk level
    if prob > 0.7:
        risk_level = "High"
        intervention = "Immediate teacher/parent intervention required."
    elif prob > 0.35:
        risk_level = "Medium"
        intervention = "Monitor closely and provide additional support."
    else:
        risk_level = "Low"
        intervention = "Student is performing well. Keep encouraging."

    # Identify top contributing factor
    top_factor = max(normalized_importance, key=normalized_importance.get) if normalized_importance else "N/A"
    factor_labels = {
        "f0": "Attendance",
        "f1": "Reading Time",
        "f2": "Quiz Participation",
        "f3": "Login Consistency",
        "f4": "Assignment Completion"
    }

    return {
        "failure_risk_probability": round(prob, 4),
        "risk_level": risk_level,
        "intervention_message": intervention,
        "top_risk_factor": factor_labels.get(top_factor, top_factor),
        "feature_importance": normalized_importance
    }
