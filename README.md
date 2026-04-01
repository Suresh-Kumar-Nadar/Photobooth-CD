# Quiz Photobooth – DevOps Journey (Docker → Kubernetes → Ingress → HTTPS)

This project documents the complete journey of deploying a full-stack application from **local Docker setup to Kubernetes with Ingress and HTTPS**.

---

#  Project Journey

```plaintext
Local Dev → Docker → Docker Compose → Kubernetes → Ingress → HTTPS
```

---

# 🐳 Step 1: Docker Setup

## Backend

* Used **python:3.10-slim** (smaller image)
* Created non-root user (`appuser`)
* Ran FastAPI using Uvicorn

```bash
docker build -t backend-image:latest .
docker run -p 8000:8000 --env-file .env backend-image
```

---

## Frontend

* Used **multi-stage build**

  * Node → build React
  * NGINX → serve app
* Used non-root user
* Used port **8008** (non-root user cannot bind to 80)

### NGINX Config (SPA Fix)

```nginx
server {
  listen 8008;

  root /usr/share/nginx/html;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

```bash
docker build -t frontend-image:latest .
docker run -p 8008:8008 frontend-image
```

---

# 🐳 Step 2: Docker Compose

* Used custom network
* Simplified startup:

```bash
docker-compose up
```

---

# ☸️ Step 3: Move to Kubernetes

* Created `k8s/` folder
* Used namespace
* Replaced `.env` with:

  * **Secrets (sensitive)**
  * **ConfigMap (non-sensitive)**

---

# 🔐 Secrets

```bash
kubectl create secret generic backend-secret \
  --from-env-file=.env \
  --dry-run=client -o yaml > secret.yaml
```

⚠️ Stored as base64 (not encrypted by default)

---

# 📦 ConfigMap

```yaml
AWS_REGION
S3_BUCKET_NAME
FRONTEND_ORIGIN
```

---

# ⚙️ Backend Deployment Changes

```yaml
envFrom:
  - secretRef:
      name: backend-secret
  - configMapRef:
      name: backend-config
```

---

# 🌐 Frontend Runtime Config (env.js)

Instead of `.env`, used **ConfigMap + volume mount**

```yaml
volumeMounts:
  - name: env-config
    mountPath: /usr/share/nginx/html/env.js
    subPath: env.js
```

---

# 🔁 Services

* Used **NodePort** for testing
* Switched to **ClusterIP** for production
* Used Ingress for external access

---

# 🌐 Step 4: Ingress (Path-Based Routing)

```plaintext
/      → frontend
/api   → backend
```

### Ingress Config

```yaml
- path: /api(/|$)(.*)
  pathType: ImplementationSpecific

- path: /
  pathType: Prefix
```

---

# ⚙️ Backend Fix (VERY IMPORTANT)

```python
app = FastAPI(
    title="Quiz Photobooth API",
    root_path="/api"
)
```

✔ Required for Swagger behind Ingress

---

# 🔐 Step 5: HTTPS (TLS)

### Generate certificate

```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout tls.key -out tls.crt \
  -subj "/CN=myapp.local/O=myapp"
```

### Create secret

```bash
kubectl create secret tls myapp-tls \
  --key tls.key \
  --cert tls.crt
```

---

### Add to Ingress

```yaml
tls:
  - hosts:
    - myapp.local
    secretName: myapp-tls
```

---

# 🧠 NGINX Final Fix (Critical)

```nginx
server {
  listen 8008;

  root /usr/share/nginx/html;
  index index.html;

  location = /env.js {
    default_type application/javascript;
    try_files $uri =404;
  }

  location /assets/ {
    try_files $uri =404;
  }

  location /icons/ {
    try_files $uri =404;
  }

  location = /manifest.json {
    try_files $uri =404;
  }

  location = /sw.js {
    try_files $uri =404;
  }

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

---

# 🔁 Rollout Changes

```bash
kubectl rollout restart deployment frontend-deployment
kubectl rollout restart deployment backend-deployment
```

---

# 🌐 Access Application

```bash
<minikube-ip> myapp.local
```

Open:

```plaintext
https://myapp.local
```

---

# 🔥 Key Problems & Fixes

---

## ❌ 503 Error

✔ Fixed labels & ports

---

## ❌ Swagger not working

✔ Added `root_path="/api"`

---

## ❌ Frontend API hardcoded

✔ Used ConfigMap + env.js

---

## ❌ Camera not working

✔ Enabled HTTPS

---

## ❌ MIME type errors

✔ Fixed:

* NGINX routing order
* Removed ingress rewrite

---

# 🧠 Learnings

* ConfigMap allows runtime config
* SPA apps require correct NGINX routing
* Ingress rewrite can break frontend
* HTTPS required for browser APIs
* FastAPI needs `root_path` behind proxy

---

# 🚀 Final Result

* Full Kubernetes deployment
* Path-based routing
* HTTPS enabled
* Runtime configuration
* Production-ready architecture

---

# 👨‍💻 Author

Suresh Kumar Nadar

v2 : Coming soon 

