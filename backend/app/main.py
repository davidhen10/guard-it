from contextlib import asynccontextmanager

from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.routes import (
    admin,
    alerts,
    audit_logs,
    auth,
    devices,
    events,
    metrics,
    monitor,
    reports,
)
from app.database import SessionLocal, engine
from app.services.device_monitor import update_device_statuses

scheduler = BackgroundScheduler()


def scheduled_device_check():
    db = SessionLocal()
    try:
        updated = update_device_statuses(db)
        if updated:
            print(f"Device monitor: {updated} device(s) status updated.")
    except Exception as error:
        db.rollback()
        print(f"Device monitor error: {error}")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler.add_job(
        scheduled_device_check,
        trigger="interval",
        seconds=60,
        id="device_status_check",
        replace_existing=True,
        max_instances=1,
    )
    scheduler.start()
    yield
    scheduler.shutdown(wait=False)


app = FastAPI(
    title="Guard IT",
    description="Endpoint monitoring and security event detection platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Agent-Key"],
)

for route_module in (
    devices,
    events,
    alerts,
    audit_logs,
    auth,
    admin,
    metrics,
    monitor,
    reports,
):
    app.include_router(route_module.router)


@app.get("/")
def root():
    return {"message": "Guard IT API", "version": "1.0.0"}


@app.get("/api/health")
def health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"status": "unhealthy", "database": "unavailable"},
        )
