"""FastAPI entrypoint and AWS Lambda Mangum handler for PFGuard."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum

from backend.api.routes import router
from backend.config import settings

app = FastAPI(
    title="PFGuard API",
    description="EPFO Claim Rejection Risk & Compliance Analyzer",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

# AWS Lambda entrypoint
handler = Mangum(app)
