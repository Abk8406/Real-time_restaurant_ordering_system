from email.message import EmailMessage
import smtplib

from app.core.config import get_settings
from app.models import Order


def send_order_notification(order: Order, owner_email: str | None = None) -> None:
    settings = get_settings()
    recipient = owner_email or settings.restaurant_owner_email

    subject = f"New order #{order.id} received"
    lines = [
        f"New order #{order.id}",
        f"Restaurant: {order.restaurant.name}",
        f"Customer: {order.customer_name or order.customer.name} ({order.customer_email or order.customer.email})",
        f"Phone: {order.customer_phone}",
        f"Delivery address: {order.delivery_address}",
        f"Total: {order.total}",
        "",
        "Items:",
    ]
    for item in order.items:
        lines.append(f"- {item.quantity} x {item.menu_item.name} @ {item.unit_price}")

    if not settings.smtp_host:
        print(f"[email disabled] To: {recipient} | {subject}")
        print("\n".join(lines))
        return

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = settings.smtp_from_email
    message["To"] = recipient
    message.set_content("\n".join(lines))

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as smtp:
        if settings.smtp_use_tls:
            smtp.starttls()
        if settings.smtp_username:
            smtp.login(settings.smtp_username, settings.smtp_password)
        smtp.send_message(message)
