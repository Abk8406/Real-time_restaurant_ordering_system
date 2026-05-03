import {
  BadgeIndianRupee,
  Bike,
  Building2,
  ChefHat,
  Clock3,
  Flame,
  LayoutDashboard,
  LogOut,
  MailCheck,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  TimerReset,
  UserRound,
  Utensils,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { MenuItem, Order, Restaurant, Role, User, api, realtimeUrl } from "./api";

const tokenKey = "restaurant_token";
const foodCovers = [
  "linear-gradient(135deg, #ff8a3d, #ffcf54)",
  "linear-gradient(135deg, #ef476f, #ffd166)",
  "linear-gradient(135deg, #06d6a0, #118ab2)",
  "linear-gradient(135deg, #7c3aed, #f97316)",
  "linear-gradient(135deg, #0f766e, #facc15)",
];
const categories = ["All", "Breakfast", "Main Course", "Meals", "Snacks", "Breads", "Drinks"];
const promiseCards = [
  {
    icon: <ChefHat size={20} />,
    title: "North Indian menu, beautifully organized",
    text: "Breakfast, main course, meals, snacks, breads, and drinks are grouped clearly so customers can find the right food fast.",
  },
  {
    icon: <TimerReset size={20} />,
    title: "Live order flow",
    text: "Customers can place orders confidently while the customer and owner screens refresh automatically for current order status.",
  },
  {
    icon: <MailCheck size={20} />,
    title: "Owner email alerts",
    text: "Every confirmed order can notify the restaurant owner by email, keeping the kitchen connected without extra manual checking.",
  },
];
const restaurantStory = [
  "Designed just for your restaurant, Punjabi Rasoi brings the convenience of a Swiggy-style ordering experience to one focused North Indian kitchen.",
  "Customers can browse breakfast, main course, meals, snacks, breads, and drinks in one place, then filter by meal type to find exactly what they want.",
  "When an order is confirmed, the owner can receive an email notification while the customer and kitchen dashboards keep refreshing for current status.",
];
type RealtimeMessage = {
  type: "order_created" | "order_status_changed" | "menu_changed";
  restaurant_id?: number;
  customer_id?: number;
  order_id?: number;
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function restaurantMeta(id: number) {
  return {
    rating: (4 + (id % 8) / 10).toFixed(1),
    eta: 22 + (id % 4) * 6,
    offer: id % 2 === 0 ? "40% OFF" : "Free delivery",
    cover: foodCovers[id % foodCovers.length],
  };
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey) ?? "");
  const [user, setUser] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadMe(activeToken = token) {
    if (!activeToken) return;
    setLoading(true);
    try {
      setUser(await api.me(activeToken));
    } catch {
      localStorage.removeItem(tokenKey);
      setToken("");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMe();
  }, []);

  function handleLogin(nextToken: string) {
    localStorage.setItem(tokenKey, nextToken);
    setToken(nextToken);
    void loadMe(nextToken);
  }

  function logout() {
    localStorage.removeItem(tokenKey);
    setToken("");
    setUser(null);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <span className="brand-mark">
            <Utensils size={22} />
          </span>
          <div>
            <strong>Punjabi Rasoi</strong>
            <small>North Indian ordering app</small>
          </div>
        </div>
        <div className="topbar-actions">
          {user && <Identity user={user} />}
          {user && (
            <button className="icon-button label-button" onClick={logout} title="Sign out">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          )}
        </div>
      </header>

      {message && <div className="notice">{message}</div>}
      {loading && <div className="notice muted">Loading account...</div>}

      {!user ? <AuthPanel onToken={handleLogin} onMessage={setMessage} /> : <Dashboard user={user} token={token} onMessage={setMessage} />}
    </main>
  );
}

