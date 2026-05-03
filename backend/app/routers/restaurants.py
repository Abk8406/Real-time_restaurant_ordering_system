from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.realtime import manager
from app.deps import get_current_user, require_roles
from app.models import MenuItem, Restaurant, User, UserRole
from app.schemas import MenuItemCreate, MenuItemRead, MenuItemUpdate, RestaurantCreate, RestaurantRead


router = APIRouter(prefix="/restaurants", tags=["restaurants"])


@router.get("", response_model=list[RestaurantRead])
def list_restaurants(db: Session = Depends(get_db)):
    return db.query(Restaurant).order_by(Restaurant.name).all()


@router.post("", response_model=RestaurantRead, status_code=status.HTTP_201_CREATED)
def create_restaurant(
    payload: RestaurantCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.owner, UserRole.admin])),
):
    owner_id = current_user.id
    restaurant = Restaurant(**payload.model_dump(), owner_id=owner_id)
    db.add(restaurant)
    db.commit()
    db.refresh(restaurant)
    return restaurant


@router.get("/{restaurant_id}/menu", response_model=list[MenuItemRead])
def list_menu(restaurant_id: int, db: Session = Depends(get_db)):
    restaurant = db.get(Restaurant, restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant_id).order_by(MenuItem.name).all()


def ensure_restaurant_manager(restaurant: Restaurant, current_user: User) -> None:
    if current_user.role != UserRole.admin and restaurant.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only manage your own restaurants")


@router.post("/{restaurant_id}/menu", response_model=MenuItemRead, status_code=status.HTTP_201_CREATED)
async def create_menu_item(
    restaurant_id: int,
    payload: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.owner, UserRole.admin])),
):
    restaurant = db.query(Restaurant).options(selectinload(Restaurant.menu_items)).get(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    ensure_restaurant_manager(restaurant, current_user)

    item = MenuItem(**payload.model_dump(), restaurant_id=restaurant_id)
    db.add(item)
    db.commit()
    db.refresh(item)
    await manager.broadcast({"type": "menu_changed", "restaurant_id": restaurant_id, "action": "created"})
    return item


@router.patch("/{restaurant_id}/menu/{item_id}", response_model=MenuItemRead)
async def update_menu_item(
    restaurant_id: int,
    item_id: int,
    payload: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.owner, UserRole.admin])),
):
    restaurant = db.get(Restaurant, restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    ensure_restaurant_manager(restaurant, current_user)

    item = db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant_id, MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)
    await manager.broadcast({"type": "menu_changed", "restaurant_id": restaurant_id, "item_id": item_id, "action": "updated"})
    return item


@router.delete("/{restaurant_id}/menu/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_menu_item(
    restaurant_id: int,
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([UserRole.owner, UserRole.admin])),
):
    restaurant = db.get(Restaurant, restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    ensure_restaurant_manager(restaurant, current_user)

    item = db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant_id, MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    db.delete(item)
    db.commit()
    await manager.broadcast({"type": "menu_changed", "restaurant_id": restaurant_id, "item_id": item_id, "action": "deleted"})
    return None
