# Created by Sekar Nagarajan (2026-12-31)
"""Secret / PII / credential redaction before embedding."""

from __future__ import annotations

import re

# Connection strings, JDBC URLs, tokens, private IPs, emails, common secrets.
_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (
        re.compile(
            r"(?i)(jdbc:[^\s\"']+|Server=[^;\"']+;.*?(Password|Pwd)=[^;\"']+)",
        ),
        "[REDACTED_JDBC]",
    ),
    (
        re.compile(
            r"(?i)(password|passwd|pwd|secret|api[_-]?key|access[_-]?token|"
            r"auth[_-]?token|bearer)\s*[=:]\s*['\"]?[^\s'\"]{4,}",
        ),
        r"\1=[REDACTED]",
    ),
    (
        re.compile(
            r"(?i)\b(sk-[a-zA-Z0-9]{16,}|gsk_[a-zA-Z0-9]{16,}|"
            r"ghp_[a-zA-Z0-9]{20,}|xox[baprs]-[a-zA-Z0-9-]{10,})\b",
        ),
        "[REDACTED_TOKEN]",
    ),
    (
        re.compile(
            r"\b(?:10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|"
            r"172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})\b",
        ),
        "[REDACTED_IP]",
    ),
    (
        re.compile(
            r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b",
        ),
        "[REDACTED_EMAIL]",
    ),
    (
        re.compile(
            r"(?i)(-----BEGIN [A-Z ]*PRIVATE KEY-----).*?(-----END [A-Z ]*PRIVATE KEY-----)",
            re.DOTALL,
        ),
        "[REDACTED_PRIVATE_KEY]",
    ),
]


def sanitize(text: str) -> str:
    """Return text with secrets, credentials, private IPs, and emails scrubbed."""
    if not text:
        return text
    out = text
    for pattern, repl in _PATTERNS:
        out = pattern.sub(repl, out)
    return out
