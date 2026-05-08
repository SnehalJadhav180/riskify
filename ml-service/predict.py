import pandas as pd
import numpy as np
import joblib
import shap
import os
from preprocessor import engineer_features, FEATURE_COLUMNS

RISK_LABELS = {0: 'Low', 1: 'Medium', 2: 'High'}
RISK_COLORS = {0: '#22c55e', 1: '#f59e0b', 2: '#ef4444'}

_models_cache = {}

def load_models():
    global _models_cache
    if _models_cache:
        return _models_cache
    
    required = ['models/xgb_model.pkl', 'models/rf_model.pkl', 
                'models/iso_forest.pkl', 'models/scaler.pkl']
    
    for path in required:
        if not os.path.exists(path):
            raise FileNotFoundError(f"Model not found: {path}. Run train.py first.")
    
    _models_cache = {
        'xgb': joblib.load('models/xgb_model.pkl'),
        'rf': joblib.load('models/rf_model.pkl'),
        'iso_forest': joblib.load('models/iso_forest.pkl'),
        'scaler': joblib.load('models/scaler.pkl'),
    }
    return _models_cache

def get_shap_reasons(xgb_model, X_scaled_row, feature_names):
    """Generate top contributing risk factors using SHAP."""
    try:
        explainer = shap.TreeExplainer(xgb_model)
        shap_values = explainer.shap_values(X_scaled_row)
        
        # shap_values shape: (n_classes, n_samples, n_features)
        # Use class 2 (High) SHAP values for risk explanation
        if isinstance(shap_values, list):
            high_risk_shap = shap_values[2][0]
        else:
            high_risk_shap = shap_values[0]
        
        feature_impacts = list(zip(feature_names, high_risk_shap))
        feature_impacts.sort(key=lambda x: abs(x[1]), reverse=True)
        
        reasons = []
        for feat, val in feature_impacts[:4]:
            direction = "elevated" if val > 0 else "normal"
            readable = feat.replace('_', ' ').title()
            if abs(val) > 0.01:
                reasons.append({
                    'factor': readable,
                    'impact': round(float(val), 4),
                    'direction': direction
                })
        return reasons
    except Exception as e:
        return [{'factor': 'Risk Analysis', 'impact': 0, 'direction': 'computed'}]

