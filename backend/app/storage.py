import asyncio

import boto3
from botocore.config import Config

from app.config import settings


def _s3_client():
    return boto3.client(
        "s3",
        endpoint_url=settings.s3_endpoint or None,
        aws_access_key_id=settings.s3_access_key,
        aws_secret_access_key=settings.s3_secret_key,
        region_name=settings.s3_region,
        config=Config(signature_version="s3v4"),
    )


def generate_upload_url(key: str, content_type: str = "application/pdf", expires_in: int = 300) -> str:
    client = _s3_client()
    params = {
        "Bucket": settings.s3_bucket,
        "Key": key,
        "ContentType": content_type,
    }
    return client.generate_presigned_url(
        "put_object", Params=params, ExpiresIn=expires_in
    )


def generate_download_url(key: str, expires_in: int = 300) -> str:
    client = _s3_client()
    params = {"Bucket": settings.s3_bucket, "Key": key}
    return client.generate_presigned_url(
        "get_object", Params=params, ExpiresIn=expires_in
    )


async def delete_object(key: str) -> None:
    client = _s3_client()
    await asyncio.to_thread(client.delete_object, Bucket=settings.s3_bucket, Key=key)
