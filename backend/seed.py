from app.core.database import Base, SessionLocal, engine
from app.core.schema import ensure_runtime_schema
from app.core.security import get_password_hash
from app.models import MenuItem, Restaurant, User, UserRole


MENU = [
    ("Breakfast", "Aloo Paratha", "Stuffed wheat paratha, curd, pickle, butter", 99),
    ("Breakfast", "Chole Kulche", "Soft kulche with spiced chickpeas and onion salad", 129),
    ("Breakfast", "Poha with Jalebi", "Light poha, peanuts, herbs, and sweet jalebi", 89),
    ("Breakfast", "Paneer Sandwich", "Grilled paneer, chutney, onions, capsicum", 119),
    ("Main Course", "Paneer Butter Masala", "Creamy tomato gravy with soft paneer cubes", 249),
    ("Main Course", "Dal Makhani", "Slow-cooked black lentils finished with butter", 219),
    ("Main Course", "Kadhai Paneer", "Paneer tossed with peppers and kadhai masala", 259),
    ("Main Course", "Rajma Masala", "Punjabi rajma served rich and homestyle", 199),
    ("Meals", "North Indian Thali", "Dal, paneer sabzi, rice, roti, raita, salad", 299),
    ("Meals", "Executive Lunch Box", "Rice, dal, seasonal sabzi, two rotis, pickle", 189),
    ("Meals", "Family Combo", "Paneer curry, dal makhani, rice, six rotis, salad", 699),
    ("Snacks", "Samosa Chaat", "Crisp samosa, chole, chutneys, sev", 109),
    ("Snacks", "Veg Pakora", "Mixed vegetable fritters with mint chutney", 99),
    ("Breads", "Butter Naan", "Tandoor naan brushed with butter", 49),
    ("Breads", "Tandoori Roti", "Whole wheat roti from the tandoor", 25),
    ("Drinks", "Sweet Lassi", "Chilled Punjabi lassi", 79),
    ("Drinks", "Masala Chaas", "Spiced buttermilk with roasted cumin", 49),
]


def upsert_user(db, name: str, email: str, role: UserRole) -> User:
    user = db.query(User).filter(User.email == email).first()
    if user:
        return user
    user = User(name=name, email=email, role=role, hashed_password=get_password_hash("password123"))
    db.add(user)
    db.flush()
    return user


def run():
    Base.metadata.create_all(bind=engine)
    ensure_runtime_schema()
    db = SessionLocal()
    try:
        admin = upsert_user(db, "Admin User", "admin@example.com", UserRole.admin)
        owner = upsert_user(db, "Restaurant Owner", "owner@example.com", UserRole.owner)
        upsert_user(db, "Guest Customer", "customer@example.com", UserRole.customer)

        restaurant = db.query(Restaurant).filter(Restaurant.name == "Punjabi Rasoi").first()
        if not restaurant:
            restaurant = Restaurant(
                name="Punjabi Rasoi",
                cuisine="North Indian",
                address="Main Road, Near City Center",
                owner_id=owner.id,
            )
            db.add(restaurant)
            db.flush()
        else:
            restaurant.cuisine = "North Indian"
            restaurant.owner_id = owner.id

        if db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant.id).count() < len(MENU):
            db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant.id).delete()
            db.add_all(
                [
                    MenuItem(
                        restaurant_id=restaurant.id,
                        category=category,
                        name=name,
                        description=description,
                        price=price,
                    )
                    for category, name, description, price in MENU
                ]
            )

        db.commit()
        print("Seeded restaurant: Punjabi Rasoi")
        print("Seeded users: admin@example.com, owner@example.com, customer@example.com")
        print("All seeded passwords: password123")
        _ = admin
    finally:
        db.close()


if __name__ == "__main__":
    run()