function AuthPanel({ onToken, onMessage }: { onToken: (token: string) => void; onMessage: (message: string) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<Role>("customer");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      if (mode === "register") {
        await api.register({
          name: String(data.get("name")),
          email: String(data.get("email")),
          password: String(data.get("password")),
          role,
        });
        onMessage("Account created. You can sign in now.");
        setMode("login");
        return;
      }
      const result = await api.login(String(data.get("email")), String(data.get("password")));
      onToken(result.access_token);
      onMessage("");
    } catch (error) {
      onMessage(error instanceof Error ? error.message : "Something went wrong");
    }
  }

  return (
    <section className="auth-hero">
      <div className="hero-copy">
          <span className="pill">
            <Sparkles size={16} />
            Built for Punjabi Rasoi
          </span>
        <h1>A Swiggy-style ordering app for your restaurant.</h1>
        <p>
          Built only for your restaurant, with a modern food-ordering interface, North Indian menu filters, confident checkout, and connected
          kitchen operations.
        </p>
        <div className="hero-metrics">
          <span>
            <strong>6 filters</strong>
            meal types
          </span>
          <span>
            <strong>Email</strong>
            order alerts
          </span>
          <span>
            <strong>Live</strong>
            order updates
          </span>
        </div>
        <div className="promise-grid">
          {promiseCards.map((card) => (
            <article className="promise-card" key={card.title}>
              <span>{card.icon}</span>
              <div>
                <strong>{card.title}</strong>
                <p>{card.text}</p>
              </div>
            </article>
          ))}
        </div>
        <section className="restaurant-story">
          <span className="eyebrow">Made for your restaurant</span>
          <h2>Showcase your food. Receive orders. Keep the kitchen moving.</h2>
          {restaurantStory.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <div className="segmented">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>
            Login
          </button>
          <button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>
            Register
          </button>
        </div>
        {mode === "register" && <input name="name" placeholder="Full name" required />}
        <input name="email" type="email" placeholder="Email address" required />
        <input name="password" type="password" placeholder="Password" required minLength={8} />
        {mode === "register" && (
          <select value={role} onChange={(event) => setRole(event.target.value as Role)}>
            <option value="customer">Customer</option>
            <option value="owner">Restaurant owner</option>
          </select>
        )}
        <button className="primary-button" type="submit">
          <UserRound size={18} />
          {mode === "login" ? "Sign in" : "Create account"}
        </button>
        <div className="demo-strip">
          <small>Demo logins, password: password123</small>
          <code>customer@example.com</code>
          <code>owner@example.com</code>
          <code>admin@example.com</code>
        </div>
      </form>
    </section>
  );
}

function Dashboard({ user, token, onMessage }: { user: User; token: string; onMessage: (message: string) => void }) {
  if (user.role === "admin") return <AdminDashboard token={token} user={user} onMessage={onMessage} />;
  if (user.role === "owner") return <OwnerDashboard token={token} user={user} onMessage={onMessage} />;
  return <CustomerDashboard token={token} user={user} onMessage={onMessage} />;
}

function Identity({ user }: { user: User }) {
  const icon = user.role === "admin" ? <ShieldCheck size={16} /> : user.role === "owner" ? <Store size={16} /> : <ShoppingBag size={16} />;
  return (
    <div className="identity">
      {icon}
      <span>{user.name}</span>
      <strong>{user.role}</strong>
    </div>
  );
}

