# Created by Sekar Nagarajan (2026-12-31)
from app.knowledge.ingest.sanitize import sanitize


def test_sanitize_password():
    assert "[REDACTED]" in sanitize("password=SuperSecret123")


def test_sanitize_jdbc():
    text = sanitize("jdbc:sqlserver://10.0.0.5:1433;Password=x")
    assert "10.0.0.5" not in text or "[REDACTED" in text
    assert "Password=x" not in text or "[REDACTED" in text


def test_sanitize_email_and_token():
    out = sanitize("contact me@example.com with sk-abcdefghijklmnopqrstuv")
    assert "me@example.com" not in out
    assert "sk-abcdefghijklmnopqrstuv" not in out
