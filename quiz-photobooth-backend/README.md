# Quiz Photobooth — FastAPI Backend

## Setup

```bash
cd quiz-photobooth-backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Configure

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-south-1
S3_BUCKET_NAME=your-bucket-name
FRONTEND_ORIGIN=http://localhost:5173
```

### S3 Bucket Policy (make objects publicly readable)

In AWS Console → S3 → your bucket → Permissions → Bucket Policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-bucket-name/*"
    }
  ]
}
```

## Run

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

API runs at: http://localhost:8000  
Docs at:     http://localhost:8000/docs

## Endpoints

| Method | Path            | Description                        |
|--------|-----------------|------------------------------------|
| GET    | /health         | Health check                       |
| POST   | /upload-photo   | Upload photo → S3, return QR code  |

## POST /upload-photo

Request body:
```json
{
  "image": "data:image/jpeg;base64,...",
  "folder": "photos"
}
```

Response:
```json
{
  "s3_url":  "https://bucket.s3.region.amazonaws.com/photos/20260305_143022_abc123.jpg",
  "qr_code": "data:image/png;base64,...",
  "filename": "20260305_143022_abc123.jpg"
}
```
