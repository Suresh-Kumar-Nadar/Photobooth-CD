"""
Quiz Photobooth — FastAPI Backend
----------------------------------
POST /upload-photo
  - Receives a JPEG base64 dataURL from the frontend
  - Uploads it to S3 with a unique timestamped filename
  - Returns the public S3 URL + a base64-encoded QR code PNG
"""

import os
import io
import base64
import uuid
from datetime import datetime

import boto3
import qrcode
from PIL import Image
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()



# ── Config ────────────────────────────────────────────────────────
AWS_ACCESS_KEY_ID     = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_REGION            = os.getenv("AWS_REGION", "ap-south-1")
S3_BUCKET_NAME        = os.getenv("S3_BUCKET_NAME")
FRONTEND_ORIGIN       = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

# ── FastAPI app ───────────────────────────────────────────────────

print("BUCKET:", S3_BUCKET_NAME)
print("KEY:", AWS_ACCESS_KEY_ID)
app = FastAPI(
    title="Quiz Photobooth API",
    root_path="/api"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── S3 client ─────────────────────────────────────────────────────
s3 = boto3.client(
    "s3",
    region_name=AWS_REGION,
    aws_access_key_id=AWS_ACCESS_KEY_ID,
    aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
)

# ── Request / Response models ─────────────────────────────────────
class UploadRequest(BaseModel):
    image: str          # data:image/jpeg;base64,<data>  OR just <base64data>
    folder: str = "photos"   # S3 folder/prefix

class UploadResponse(BaseModel):
    s3_url: str         # public S3 URL of uploaded photo
    qr_code: str        # data:image/png;base64,<qr image>
    filename: str       # e.g. 20260305_143022_abc123.jpg

# ── Helpers ───────────────────────────────────────────────────────
def decode_dataurl(data: str) -> bytes:
    """Strip data URL prefix and decode base64 → raw bytes."""
    if data.startswith("data:"):
        _, data = data.split(",", 1)
    return base64.b64decode(data)


def make_qr(url: str, size: int = 400) -> str:
    """Generate a QR code for url, return as base64 PNG data URL."""
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=2,
    )
    qr.add_data(url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="#0a0a0f", back_color="white").convert("RGB")
    img = img.resize((size, size), Image.LANCZOS)

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode()
    return f"data:image/png;base64,{b64}"


# ── Routes ────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/upload-photo", response_model=UploadResponse)
async def upload_photo(req: UploadRequest):
    # 1. Decode image
    try:
        img_bytes = decode_dataurl(req.image)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image data: {e}")

    # 2. Build unique filename
    now      = datetime.now()
    ts       = now.strftime("%Y%m%d_%H%M%S")
    uid      = uuid.uuid4().hex[:6]
    filename = f"{ts}_{uid}.jpg"
    s3_key   = f"{req.folder.strip('/')}/{filename}"

    # 3. Upload to S3
    try:
        s3.put_object(
            Bucket=S3_BUCKET_NAME,
            Key=s3_key,
            Body=img_bytes,
            ContentType="image/jpeg",
            ContentDisposition=f'attachment; filename="{filename}"'
            
            # ACL="public-read",  # uncomment if your bucket uses ACLs
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"S3 upload failed: {e}")

    # 4. Build public URL
    # Standard AWS S3 public URL format:
    s3_url = f"https://{S3_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{s3_key}"

    # 5. Generate QR code
    qr_data_url = make_qr(s3_url)

    return UploadResponse(
        s3_url=s3_url,
        qr_code=qr_data_url,
        filename=filename,
    )
