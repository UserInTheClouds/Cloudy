import json
import time
import urllib.request
# pyrefly: ignore [missing-import]
from fastapi import Depends, HTTPException
# pyrefly: ignore [missing-import]
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from app.config import CLERK_ISSUER

security = HTTPBearer()

_JWKS_CACHE_TTL_SECONDS = 5 * 60
_jwks_cache = {"data": None, "fetched_at": 0.0}

def get_clerk_jwks():
    if not CLERK_ISSUER:
        raise HTTPException(status_code=500, detail="CLERK_ISSUER not configured on backend")

    now = time.time()
    if _jwks_cache["data"] is not None and (now - _jwks_cache["fetched_at"]) < _JWKS_CACHE_TTL_SECONDS:
        return _jwks_cache["data"]

    issuer_url = CLERK_ISSUER.rstrip("/")
    jwks_url = f"{issuer_url}/.well-known/jwks.json"

    try:
        with urllib.request.urlopen(jwks_url) as response:
            jwks = json.loads(response.read().decode())
    except Exception as e:
        if _jwks_cache["data"] is not None:
            return _jwks_cache["data"]
        raise HTTPException(status_code=500, detail=f"Failed to fetch JWKS: {str(e)}")

    _jwks_cache["data"] = jwks
    _jwks_cache["fetched_at"] = now
    return jwks

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        jwks = get_clerk_jwks()
        unverified_header = jwt.get_unverified_header(token)
        rsa_key = {}
        for key in jwks["keys"]:
            if key["kid"] == unverified_header["kid"]:
                rsa_key = {
                    "kty": key["kty"],
                    "kid": key["kid"],
                    "use": key["use"],
                    "n": key["n"],
                    "e": key["e"]
                }
                break
        
        if not rsa_key:
            raise HTTPException(status_code=401, detail="Invalid token kid")
            
        payload = jwt.decode(
            token,
            rsa_key,
            algorithms=["RS256"],
            issuer=CLERK_ISSUER.rstrip("/"),
        )
        return payload.get("sub")
        
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Authentication failed")