def predict_batch(df: pd.DataFrame) -> list:
    models = load_models()
    xgb_model = models['xgb']
    rf_model = models['rf']
    iso_forest = models['iso_forest']
    scaler = models['scaler']
    
    # Engineer features
    X = engineer_features(df)
    X_scaled = scaler.transform(X)
    
    # XGBoost predictions + probabilities
    xgb_probs = xgb_model.predict_proba(X_scaled)  # shape: (n, 3)
    xgb_preds = xgb_model.predict(X_scaled)
    
    # Random Forest predictions
    rf_probs = rf_model.predict_proba(X_scaled)
    rf_preds = rf_model.predict(X_scaled)
    
    # Isolation Forest anomaly scores
    anomaly_scores = iso_forest.decision_function(X_scaled)
    anomaly_predictions = iso_forest.predict(X_scaled)  # -1 = anomaly, 1 = normal
    
    # Normalize anomaly scores to 0-1 (inverted: higher = more anomalous)
    anomaly_normalized = 1 - (
        (anomaly_scores - anomaly_scores.min()) / 
        (anomaly_scores.max() - anomaly_scores.min() + 1e-10)
    )
    
    # Ensemble probabilities (weighted)
    ensemble_probs = (xgb_probs * 0.65) + (rf_probs * 0.35)
    
    # SHAP explainer setup
    explainer = shap.TreeExplainer(xgb_model)
    shap_values = explainer.shap_values(X_scaled)
    
    results = []
    
    for i in range(len(df)):
        # Final prediction from ensemble
        final_pred = int(np.argmax(ensemble_probs[i]))
        
        # Boost to high risk if anomaly detected + high composite score
        is_anomaly = anomaly_predictions[i] == -1
        composite_score = float(X['risk_composite_score'].iloc[i])
        
        if is_anomaly and composite_score > 5.0 and final_pred < 2:
            final_pred = min(final_pred + 1, 2)
        
        # Probability calculations
        low_prob = float(ensemble_probs[i][0])
        medium_prob = float(ensemble_probs[i][1])
        high_prob = float(ensemble_probs[i][2])
        
        # Fraud score: weighted probability (0-100)
        fraud_score = round((medium_prob * 40 + high_prob * 100 + anomaly_normalized[i] * 20) / 1.2, 1)
        fraud_score = min(fraud_score, 100.0)
        
        # Confidence: max probability
        confidence = round(float(np.max(ensemble_probs[i])) * 100, 1)
        
        # SHAP explanations
        try:
            if isinstance(shap_values, list):
                high_risk_shap = shap_values[2][i]
            else:
                high_risk_shap = shap_values[i]
            
            feature_impacts = list(zip(FEATURE_COLUMNS, high_risk_shap))
            feature_impacts.sort(key=lambda x: abs(x[1]), reverse=True)
            
            reasons = []
            for feat, val in feature_impacts[:5]:
                if abs(val) > 0.001:
                    reasons.append({
                        'factor': feat.replace('_', ' ').title(),
                        'impact': round(float(val), 4),
                        'direction': 'increases_risk' if val > 0 else 'decreases_risk'
                    })
        except:
            reasons = [{'factor': 'Composite Risk Score', 'impact': composite_score, 'direction': 'increases_risk'}]
        
        # Build result
        row_data = df.iloc[i].to_dict()
        customer_id = row_data.get('customer_id') or row_data.get('id') or row_data.get('user_id') or f"CUST-{i+1:04d}"
        
        results.append({
            'id': str(customer_id),
            'customer_id': str(customer_id),
            'name': row_data.get('name') or row_data.get('customer_name') or f"Customer {i+1}",
            'email': row_data.get('email') or row_data.get('email_domain') or 'N/A',
            'risk_level': RISK_LABELS[final_pred],
            'risk_score': fraud_score,
            'confidence': confidence,
            'fraud_probability': round(high_prob * 100, 2),
            'anomaly_detected': bool(is_anomaly),
            'anomaly_score': round(float(anomaly_normalized[i]), 4),
            'probabilities': {
                'low': round(low_prob * 100, 2),
                'medium': round(medium_prob * 100, 2),
                'high': round(high_prob * 100, 2)
            },
            'risk_factors': reasons[:4],
            'features': {
                'failed_payments': int(df.iloc[i].get('failed_payments', 0)),
                'chargebacks': int(df.iloc[i].get('chargebacks', 0)),
                'transaction_amount': float(df.iloc[i].get('transaction_amount', 0)),
                'login_attempts': int(df.iloc[i].get('login_attempts', 0)),
                'vpn_usage': bool(df.iloc[i].get('vpn_usage', 0)),
                'device_changes': int(df.iloc[i].get('device_changes', 0)),
                'account_age_days': int(df.iloc[i].get('account_age_days', 0)),
                'transaction_velocity': float(df.iloc[i].get('transaction_velocity', 0)),
            }
        })
    
    return results

def compute_summary(results: list) -> dict:
    total = len(results)
    if total == 0:
        return {}
    
    high = sum(1 for r in results if r['risk_level'] == 'High')
    medium = sum(1 for r in results if r['risk_level'] == 'Medium')
    low = sum(1 for r in results if r['risk_level'] == 'Low')
    anomalies = sum(1 for r in results if r['anomaly_detected'])
    avg_score = round(sum(r['risk_score'] for r in results) / total, 2)
    avg_confidence = round(sum(r['confidence'] for r in results) / total, 2)
    
    return {
        'total_customers': total,
        'high_risk_count': high,
        'medium_risk_count': medium,
        'low_risk_count': low,
        'anomaly_count': anomalies,
        'high_risk_percentage': round(high / total * 100, 1),
        'medium_risk_percentage': round(medium / total * 100, 1),
        'low_risk_percentage': round(low / total * 100, 1),
        'average_risk_score': avg_score,
        'average_confidence': avg_confidence,
        'risk_distribution': [
            {'name': 'Low Risk', 'value': low, 'color': '#22c55e'},
            {'name': 'Medium Risk', 'value': medium, 'color': '#f59e0b'},
            {'name': 'High Risk', 'value': high, 'color': '#ef4444'},
        ]
    }