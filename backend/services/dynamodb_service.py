"""Amazon DynamoDB service for storing masked compliance audit records."""

from datetime import datetime, timezone
from decimal import Decimal
import logging
from typing import Any

import boto3

from backend.config import settings

logger = logging.getLogger(__name__)


def _to_dynamo(value: Any) -> Any:
    if isinstance(value, float):
        return Decimal(str(value))
    if isinstance(value, dict):
        return {k: _to_dynamo(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_to_dynamo(v) for v in value]
    return value


def save_masked_audit(audit_record: dict[str, Any]) -> bool:
    """Persist masked audit summary to DynamoDB; returns True on success."""
    item = {
        **audit_record,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    try:
        table = boto3.resource("dynamodb", region_name=settings.AWS_REGION).Table(
            settings.DYNAMODB_TABLE
        )
        table.put_item(Item=_to_dynamo(item))
        return True
    except Exception as exc:
        logger.warning("DynamoDB save skipped/failed: %s", exc)
        return False
