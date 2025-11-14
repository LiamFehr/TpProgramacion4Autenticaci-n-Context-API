import os
import logging
from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import jwt, JWTError
from passlib.context import CryptContext
from sqlmodel import Session, select

from .db import engine
from .models import User

SECRET_KEY = os.getenv("SECRET_KEY", "change_me")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

pwd_context = CryptContext(schemes=["sha256_crypt"], deprecated="auto")

# 👉 Aquí está el cambio importante:
bearer_scheme = HTTPBearer(auto_error=True)

logger = logging.getLogger("auth")
logger.setLevel(logging.INFO)

MAX_BCRYPT_LEN = 72

def _bcrypt_safe(p: str) -> str:
    if not isinstance(p, str):
        p = str(p)
    b = p.encode("utf-8")
    trimmed = False
    if len(b) > MAX_BCRYPT_LEN:
        b = b[:MAX_BCRYPT_LEN]
        trimmed = True
    safe = b.decode("utf-8", errors="ignore")
    logger.info(f"bcrypt_safe: in_bytes={len(p.encode('utf-8'))}, out_bytes={len(b)}, trimmed={trimmed}")
    return safe

def get_session():
    with Session(engine) as session:
        yield session

def hash_password(password: str) -> str:
    safe = _bcrypt_safe(password)
    return pwd_context.hash(safe)

def verify_password(plain: str, hashed: str) -> bool:
    safe = _bcrypt_safe(plain)
    return pwd_context.verify(safe, hashed)

def create_access_token(sub: str, expires_minutes: int = ACCESS_TOKEN_EXPIRE_MINUTES) -> str:
    to_encode = {"sub": sub, "exp": datetime.utcnow() + timedelta(minutes=expires_minutes)}
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    session: Session = Depends(get_session),
) -> User:
    token = credentials.credentials
    cred_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: Optional[str] = payload.get("sub")
        if email is None:
            raise cred_exc
    except JWTError:
        raise cred_exc

    user = session.exec(select(User).where(User.email == email)).first()
    if not user:
        raise cred_exc
    return user