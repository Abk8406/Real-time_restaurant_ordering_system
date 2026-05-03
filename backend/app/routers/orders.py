from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.email import send_order_notification
from app.core.realtime import manager
from app.deps import get_current_user, require_roles
from app.models import MenuItem, Order, OrderItem, Restaurant, User, UserRole
from app.schemas import OrderCreate, OrderRead, OrderStatusUpdate


router = APIRouter(prefix="/orders", tags=["orders"])


@router.get("", response_model=list[OrderRead])
def list_orders(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc())
    if current_user.role == UserRole.customer:
        query = query.filter(Order.customer_id == current_user.id)
    elif current_user.role == UserRole.owner:
        restaurant_ids = [restaurant.id for restaurant in current_user.restaurants]
        query = query.filter(Order.restaurant_id.in_(restaurant_ids or [0]))
    return query.all()


@router.post("", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
async def create_order(
    payload: OrderCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_roles([UserRole.customer])),
    db: Session = Depends(get_db),
):
    restaurant = db.query(Restaurant).options(selectinload(Restaurant.owner)).get(payload.restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    if not payload.items:
        raise HTTPException(status_code=400, detail="Order must contain at least one item")

    menu_ids = [item.menu_item_id for item in payload.items]
    menu_items = (
        db.query(MenuItem)
        .filter(MenuItem.restaurant_id == payload.restaurant_id, MenuItem.id.in_(menu_ids), MenuItem.is_available.is_(True))
        .all()
    )
    menu_by_id = {item.id: item for item in menu_items}
    missing = [item_id for item_id in menu_ids if item_id not in menu_by_id]
    if missing:
        raise HTTPException(status_code=400, detail=f"Unavailable menu items: {missing}")

    total = sum(menu_by_id[item.menu_item_id].price * item.quantity for item in payload.items)
    order = Order(
        customer_id=current_user.id,
        restaurant_id=payload.restaurant_id,
        customer_name=payload.customer_name,
        customer_email=str(payload.customer_email),
        customer_phone=payload.customer_phone,
        delivery_address=payload.delivery_address,
        total=round(total, 2),
    )
    order.items = [
        OrderItem(
            menu_item_id=item.menu_item_id,
            quantity=item.quantity,
            unit_price=menu_by_id[item.menu_item_id].price,
        )
        for item in payload.items
    ]
    db.add(order)
    db.commit()
    order = (
        db.query(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.menu_item), selectinload(Order.restaurant), selectinload(Order.customer))
        .get(order.id)
    )
    background_tasks.add_task(send_order_notification, order, restaurant.owner.email)
    await manager.broadcast(
        {
            "type": "order_created",
            "order_id": order.id,
            "restaurant_id": order.restaurant_id,
            "customer_id": order.customer_id,
            "status": order.status,
        }
    )
    return order


@router.patch("/{order_id}/status", response_model=OrderRead)
async def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    current_user: User = Depends(require_roles([UserRole.owner, UserRole.admin])),
    db: Session = Depends(get_db),
):
    order = db.query(Order).options(selectinload(Order.items)).get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if current_user.role == UserRole.owner:
        owns_restaurant = any(restaurant.id == order.restaurant_id for restaurant in current_user.restaurants)
        if not owns_restaurant:
            raise HTTPException(status_code=403, detail="You can only update orders for your restaurants")

    order.status = payload.status
    db.commit()
    db.refresh(order)
    await manager.broadcast(
        {
            "type": "order_status_changed",
            "order_id": order.id,
            "restaurant_id": order.restaurant_id,
            "customer_id": order.customer_id,
            "status": order.status,
        }
    )
    return order
