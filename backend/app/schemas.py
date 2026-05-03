from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models import OrderStatus, UserRole


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: UserRole = UserRole.customer


class UserCreate(UserBase):
    password: str = Field(min_length=8)


class UserRead(UserBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RestaurantCreate(BaseModel):
    name: str
    cuisine: str
    address: str


class RestaurantRead(RestaurantCreate):
    id: int
    owner_id: int

    model_config = ConfigDict(from_attributes=True)


class MenuItemCreate(BaseModel):
    name: str
    category: str = "Main Course"
    description: str = ""
    image_url: str = ""
    price: float = Field(gt=0)
    is_available: bool = True


class MenuItemUpdate(BaseModel):
    name: str | None = None
    category: str | None = None
    description: str | None = None
    image_url: str | None = None
    price: float | None = Field(default=None, gt=0)
    is_available: bool | None = None


class MenuItemRead(MenuItemCreate):
    id: int
    restaurant_id: int

    model_config = ConfigDict(from_attributes=True)


class OrderItemCreate(BaseModel):
    menu_item_id: int
    quantity: int = Field(gt=0)


class OrderCreate(BaseModel):
    restaurant_id: int
    customer_name: str
    customer_email: EmailStr
    customer_phone: str = Field(min_length=7, max_length=20)
    delivery_address: str
    items: list[OrderItemCreate]


class OrderItemRead(BaseModel):
    id: int
    menu_item_id: int
    quantity: int
    unit_price: float

    model_config = ConfigDict(from_attributes=True)


class OrderRead(BaseModel):
    id: int
    customer_id: int
    restaurant_id: int
    status: OrderStatus
    total: float
    customer_name: str
    customer_email: str
    customer_phone: str
    delivery_address: str
    created_at: datetime
    items: list[OrderItemRead]

    model_config = ConfigDict(from_attributes=True)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
