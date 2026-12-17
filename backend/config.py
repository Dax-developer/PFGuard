"""Application configuration loaded from environment variables."""

import os


class Settings:
    """Central configuration for local and AWS Lambda execution."""

    AWS_REGION: str = os.getenv("AWS_REGION", "us-east-1")
    S3_BUCKET: str = os.getenv("S3_BUCKET", "pfguard-uploads-726016642612")
    DYNAMODB_TABLE: str = os.getenv("DYNAMODB_TABLE", "PFGuard_Audits")
    BEDROCK_MODEL_ID: str = os.getenv("BEDROCK_MODEL_ID", "amazon.nova-lite-v1:0")
    CORS_ORIGINS: list[str] = [
        o.strip() for o in os.getenv("CORS_ORIGINS", "*").split(",") if o.strip()
    ]


settings = Settings()
