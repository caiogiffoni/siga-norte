import asyncio
import os
from pathlib import Path
from typing import Tuple

import boto3
from botocore.config import Config

from app.config import settings

UPLOAD_DIR = Path(__file__).parent.parent / "uploads"


def _s3_client():
    return boto3.client(
        "s3",
        endpoint_url=settings.s3_endpoint or None,
        aws_access_key_id=settings.s3_access_key,
        aws_secret_access_key=settings.s3_secret_key,
        region_name=settings.s3_region,
        config=Config(signature_version="s3v4"),
    )


def _use_s3() -> bool:
    return bool(settings.s3_endpoint and settings.s3_access_key and settings.s3_secret_key)


async def save_upload(key: str, content: bytes, content_type: str = "application/pdf") -> None:
    if _use_s3():
        client = _s3_client()
        await asyncio.to_thread(
            client.put_object,
            Bucket=settings.s3_bucket,
            Key=key,
            Body=content,
            ContentType=content_type,
        )
    else:
        target = UPLOAD_DIR / key
        target.parent.mkdir(parents=True, exist_ok=True)
        with open(target, "wb") as f:
            f.write(content)


async def read_upload(key: str) -> Tuple[bytes, str]:
    if _use_s3():
        client = _s3_client()
        response = await asyncio.to_thread(client.get_object, Bucket=settings.s3_bucket, Key=key)
        content = await asyncio.to_thread(response["Body"].read)
        return content, response.get("ContentType", "application/pdf")

    path = UPLOAD_DIR / key
    with open(path, "rb") as f:
        return f.read(), "application/pdf"


async def delete_upload(key: str) -> None:
    if _use_s3():
        client = _s3_client()
        await asyncio.to_thread(client.delete_object, Bucket=settings.s3_bucket, Key=key)
    else:
        path = UPLOAD_DIR / key
        if path.exists():
            path.unlink()
