# Modified by Sekar Nagarajan (2026-12-30)
from __future__ import annotations

from app.config import Settings
from app.main import create_app


def test_cors_middleware_added_when_origins_configured():
    settings = Settings(
        env="development",
        auth_mode="trusted-dev",
        redis_url="memory://",
        cors_origins=["https://portal.example.com"],
        rag_vector_enabled=False,
    )
    app = create_app(settings)
    names = [m.cls.__name__ for m in app.user_middleware]
    assert "CORSMiddleware" in names


def test_cors_middleware_absent_by_default():
    settings = Settings(
        env="development",
        auth_mode="trusted-dev",
        redis_url="memory://",
        cors_origins=[],
        rag_vector_enabled=False,
    )
    app = create_app(settings)
    names = [m.cls.__name__ for m in app.user_middleware]
    assert "CORSMiddleware" not in names
