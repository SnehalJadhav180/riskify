from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import pandas as pd
import io
import os
import traceback

from predict import predict_batch, compute_summary
from train import train_models

app = FastAPI(
    title="Riskify ML Service",
    version="3.0.0"
)

# ─────────────────────────────────────────────
# CORS
# ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# STARTUP
# ─────────────────────────────────────────────
@app.on_event("startup")
async def startup_event():

    model_path = "models/xgb_model.pkl"

    if not os.path.exists(model_path):

        print("🔄 No models found. Training...")

        try:
            train_models()
            print("✅ Models trained.")
        except Exception as e:
            print(f"❌ Training failed: {e}")

    else:
        print("✅ Models loaded from disk.")

# ─────────────────────────────────────────────
# HEALTH
# ─────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "service": "Riskify ML API",
        "status": "running"
    }

@app.get("/health")
def health():

    return {
        "status": "healthy",
        "models_ready": os.path.exists("models/xgb_model.pkl")
    }

# ─────────────────────────────────────────────
# REQUEST MODEL
# ─────────────────────────────────────────────
class Customer(BaseModel):

    failed_payments: float = 0
    chargebacks: float = 0
    transaction_amount: float = 0
    login_attempts: float = 0
    account_age_days: float = 365
    country: str = "US"
    email: str = ""

# ─────────────────────────────────────────────
# SINGLE PREDICTION
# ─────────────────────────────────────────────
@app.post("/predict")
async def predict(customer: Customer):

    score = 0

    # PAYMENT FAILURES
    score += customer.failed_payments * 12

    # CHARGEBACKS
    score += customer.chargebacks * 18

    # LOGIN ATTEMPTS
    score += customer.login_attempts * 4

    # HIGH TRANSACTION VALUE
    if customer.transaction_amount > 100000:
        score += 25

    elif customer.transaction_amount > 50000:
        score += 15

    # NEW ACCOUNT
    if customer.account_age_days < 30:
        score += 20

    elif customer.account_age_days < 90:
        score += 10

    # HIGH RISK COUNTRIES
    high_risk_countries = [
        "RU",
        "KP",
        "IR",
        "NG"
    ]

    if customer.country in high_risk_countries:
        score += 20

    # SUSPICIOUS EMAILS
    suspicious_words = [
        "spam",
        "fake",
        "temp",
        "fraud"
    ]

    if any(word in customer.email.lower() for word in suspicious_words):
        score += 15

    # FINAL SCORE
    score = min(score, 100)

    # RISK LEVEL
    if score >= 70:
        level = "High"
    elif score >= 40:
        level = "Medium"
    else:
        level = "Low"
    
    # CONFIDENCE
    confidence = round(
        min(0.95, score / 100 + 0.45),
        2
    )

    return {
        "risk_score": round(score, 2),
        "risk_level": level,
        "confidence": confidence
    }

# ─────────────────────────────────────────────
# CSV PREDICTION
# ─────────────────────────────────────────────
@app.post("/predict/csv")
async def predict_csv(
    file: UploadFile = File(...)
):

    try:

        if not file.filename.endswith(".csv"):
            raise HTTPException(
                status_code=400,
                detail="Only CSV files accepted"
            )

        contents = await file.read()

        df = pd.read_csv(
            io.StringIO(contents.decode("utf-8"))
        )

        predictions = []

        for _, row in df.iterrows():

            customer = Customer(
                failed_payments=float(row.get("failed_payments", 0)),
                chargebacks=float(row.get("chargebacks", 0)),
                transaction_amount=float(row.get("transaction_amount", 0)),
                login_attempts=float(row.get("login_attempts", 0)),
                account_age_days=float(row.get("account_age_days", 365)),
                country=str(row.get("country", "US")),
                email=str(row.get("email", ""))
            )

            result = await predict(customer)

            predictions.append({
                "name": row.get("name", "Unknown"),
                "email": row.get("email", ""),
                **result
            })

        return {
            "status": "success",
            "total_rows": len(predictions),
            "predictions": predictions
        }

    except Exception as e:

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

# ─────────────────────────────────────────────
# RETRAIN
# ─────────────────────────────────────────────
@app.post("/train")
def retrain_models():

    try:

        train_models()

        return {
            "status": "success",
            "message": "Models retrained successfully"
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

# ─────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────
if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )