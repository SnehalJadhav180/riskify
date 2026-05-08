import pandas as pd
import numpy as np
import joblib
import os
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.metrics import classification_report, roc_auc_score
from xgboost import XGBClassifier
from imblearn.over_sampling import SMOTE
from preprocessor import engineer_features, FEATURE_COLUMNS
import warnings
warnings.filterwarnings('ignore')

def generate_synthetic_training_data(n_samples=5000):
    """
    Generate realistic synthetic training data with known labels
    for bootstrapping the model before real labeled data exists.
    """
    np.random.seed(42)
    
    data = []
    labels = []
    
    # Low risk (60% of data)
    n_low = int(n_samples * 0.60)
    for _ in range(n_low):
        record = {
            'failed_payments': np.random.randint(0, 2),
            'chargebacks': 0,
            'transaction_amount': np.random.uniform(10, 500),
            'login_attempts': np.random.randint(1, 4),
            'account_age_days': np.random.randint(90, 1825),
            'device_changes': np.random.randint(0, 2),
            'vpn_usage': np.random.choice([0, 1], p=[0.95, 0.05]),
            'refund_requests': np.random.randint(0, 2),
            'transaction_velocity': np.random.randint(1, 20),
            'country': np.random.choice(['US', 'GB', 'CA', 'AU', 'DE', 'FR'], p=[0.35,0.2,0.2,0.1,0.1,0.05]),
            'email_domain': np.random.choice(['gmail.com', 'yahoo.com', 'outlook.com'], p=[0.5,0.3,0.2]),
        }
        data.append(record)
        labels.append(0)  # Low risk

    # Medium risk (25% of data)
    n_medium = int(n_samples * 0.25)
    for _ in range(n_medium):
        record = {
            'failed_payments': np.random.randint(2, 6),
            'chargebacks': np.random.randint(0, 3),
            'transaction_amount': np.random.uniform(500, 3000),
            'login_attempts': np.random.randint(3, 10),
            'account_age_days': np.random.randint(15, 90),
            'device_changes': np.random.randint(1, 4),
            'vpn_usage': np.random.choice([0, 1], p=[0.70, 0.30]),
            'refund_requests': np.random.randint(1, 4),
            'transaction_velocity': np.random.randint(20, 100),
            'country': np.random.choice(['US', 'PK', 'UA', 'VN', 'ID', 'BD'], p=[0.2,0.2,0.2,0.15,0.15,0.1]),
            'email_domain': np.random.choice(['gmail.com', 'yahoo.com', 'tempmail.com'], p=[0.5,0.35,0.15]),
        }
        data.append(record)
        labels.append(1)  # Medium risk

    # High risk (15% of data)
    n_high = int(n_samples * 0.15)
    for _ in range(n_high):
        record = {
            'failed_payments': np.random.randint(6, 30),
            'chargebacks': np.random.randint(3, 15),
            'transaction_amount': np.random.uniform(3000, 50000),
            'login_attempts': np.random.randint(10, 50),
            'account_age_days': np.random.randint(0, 15),
            'device_changes': np.random.randint(4, 15),
            'vpn_usage': np.random.choice([0, 1], p=[0.20, 0.80]),
            'refund_requests': np.random.randint(4, 20),
            'transaction_velocity': np.random.randint(100, 1000),
            'country': np.random.choice(['NG', 'RU', 'CN', 'IR', 'KP'], p=[0.25,0.25,0.25,0.15,0.10]),
            'email_domain': np.random.choice(['tempmail.com', 'guerrillamail.com', 'mailinator.com', 'yopmail.com'], p=[0.3,0.3,0.2,0.2]),
        }
        data.append(record)
        labels.append(2)  # High risk

    df = pd.DataFrame(data)
    return df, np.array(labels)

def train_models():
    print("🔧 Generating synthetic training data...")
    df_raw, labels = generate_synthetic_training_data(5000)
    
    print("🔧 Engineering features...")
    X = engineer_features(df_raw)
    y = labels
    
    print(f"Feature shape: {X.shape}")
    print(f"Class distribution: {np.bincount(y)}")
    
    # Scale features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )
    
    # Handle class imbalance with SMOTE
    print("🔧 Applying SMOTE for class balance...")
    smote = SMOTE(random_state=42, k_neighbors=3)
    X_train_resampled, y_train_resampled = smote.fit_resample(X_train, y_train)
    print(f"After SMOTE: {np.bincount(y_train_resampled)}")
    
    # Train XGBoost (primary model)
    print("🚀 Training XGBoost classifier...")
    xgb_model = XGBClassifier(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        use_label_encoder=False,
        eval_metric='mlogloss',
        random_state=42,
        n_jobs=-1
    )
    xgb_model.fit(
        X_train_resampled, y_train_resampled,
        eval_set=[(X_test, y_test)],
        verbose=False
    )
    
    # Train Isolation Forest (anomaly detection)
    print("🚀 Training IsolationForest for anomaly detection...")
    iso_forest = IsolationForest(
        n_estimators=200,
        contamination=0.15,
        random_state=42,
        n_jobs=-1
    )
    iso_forest.fit(X_train_resampled)
    
    # Train Random Forest (ensemble backup)
    print("🚀 Training RandomForest...")
    rf_model = RandomForestClassifier(
        n_estimators=200,
        max_depth=8,
        random_state=42,
        n_jobs=-1,
        class_weight='balanced'
    )
    rf_model.fit(X_train_resampled, y_train_resampled)
    
    # Evaluate
    y_pred_xgb = xgb_model.predict(X_test)
    y_pred_rf = rf_model.predict(X_test)
    
    print("\n📊 XGBoost Classification Report:")
    print(classification_report(y_test, y_pred_xgb, target_names=['Low', 'Medium', 'High']))
    
    print("\n📊 RandomForest Classification Report:")
    print(classification_report(y_test, y_pred_rf, target_names=['Low', 'Medium', 'High']))
    
    # Save models
    os.makedirs('models', exist_ok=True)
    joblib.dump(xgb_model, 'models/xgb_model.pkl')
    joblib.dump(rf_model, 'models/rf_model.pkl')
    joblib.dump(iso_forest, 'models/iso_forest.pkl')
    joblib.dump(scaler, 'models/scaler.pkl')
    joblib.dump(FEATURE_COLUMNS, 'models/feature_columns.pkl')
    
    print("\n✅ All models saved to models/")
    return xgb_model, rf_model, iso_forest, scaler

if __name__ == '__main__':
    train_models()