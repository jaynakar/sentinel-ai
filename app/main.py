"""
main.py

FastAPI application entry point for Sentinel AI.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.startup import initialize

app = FastAPI(
    title="Sentinel AI — Hybrid Fraud Detection API",
    description=(
        "Credit Card Dataset → Preprocessing → Autoencoder → "
        "Reconstruction Error → XGBoost → Fraud Prediction"
    ),
    version="2.0",
)

# Allow the Vite dev server / preview origin to call the API during development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_origin_regex=r"https://.*\.e2b\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    initialize()


app.include_router(router)
