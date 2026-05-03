from app.core.database import Base, SessionLocal, engine
from app.core.schema import ensure_runtime_schema
from app.core.security import get_password_hash
from app.models import MenuItem, Restaurant, User, UserRole


MENU = [
    ("Breakfast", "Aloo Paratha", "Stuffed wheat paratha, curd, pickle, butter", 99, "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80"),
    ("Breakfast", "Chole Kulche", "Soft kulche with spiced chickpeas and onion salad", 129, "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80"),
    ("Breakfast", "Poha with Jalebi", "Light poha, peanuts, herbs, and sweet jalebi", 89, "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=900&q=80"),
    ("Breakfast", "Paneer Sandwich", "Grilled paneer, chutney, onions, capsicum", 119, "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80"),
    ("Main Course", "Paneer Butter Masala", "Creamy tomato gravy with soft paneer cubes", 249, "https://images.unsplash.com/photo-1631452180775-533e224252c0?auto=format&fit=crop&w=900&q=80"),
    ("Main Course", "Dal Makhani", "Slow-cooked black lentils finished with butter", 219, "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80"),
    ("Main Course", "Kadhai Paneer", "Paneer tossed with peppers and kadhai masala", 259, "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=80"),
    ("Main Course", "Rajma Masala", "Punjabi rajma served rich and homestyle", 199, "https://images.unsplash.com/photo-1617692855027-33b14f061079?auto=format&fit=crop&w=900&q=80"),
    ("Meals", "North Indian Thali", "Dal, paneer sabzi, rice, roti, raita, salad", 299, "https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=900&q=80"),
    ("Meals", "Executive Lunch Box", "Rice, dal, seasonal sabzi, two rotis, pickle", 189, "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=900&q=80"),
    ("Meals", "Family Combo", "Paneer curry, dal makhani, rice, six rotis, salad", 699, "https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=900&q=80"),
    ("Snacks", "Samosa Chaat", "Crisp samosa, chole, chutneys, sev", 109, "https://images.unsplash.com/photo-1601050690117-64b6b7003509?auto=format&fit=crop&w=900&q=80"),
    ("Snacks", "Veg Pakora", "Mixed vegetable fritters with mint chutney", 99, "https://images.unsplash.com/photo-1626509653291-18d9a934b9db?auto=format&fit=crop&w=900&q=80"),
    ("Breads", "Butter Naan", "Tandoor naan brushed with butter", 49, "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=900&q=80"),
    ("Breads", "Tandoori Roti", "Whole wheat roti from the tandoor", 25, "https://images.unsplash.com/photo-1619860860774-1e2e17343432?auto=format&fit=crop&w=900&q=80"),
    ("Drinks", "Sweet Lassi", "Chilled Punjabi lassi", 79, "https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=900&q=80"),
    ("Drinks", "Masala Chaas", "Spiced buttermilk with roasted cumin", 49, "https://images.unsplash.com/photo-1577805947697-89e18249d767?auto=format&fit=crop&w=900&q=80"),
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
                        image_url=image_url,
                    )
                    for category, name, description, price, image_url in MENU
                ]
            )
        else:
            for category, name, description, price, image_url in MENU:
                item = db.query(MenuItem).filter(MenuItem.restaurant_id == restaurant.id, MenuItem.name == name).first()
                if item:
                    item.category = category
                    item.description = description
                    item.price = price
                    item.image_url = image_url

        db.commit()
        print("Seeded restaurant: Punjabi Rasoi")
        print("Seeded users: admin@example.com, owner@example.com, customer@example.com")
        print("All seeded passwords: password123")
        _ = admin
    finally:
        db.close()


if __name__ == "__main__":
    run()
