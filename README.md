<div align="center">

# 🛡️ Riskify

### AI-Powered Credit Risk Assessment Platform

Predict loan default risk using Machine Learning with explainable AI, interactive analytics, and a modern full-stack architecture.

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.x-green)
![React](https://img.shields.io/badge/React-18-61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688)
![Python](https://img.shields.io/badge/Python-3.11-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED)

</div>

---

## 📌 Overview

Riskify is a full-stack AI-powered web application that predicts an applicant's loan default risk using Machine Learning. It combines a modern React frontend, Spring Boot backend, FastAPI ML microservice, and PostgreSQL database to provide real-time predictions, explainable AI insights, and risk analytics.

The project demonstrates how traditional software engineering and AI can be integrated into a scalable microservices architecture.

---

## ✨ Features

- 🤖 AI-powered credit risk prediction
- 📊 Interactive analytics dashboard
- 📂 CSV bulk prediction support
- 📈 SHAP Explainable AI visualizations
- 🔐 JWT Authentication
- 👥 Role-Based Access Control (RBAC)
- 📑 Prediction history
- ⚡ RESTful APIs
- 📱 Responsive modern UI
- 🐳 Docker support

---

# 🏗️ Architecture

```
                React Frontend
                      │
                      ▼
             Spring Boot Backend
              │              │
              │              ▼
              │       PostgreSQL Database
              │
              ▼
      FastAPI ML Microservice
              │
              ▼
      Machine Learning Model
```

---

# 🛠 Tech Stack

## Frontend

- React 18
- Vite
- Tailwind CSS
- React Query
- Zustand
- Framer Motion
- Axios

## Backend

- Java 17
- Spring Boot
- Spring Security
- JWT Authentication
- REST APIs
- Maven

## AI/ML

- Python
- FastAPI
- Scikit-learn
- XGBoost
- SHAP
- Pandas
- NumPy

## Database

- PostgreSQL

## DevOps

- Docker
- Git
- GitHub

---

# 📂 Project Structure

```
Riskify/
│
├── frontend/          # React Application
├── backend/           # Spring Boot API
├── ml-service/        # FastAPI ML Service
├── docker-compose.yml
└── README.md
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/SnehalJadhav180/riskify.git

cd riskify
```

---

## Backend

```bash
cd backend

mvn spring-boot:run
```

Runs on:

```
http://localhost:5000
```

---

## ML Service

```bash
cd ml-service

pip install -r requirements.txt

uvicorn main:app --reload
```

Runs on:

```
http://localhost:8000
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

Runs on:

```
http://localhost:5173
```

---

# 📡 API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | /predict/json | Predict from JSON |
| POST | /predict/csv | Bulk prediction |
| POST | /auth/login | Login |
| POST | /auth/register | Register |
| GET | /predictions | Prediction history |

---

# 📊 Machine Learning

Current model includes:

- Gradient Boosting
- XGBoost
- Feature preprocessing
- Probability prediction
- Explainable AI using SHAP

---

# 🔒 Security

- JWT Authentication
- Password Encryption
- Role-Based Authorization
- Protected REST APIs

---

# 🎯 Future Improvements

- Email notifications
- Real-time monitoring
- Kafka event streaming
- Kubernetes deployment
- Model retraining pipeline
- CI/CD using GitHub Actions
- Cloud deployment (AWS)

---

# 👨‍💻 Author

**Snehal Jadhav**

Computer Engineering Graduate

Full Stack Java Developer • AI/ML Enthusiast

GitHub:
https://github.com/SnehalJadhav180

LinkedIn:
https://www.linkedin.com/in/snehal-j-0909a925a

---

# ⭐ Support

If you found this project useful, consider giving it a ⭐ on GitHub.
