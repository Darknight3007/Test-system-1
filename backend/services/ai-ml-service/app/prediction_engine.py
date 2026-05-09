import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score
import xgboost as xgb
import os

MODEL_PATH = "xgboost_model.json"

def generate_dummy_data(n_samples=1000):
    np.random.seed(42)
    data = {
        "attendance_rate": np.random.uniform(0.5, 1.0, n_samples),
        "reading_time_mins": np.random.randint(10, 300, n_samples),
        "quiz_taken_count": np.random.randint(0, 10, n_samples),
        "login_days_last_week": np.random.randint(1, 8, n_samples),
        "assignment_completion_rate": np.random.uniform(0.3, 1.0, n_samples)
    }
    df = pd.DataFrame(data)
    
    # Target: 1 if failure risk, 0 otherwise
    # Higher attendance and completion reduce risk
    risk_score = 1.0 - (df["attendance_rate"] * 0.4 + df["assignment_completion_rate"] * 0.4 + (df["reading_time_mins"] / 300) * 0.2)
    df["failure_risk"] = (risk_score > 0.5).astype(int)
    
    return df

def train_model():
    print("Generating dummy data...")
    df = generate_dummy_data()
    
    X = df.drop(columns=["failure_risk"])
    y = df["failure_risk"]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training XGBoost model...")
    # Using small parameters for fast execution in demo
    model = xgb.XGBClassifier(use_label_encoder=False, eval_metric='logloss', n_estimators=50)
    model.fit(X_train, y_train)
    
    # Evaluate
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]
    acc = accuracy_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_prob)
    
    # Save model
    model.save_model(MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")
    
    return {
        "accuracy": float(acc),
        "auc": float(auc)
    }

def get_model():
    model = xgb.XGBClassifier()
    if os.path.exists(MODEL_PATH):
        print("Loading existing XGBoost model...")
        model.load_model(MODEL_PATH)
    else:
        print("Model not found. Training new model...")
        model = train_model()
    return model

def predict_risk(features: dict) -> dict:
    model = get_model()
    
    # Ensure DataFrame columns match training order
    columns = ["attendance_rate", "reading_time_mins", "quiz_taken_count", "login_days_last_week", "assignment_completion_rate"]
    df = pd.DataFrame([features], columns=columns)
    
    # Predict probability
    prob = model.predict_proba(df)[0][1] # Probability of class 1 (failure)
    
    # Get feature importance for explainability
    importance = model.get_booster().get_score(importance_type='weight')
    
    # Normalize importance
    total = sum(importance.values()) if importance else 1
    normalized_importance = {k: v / total for k, v in importance.items()}
    
    return {
        "failure_risk_probability": float(prob),
        "risk_level": "High" if prob > 0.7 else "Medium" if prob > 0.3 else "Low",
        "feature_importance": normalized_importance
    }