function CustomerDashboard({ token, user, onMessage }: { token: string; user: User; onMessage: (message: string) => void }) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [page, setPage] = useState<"home" | "menu" | "cart" | "orders">("home");
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  async function refresh() {
    const [restaurantData, orderData] = await Promise.all([api.restaurants(), api.orders(token)]);
    setRestaurants(restaurantData);
    setOrders(orderData);
    if (!selected && restaurantData[0]) setSelected(restaurantData[0].id);
  }

  useEffect(() => {
    void refresh().catch((error) => onMessage(error.message));
    const timer = window.setInterval(() => {
      void refresh().catch(() => undefined);
    }, 7000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const socket = new WebSocket(realtimeUrl());
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data) as RealtimeMessage;
      if (message.type === "order_created" || message.type === "order_status_changed") {
        void refresh().catch(() => undefined);
      }
      if (message.type === "menu_changed" && selected) {
        void api.menu(selected).then(setMenu).catch(() => undefined);
      }
    };
    return () => socket.close();
  }, [selected]);

  useEffect(() => {
    if (selected) void api.menu(selected).then(setMenu).catch((error) => onMessage(error.message));
  }, [selected]);

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const data = new FormData(event.currentTarget);
    const items = Object.entries(cart)
      .filter(([, quantity]) => quantity > 0)
      .map(([menu_item_id, quantity]) => ({ menu_item_id: Number(menu_item_id), quantity }));
    if (!items.length) {
      onMessage("Add at least one item.");
      return;
    }
    await api.createOrder(token, {
      restaurant_id: selected,
      customer_name: String(data.get("customer_name")),
      customer_email: String(data.get("customer_email")),
      customer_phone: String(data.get("customer_phone")),
      delivery_address: String(data.get("delivery_address")),
      items,
    });
    setCart({});
    setCheckoutOpen(false);
    setPage("orders");
    onMessage("Order confirmed. The restaurant owner has been notified.");
    await refresh();
  }

  const filteredMenu = menu.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const searchText = `${item.name} ${item.category} ${item.description}`.toLowerCase();
    return item.is_available && matchesCategory && searchText.includes(query.toLowerCase());
  });
  const selectedRestaurant = restaurants.find((restaurant) => restaurant.id === selected);
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const cartItems = menu.filter((item) => (cart[item.id] ?? 0) > 0);
  const total = useMemo(() => menu.reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0), [menu, cart]);

  return (
    <section className="customer-page">
      <nav className="customer-nav">
        {(["home", "menu", "cart", "orders"] as const).map((item) => (
          <button key={item} className={page === item ? "nav-tab active" : "nav-tab"} onClick={() => setPage(item)}>
            {item === "cart" ? `Cart (${cartCount})` : item}
          </button>
        ))}
      </nav>

      <div className="delivery-hero">
        <div>
          <span className="pill">
            <MapPin size={16} />
            Dedicated restaurant ordering
          </span>
          <h1>{selectedRestaurant?.name ?? "Punjabi Rasoi"}</h1>
          <p>
            Authentic North Indian breakfast, main course, meals, snacks, breads, and drinks, organized by meal type so you can order
            exactly what you want.
          </p>
        </div>
        {page === "menu" && (
          <div className="search-box">
            <Search size={20} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search dishes, meals, breakfast" />
          </div>
        )}
      </div>

      {page === "home" && (
        <div className="home-grid">
          {selectedRestaurant && <RestaurantCard restaurant={selectedRestaurant} active onClick={() => setPage("menu")} />}
          <div className="kitchen-note">
            <BadgeIndianRupee size={22} />
            <div>
              <strong>Visit, browse, add to cart, confirm order</strong>
              <small>Customers can see all food items with images and descriptions, then enter name, phone, email, and current address at checkout.</small>
            </div>
          </div>
          <div className="category-showcase">
            {categories.filter((category) => category !== "All").map((category) => (
              <button key={category} className="category-tile" onClick={() => { setActiveCategory(category); setPage("menu"); }}>
                <ChefHat size={18} />
                <span>{category}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {page === "menu" && (
        <>
          <div className="category-strip">
            {categories.map((category) => (
              <button key={category} className={activeCategory === category ? "category-chip active" : "category-chip"} onClick={() => setActiveCategory(category)}>
                <ChefHat size={16} />
                {category}
              </button>
            ))}
          </div>
          <section className="restaurant-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Our menu</span>
                <h2>North Indian food available now</h2>
              </div>
              <small>{filteredMenu.length} dishes</small>
            </div>
            <div className="dish-grid">
              {filteredMenu.map((item) => (
                <FoodCard key={item.id} item={item} quantity={cart[item.id] ?? 0} onChange={(quantity) => setCart({ ...cart, [item.id]: quantity })} />
              ))}
              {!filteredMenu.length && <p className="muted">No dishes match this filter.</p>}
            </div>
          </section>
        </>
      )}

      {page === "cart" && (
        <section className="cart-page">
          <div className="panel">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Review cart</span>
                <h2>{cartCount ? `${cartCount} items ready` : "Your cart is empty"}</h2>
              </div>
              <strong>{formatMoney(total)}</strong>
            </div>
            <div className="menu-list cart-list">
              {cartItems.map((item) => (
                <MenuRow key={item.id} item={item} quantity={cart[item.id] ?? 0} onChange={(quantity) => setCart({ ...cart, [item.id]: quantity })} />
              ))}
              {!cartItems.length && <p className="muted">Add dishes from the menu page to place an order.</p>}
            </div>
            <button className="primary-button full" type="button" disabled={!cartItems.length} onClick={() => setCheckoutOpen(true)}>
              <Bike size={18} />
              Confirm and enter details
            </button>
          </div>
        </section>
      )}

      {page === "orders" && <OrdersPanel title="Recent orders" orders={orders} />}

      {checkoutOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="checkout-modal" onSubmit={placeOrder}>
            <div className="section-heading">
              <div>
                <span className="eyebrow">Confirm order</span>
                <h2>Delivery details</h2>
              </div>
              <button className="icon-button" type="button" onClick={() => setCheckoutOpen(false)} title="Close checkout">
                <X size={16} />
              </button>
            </div>
            <div className="checkout-summary">
              {cartItems.map((item) => (
                <span key={item.id}>
                  {cart[item.id]} x {item.name}
                </span>
              ))}
              <strong>Total: {formatMoney(total)}</strong>
            </div>
            <input name="customer_name" defaultValue={user.name} placeholder="Full name" required />
            <input name="customer_phone" placeholder="Mobile number" required minLength={7} maxLength={20} />
            <input name="customer_email" type="email" defaultValue={user.email} placeholder="Gmail / email address" required />
            <textarea name="delivery_address" placeholder="Current complete address with landmark" required />
            <button className="primary-button full" type="submit">
              <MailCheck size={18} />
              Place confirmed order
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

function FoodCard({ item, quantity, onChange }: { item: MenuItem; quantity: number; onChange: (quantity: number) => void }) {
  return (
    <article className="food-card">
      <img src={item.image_url || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80"} alt={item.name} />
      <div className="food-card-body">
        <span className="dish-category">{item.category}</span>
        <h3>{item.name}</h3>
        <p>{item.description || "Freshly prepared"}</p>
        <div className="food-card-footer">
          <strong>{formatMoney(item.price)}</strong>
          <div className="stepper">
            <button type="button" onClick={() => onChange(Math.max(0, quantity - 1))}>
              -
            </button>
            <strong>{quantity}</strong>
            <button type="button" onClick={() => onChange(quantity + 1)}>
              +
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function RestaurantCard({ restaurant, active, onClick }: { restaurant: Restaurant; active: boolean; onClick: () => void }) {
  const meta = restaurantMeta(restaurant.id);
  return (
    <button className={active ? "restaurant-card active" : "restaurant-card"} onClick={onClick}>
      <div className="food-cover" style={{ background: meta.cover }}>
        <span>{meta.offer}</span>
      </div>
      <div className="restaurant-card-body">
        <h3>{restaurant.name}</h3>
        <p>{restaurant.cuisine}</p>
        <div className="restaurant-meta">
          <span>
            <Star size={14} />
            {meta.rating}
          </span>
          <span>
            <Clock3 size={14} />
            {meta.eta} min
          </span>
        </div>
        <small>{restaurant.address}</small>
      </div>
    </button>
  );
}

function MenuRow({ item, quantity, onChange }: { item: MenuItem; quantity: number; onChange: (quantity: number) => void }) {
  return (
    <div className="menu-row">
      <div className="dish-icon">
        <Flame size={18} />
      </div>
      <div>
        <strong>{item.name}</strong>
        <small>{item.description || "Freshly prepared"}</small>
        <span>{formatMoney(item.price)}</span>
      </div>
      <div className="stepper">
        <button type="button" onClick={() => onChange(Math.max(0, quantity - 1))}>
          -
        </button>
        <strong>{quantity}</strong>
        <button type="button" onClick={() => onChange(quantity + 1)}>
          +
        </button>
      </div>
    </div>
  );
}

function OwnerDashboard({ token, user, onMessage }: { token: string; user: User; onMessage: (message: string) => void }) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ownerMenu, setOwnerMenu] = useState<MenuItem[]>([]);
  const [activeRestaurant, setActiveRestaurant] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  async function refresh() {
    const [restaurantData, orderData] = await Promise.all([api.restaurants(), api.orders(token)]);
    const owned = restaurantData.filter((restaurant) => restaurant.owner_id === user.id);
    setRestaurants(owned);
    setOrders(orderData);
    if (!activeRestaurant && owned[0]) setActiveRestaurant(owned[0].id);
  }

  async function refreshOwnerMenu(restaurantId = activeRestaurant) {
    if (!restaurantId) return;
    setOwnerMenu(await api.menu(restaurantId));
  }

  useEffect(() => {
    void refresh().catch((error) => onMessage(error.message));
    const timer = window.setInterval(() => {
      void refresh().catch(() => undefined);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    void refreshOwnerMenu().catch((error) => onMessage(error.message));
  }, [activeRestaurant]);

  useEffect(() => {
    const socket = new WebSocket(realtimeUrl());
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data) as RealtimeMessage;
      if (message.type === "order_created") {
        onMessage(`New order #${message.order_id} received.`);
        void refresh().catch(() => undefined);
      }
      if (message.type === "order_status_changed" || message.type === "menu_changed") {
        void refresh().catch(() => undefined);
        void refreshOwnerMenu().catch(() => undefined);
      }
    };
    return () => socket.close();
  }, []);

  async function addRestaurant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await api.createRestaurant(token, {
      name: String(data.get("name")),
      cuisine: String(data.get("cuisine")),
      address: String(data.get("address")),
    });
    event.currentTarget.reset();
    await refresh();
  }

  async function addMenuItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeRestaurant) return;
    const data = new FormData(event.currentTarget);
    await api.createMenuItem(token, activeRestaurant, {
      name: String(data.get("name")),
      category: String(data.get("category")),
      description: String(data.get("description")),
      image_url: String(data.get("image_url")),
      price: Number(data.get("price")),
      is_available: true,
    });
    event.currentTarget.reset();
    onMessage("Menu item added.");
    await refreshOwnerMenu();
  }

  async function updateMenuItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeRestaurant || !editingItem) return;
    const data = new FormData(event.currentTarget);
    await api.updateMenuItem(token, activeRestaurant, editingItem.id, {
      name: String(data.get("name")),
      category: String(data.get("category")),
      description: String(data.get("description")),
      image_url: String(data.get("image_url")),
      price: Number(data.get("price")),
      is_available: data.get("is_available") === "on",
    });
    setEditingItem(null);
    onMessage("Menu item updated.");
    await refreshOwnerMenu();
  }

  async function deleteMenuItem(itemId: number) {
    if (!activeRestaurant) return;
    await api.deleteMenuItem(token, activeRestaurant, itemId);
    if (editingItem?.id === itemId) setEditingItem(null);
    onMessage("Menu item deleted.");
    await refreshOwnerMenu();
  }

  async function updateStatus(orderId: number, status: string) {
    await api.updateOrderStatus(token, orderId, status);
    await refresh();
  }

  return (
    <section className="ops-page">
      <DashboardHero title="Punjabi Rasoi owner studio" subtitle="Add North Indian dishes, receive order email notifications, and update live order status." icon={<Store size={28} />} />
      <div className="ops-grid">
        <form className="panel form-panel" onSubmit={addRestaurant}>
          <h2>Add restaurant</h2>
          <input name="name" placeholder="Restaurant name" required />
          <input name="cuisine" placeholder="Cuisine" required />
          <input name="address" placeholder="Address" required />
          <button className="primary-button" type="submit">
            <Plus size={18} />
            Add restaurant
          </button>
        </form>
        <form className="panel form-panel" onSubmit={addMenuItem}>
          <h2>Add menu item</h2>
          <select value={activeRestaurant ?? ""} onChange={(event) => setActiveRestaurant(Number(event.target.value))}>
            {restaurants.map((restaurant) => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </option>
            ))}
          </select>
          <input name="name" placeholder="Dish name" required />
          <select name="category" defaultValue="Main Course">
            {categories.filter((category) => category !== "All").map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <input name="description" placeholder="Description" />
          <input name="image_url" placeholder="Image URL" />
          <input name="price" type="number" min="0.01" step="0.01" placeholder="Price" required />
          <button className="primary-button" type="submit">
            <Plus size={18} />
            Add item
          </button>
        </form>
      </div>
      <div className="restaurant-grid compact">
        {restaurants.map((restaurant) => (
          <RestaurantCard key={restaurant.id} restaurant={restaurant} active={activeRestaurant === restaurant.id} onClick={() => setActiveRestaurant(restaurant.id)} />
        ))}
      </div>
      <div className="owner-menu-layout">
        <div className="panel">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Menu control</span>
              <h2>Manage food items</h2>
            </div>
            <small>{ownerMenu.length} items</small>
          </div>
          <div className="owner-menu-list">
            {ownerMenu.map((item) => (
              <div className="owner-menu-row" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.category} / {formatMoney(item.price)} / {item.is_available ? "Available" : "Hidden"}
                  </small>
                </div>
                <div className="row-actions">
                  <button className="icon-button" type="button" onClick={() => setEditingItem(item)} title="Edit item">
                    <Pencil size={16} />
                  </button>
                  <button className="icon-button danger-button" type="button" onClick={() => void deleteMenuItem(item.id)} title="Delete item">
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
            {!ownerMenu.length && <p className="muted">No menu items yet.</p>}
          </div>
        </div>
        {editingItem && (
          <form className="panel form-panel" onSubmit={updateMenuItem}>
            <div className="section-heading">
              <div>
                <span className="eyebrow">Edit item</span>
                <h2>{editingItem.name}</h2>
              </div>
              <button className="icon-button" type="button" onClick={() => setEditingItem(null)} title="Close edit form">
                <X size={16} />
              </button>
            </div>
            <input name="name" defaultValue={editingItem.name} placeholder="Dish name" required />
            <select name="category" defaultValue={editingItem.category}>
              {categories.filter((category) => category !== "All").map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <input name="description" defaultValue={editingItem.description} placeholder="Description" />
            <input name="image_url" defaultValue={editingItem.image_url} placeholder="Image URL" />
            <input name="price" type="number" min="0.01" step="0.01" defaultValue={editingItem.price} placeholder="Price" required />
            <label className="toggle-row">
              <input name="is_available" type="checkbox" defaultChecked={editingItem.is_available} />
              Available for customers
            </label>
            <button className="primary-button" type="submit">
              <Pencil size={18} />
              Update item
            </button>
          </form>
        )}
      </div>
      <OrdersPanel title="Restaurant orders" orders={orders} onStatus={updateStatus} />
    </section>
  );
}

function AdminDashboard({ token, user, onMessage }: { token: string; user: User; onMessage: (message: string) => void }) {
  const [stats, setStats] = useState<{ users: number; restaurants: number; orders: number } | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  async function refresh() {
    const [statsData, userData] = await Promise.all([api.adminStats(token), api.users(token)]);
    setStats(statsData);
    setUsers(userData);
  }

  useEffect(() => {
    void refresh().catch((error) => onMessage(error.message));
  }, []);

  return (
    <section className="ops-page">
      <DashboardHero title="Admin control room" subtitle="Monitor users, restaurants, and order activity across the platform." icon={<LayoutDashboard size={28} />} />
      <button className="icon-button label-button fit" onClick={() => void refresh()}>
        <RefreshCw size={18} />
        <span>Refresh</span>
      </button>
      <div className="stats">
        <StatCard label="Users" value={stats?.users ?? 0} icon={<UserRound size={22} />} />
        <StatCard label="Restaurants" value={stats?.restaurants ?? 0} icon={<Store size={22} />} />
        <StatCard label="Orders" value={stats?.orders ?? 0} icon={<ShoppingBag size={22} />} />
      </div>
      <div className="panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Accounts</span>
            <h2>Platform users</h2>
          </div>
        </div>
        <div className="table">
          {users.map((account) => (
            <div key={account.id} className="table-row user-row">
              <span>{account.name}</span>
              <span>{account.email}</span>
              <strong>{account.role}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DashboardHero({ title, subtitle, icon }: { title: string; subtitle: string; icon: ReactNode }) {
  return (
    <div className="dashboard-hero">
      <span className="hero-icon">{icon}</span>
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="panel stat">
      <span>{icon}</span>
      <strong>{value}</strong>
      <small>{label}</small>
    </div>
  );
}

function OrdersPanel({
  title,
  orders,
  onStatus,
}: {
  title: string;
  orders: Order[];
  onStatus?: (orderId: number, status: string) => void;
}) {
  return (
    <div className="panel orders-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Live activity</span>
          <h2>{title}</h2>
        </div>
      </div>
      <div className="table">
        {orders.map((order) => (
          <div key={order.id} className="table-row order-row">
            <span>#{order.id}</span>
            <span>{formatMoney(order.total)}</span>
            <span>{order.delivery_address}</span>
            {onStatus ? (
              <select value={order.status} onChange={(event) => onStatus(order.id, event.target.value)}>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="preparing">Preparing</option>
                <option value="out_for_delivery">Out for delivery</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            ) : (
              <strong>{order.status}</strong>
            )}
          </div>
        ))}
        {!orders.length && <p className="muted">No orders yet.</p>}
      </div>
    </div>
  );
}
