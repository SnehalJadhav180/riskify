import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, LabelEncoder
import joblib
import os

FEATURE_COLUMNS = [
    'failed_payments',
    'chargebacks',
    'transaction_amount',
    'login_attempts',
    'account_age_days',
    'device_changes',
    'vpn_usage',
    'refund_requests',
    'transaction_velocity',
    'country_risk_score',
    'email_domain_risk',
    'amount_velocity_ratio',
    'chargeback_rate',
    'login_failure_rate',
    'risk_composite_score'
]

HIGH_RISK_COUNTRIES = [
    'NG', 'RU', 'CN', 'KP', 'IR', 'VE', 'BY', 'MM', 'CU', 'SY',
    'Nigeria', 'Russia', 'China', 'North Korea', 'Iran', 'Venezuela'
]

MEDIUM_RISK_COUNTRIES = [
    'PK', 'BD', 'UA', 'VN', 'ID', 'PH', 'GH', 'KE', 'MA', 'EG',
    'Pakistan', 'Bangladesh', 'Ukraine', 'Vietnam', 'Indonesia'
]

HIGH_RISK_DOMAINS = [
    'tempmail.com', 'guerrillamail.com', 'mailinator.com', 'throwam.com',
    'sharklasers.com', 'guerrillamailblock.com', 'grr.la', 'guerrillamail.info',
    'spam4.me', 'trashmail.com', 'yopmail.com', 'fakeinbox.com',
    'dispostable.com', 'maildrop.cc', 'temp-mail.org'
]

def get_country_risk(country):
    if pd.isna(country) or country == '':
        return 0.5
    country_str = str(country).strip()
    if country_str in HIGH_RISK_COUNTRIES:
        return 1.0
    if country_str in MEDIUM_RISK_COUNTRIES:
        return 0.6
    return 0.1

def get_email_domain_risk(email):
    if pd.isna(email) or email == '':
        return 0.3
    email_str = str(email).strip().lower()
    domain = email_str.split('@')[-1] if '@' in email_str else email_str
    if domain in HIGH_RISK_DOMAINS:
        return 1.0
    if domain.endswith('.ru') or domain.endswith('.cn') or domain.endswith('.ng'):
        return 0.8
    if 'temp' in domain or 'fake' in domain or 'trash' in domain or 'spam' in domain:
        return 0.9
    return 0.0

def safe_numeric(series, default=0):
    return pd.to_numeric(series, errors='coerce').fillna(default)

def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    
    # Safe numeric conversions
    df['failed_payments'] = safe_numeric(df.get('failed_payments', pd.Series([0]*len(df))), 0)
    df['chargebacks'] = safe_numeric(df.get('chargebacks', pd.Series([0]*len(df))), 0)
    df['transaction_amount'] = safe_numeric(df.get('transaction_amount', pd.Series([100]*len(df))), 100)
    df['login_attempts'] = safe_numeric(df.get('login_attempts', pd.Series([1]*len(df))), 1)
    df['account_age_days'] = safe_numeric(df.get('account_age_days', pd.Series([30]*len(df))), 30)
    df['device_changes'] = safe_numeric(df.get('device_changes', pd.Series([0]*len(df))), 0)
    df['refund_requests'] = safe_numeric(df.get('refund_requests', pd.Series([0]*len(df))), 0)
    df['transaction_velocity'] = safe_numeric(df.get('transaction_velocity', pd.Series([1]*len(df))), 1)
    
    # VPN usage as binary
    if 'vpn_usage' in df.columns:
        df['vpn_usage'] = df['vpn_usage'].apply(
            lambda x: 1 if str(x).lower() in ['true', '1', 'yes'] else 0
        )
    else:
        df['vpn_usage'] = 0

    # Country risk score
    if 'country' in df.columns:
        df['country_risk_score'] = df['country'].apply(get_country_risk)
    else:
        df['country_risk_score'] = 0.1

    # Email domain risk
    if 'email_domain' in df.columns:
        df['email_domain_risk'] = df['email_domain'].apply(get_email_domain_risk)
    elif 'email' in df.columns:
        df['email_domain_risk'] = df['email'].apply(get_email_domain_risk)
    else:
        df['email_domain_risk'] = 0.0

    # Engineered features
    df['amount_velocity_ratio'] = df['transaction_amount'] / (df['transaction_velocity'] + 1)
    
    df['chargeback_rate'] = df['chargebacks'] / (
        df['transaction_velocity'].clip(lower=1)
    )
    
    df['login_failure_rate'] = df['failed_payments'] / (
        df['login_attempts'].clip(lower=1)
    )
    
    # Composite risk score
    df['risk_composite_score'] = (
        (df['failed_payments'] * 0.20) +
        (df['chargebacks'] * 0.25) +
        (df['vpn_usage'] * 0.10) +
        (df['device_changes'] * 0.10) +
        (df['refund_requests'] * 0.10) +
        (df['country_risk_score'] * 0.10) +
        (df['email_domain_risk'] * 0.10) +
        (df['login_failure_rate'] * 0.05)
    )

    # Clip extreme values
    df['transaction_amount'] = df['transaction_amount'].clip(upper=1e7)
    df['account_age_days'] = df['account_age_days'].clip(upper=36500)
    df['transaction_velocity'] = df['transaction_velocity'].clip(upper=10000)

    return df[FEATURE_COLUMNS]

def load_or_create_scaler(features_df, scaler_path='models/scaler.pkl'):
    if os.path.exists(scaler_path):
        scaler = joblib.load(scaler_path)
        return scaler.transform(features_df)
    else:
        scaler = StandardScaler()
        scaled = scaler.fit_transform(features_df)
        joblib.dump(scaler, scaler_path)
        return scaled