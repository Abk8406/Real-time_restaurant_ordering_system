from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.database import Base, engine
from app.core.schema import ensure_runtime_schema
from app.routers import admin, auth, orders, realtime, restaurants


settings = get_settings()

Base.metadata.create_all(bind=engine)
ensure_runtime_schema()

app = FastAPI(title="Restaurant Ordering API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(restaurants.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(realtime.router, prefix="/api")


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
