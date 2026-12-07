import os

# Deterministic, test-only 32-byte base64 Fernet key so unit tests never rely on
# implicit runtime key generation while exercising Settings() cleanly.
os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault(
    "CREDENTIALS_MASTER_KEYS",
    "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
)
