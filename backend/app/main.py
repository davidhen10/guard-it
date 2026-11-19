from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import devices
from app.api.routes import events
from app.api.routes import alerts
from app.api.routes import audit_logs
from app.api.routes import auth
from app.api.routes import admin
from app.api.routes import metrics
from app.api.routes import monitor

app = FastAPI(
    title="Guard IT",
    description="Security Monitoring Platform",
    version="0.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(devices.router)
app.include_router(events.router)
app.include_router(alerts.router)
app.include_router(audit_logs.router)
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(metrics.router)
app.include_router(monitor.router)


@app.get("/")
def root():
    return {
        "message": "Welcome to Guard IT",
        "version": "0.2.0"
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}