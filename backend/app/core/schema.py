from sqlalchemy import inspect, text

from app.core.database import engine


def ensure_runtime_schema() -> None:
    if not str(engine.url).startswith("sqlite"):
        return

    inspector = inspect(engine)
    if not inspector.has_table("menu_items"):
        return

    columns = {column["name"] for column in inspector.get_columns("menu_items")}
    with engine.begin() as connection:
        if "category" not in columns:
            connection.execute(text("ALTER TABLE menu_items ADD COLUMN category VARCHAR(80) NOT NULL DEFAULT 'Main Course'"))
        if "image_url" not in columns:
            connection.execute(text("ALTER TABLE menu_items ADD COLUMN image_url VARCHAR(500) NOT NULL DEFAULT ''"))

    order_columns = {column["name"] for column in inspector.get_columns("orders")} if inspector.has_table("orders") else set()
    with engine.begin() as connection:
        if "customer_name" not in order_columns:
            connection.execute(text("ALTER TABLE orders ADD COLUMN customer_name VARCHAR(120) NOT NULL DEFAULT ''"))
        if "customer_email" not in order_columns:
            connection.execute(text("ALTER TABLE orders ADD COLUMN customer_email VARCHAR(255) NOT NULL DEFAULT ''"))
        if "customer_phone" not in order_columns:
            connection.execute(text("ALTER TABLE orders ADD COLUMN customer_phone VARCHAR(30) NOT NULL DEFAULT ''"))
