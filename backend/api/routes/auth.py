from fastapi import APIRouter, HTTPException
import jwt
import datetime
from config import ADMIN_USER, ADMIN_PASS, JWT_SECRET
from pydantic import BaseModel

router = APIRouter()

class LoginRequest(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest):
    if data.username != ADMIN_USER or data.password != ADMIN_PASS:
        raise HTTPException(status_code=401, detail="Login yoki parol noto'g'ri")
    
    payload = {
        "sub": data.username,
        "role": "admin",
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7),
    }
    token = jwt.encode(payload, JWT_SECRET, algorithm="HS256")
    return TokenResponse(access_token=token)
