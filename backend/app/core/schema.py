from sqlalchemy import inspect, text

from app.core.database import engine


def ensure_runtime_schema() -> None:
    if not str(engine.url).startswith("sqlite"):
        return

    inspector = inspect(engine)
    if not inspector.has_table("menu_items"):
        return

    columns = {column["name"] for column in inspector.get_columns("menu_items")}
    if "category" not in columns:
        with engine.begin() as connection:
            connection.execute(text("ALTER TABLE menu_items ADD COLUMN category VARCHAR(80) NOT NULL DEFAULT 'Main Course'"))
