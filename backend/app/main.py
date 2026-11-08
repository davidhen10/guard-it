import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, text

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
  raise RuntimeError("DATABASE_URL is not configured")

engine = create_engine(
  DATABASE_URL,
  pool_pre_ping=True
)

app = FastAPI(
  title="Guard IT",
  description="Security Monitoring Platform",
  version="0.1.0"
)

app.add_middleware(
  CORSMiddleware,
  allow_origins=["http://localhost:5173"],
  allow_credentials=True,
  allow_methods=["GET","POST"],
  allow_headers=["*"],
)

@app.get("/")
def root():
  return {
    "message": "Welcome to Guard IT",
    "version": "0.1.0"
  }

@app.get("/api/health")
def health_check():
  try:
    with engine.connect() as connection:
      connection.execute(text("SELECT 1"))

      return {
        "status": "healthy",
        "database": "connected"
      }

  except Exception as exc:
    raise HTTPException(
      status_code=503,
      detail="Database connection failed"
    ) from exc