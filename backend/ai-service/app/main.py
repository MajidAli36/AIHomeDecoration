"""
AIHomeDecoration AI microservice (FastAPI).

MOCK_AI=true returns a sample image URL after a short delay.
Replace `/v1/generate` body with a real image-to-image provider later.
API keys must NEVER live in the mobile app.
"""

from __future__ import annotations

import asyncio
import os
from typing import Any

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="AIHomeDecoration AI", version="1.0.0")


class GenerateRequest(BaseModel):
    jobId: str
    input: dict[str, Any] = Field(default_factory=dict)


class GenerateResponse(BaseModel):
    jobId: str
    resultUrl: str
    isMock: bool = True
    provider: str = "mock"


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "AIHomeDecoration-ai"}


@app.post("/v1/generate", response_model=GenerateResponse)
async def generate(body: GenerateRequest) -> GenerateResponse:
    # Simulate model latency
    await asyncio.sleep(1.5)

    mock = os.getenv("MOCK_AI", "true").lower() != "false"
    if mock:
        # Stable sample interior image for development
        url = "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80"
        return GenerateResponse(jobId=body.jobId, resultUrl=url, isMock=True, provider="mock")

    # TODO: call Runware / Replicate / etc. with server-side keys
    raise NotImplementedError("Real AI provider not configured. Set MOCK_AI=true for now.")
