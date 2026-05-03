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
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { MenuItem, Order, Restaurant, Role, User, api } from "./api";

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
    if (selected) void api.menu(selected).then(setMenu).catch((error) => onMessage(error.message));
  }, [selected]);

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const delivery_address = String(new FormData(event.currentTarget).get("delivery_address"));
    const items = Object.entries(cart)
      .filter(([, quantity]) => quantity > 0)
      .map(([menu_item_id, quantity]) => ({ menu_item_id: Number(menu_item_id), quantity }));
    if (!items.length) {
      onMessage("Add at least one item.");
      return;
    }
    await api.createOrder(token, { restaurant_id: selected, delivery_address, items });
    setCart({});
    onMessage("Order placed.");
    await refresh();
  }

  const filteredMenu = menu.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const searchText = `${item.name} ${item.category} ${item.description}`.toLowerCase();
    return matchesCategory && searchText.includes(query.toLowerCase());
  });
  const selectedRestaurant = restaurants.find((restaurant) => restaurant.id === selected);
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const total = useMemo(() => menu.reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0), [menu, cart]);

  return (
    <section className="customer-page">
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
        <div className="search-box">
          <Search size={20} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search dishes, meals, breakfast" />
        </div>
      </div>

      <div className="category-strip">
        {categories.map((category) => (
          <button key={category} className={activeCategory === category ? "category-chip active" : "category-chip"} onClick={() => setActiveCategory(category)}>
            <ChefHat size={16} />
            {category}
          </button>
        ))}
      </div>

      <div className="shop-layout">
        <section className="restaurant-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Our menu</span>
              <h2>North Indian food available now</h2>
            </div>
            <small>{filteredMenu.length} dishes</small>
          </div>
          {selectedRestaurant && (
            <div className="single-restaurant-card">
              <RestaurantCard restaurant={selectedRestaurant} active onClick={() => setSelected(selectedRestaurant.id)} />
              <div className="kitchen-note">
                <BadgeIndianRupee size={22} />
                <div>
                  <strong>Live restaurant ordering</strong>
                  <small>After confirmation, the restaurant owner gets an email notification and order status stays refreshed.</small>
                </div>
              </div>
            </div>
          )}
          <div className="dish-grid">
            {filteredMenu.map((item) => (
              <div key={item.id} className="dish-card">
                <span className="dish-category">{item.category}</span>
                <h3>{item.name}</h3>
                <p>{item.description || "Freshly prepared"}</p>
                <div>
                  <strong>{formatMoney(item.price)}</strong>
                  <div className="stepper">
                    <button type="button" onClick={() => setCart({ ...cart, [item.id]: Math.max(0, (cart[item.id] ?? 0) - 1) })}>
                      -
                    </button>
                    <strong>{cart[item.id] ?? 0}</strong>
                    <button type="button" onClick={() => setCart({ ...cart, [item.id]: (cart[item.id] ?? 0) + 1 })}>
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {!filteredMenu.length && <p className="muted">No dishes match this filter.</p>}
          </div>
        </section>

        <aside className="cart-panel">
          <div className="cart-header">
            <div>
              <span className="eyebrow">Your cart</span>
              <h2>{selectedRestaurant?.name ?? "Choose a restaurant"}</h2>
            </div>
            <span className="cart-badge">{cartCount}</span>
          </div>
          <form onSubmit={placeOrder}>
            <div className="menu-list">
              {menu.filter((item) => (cart[item.id] ?? 0) > 0).map((item) => (
                <MenuRow key={item.id} item={item} quantity={cart[item.id] ?? 0} onChange={(quantity) => setCart({ ...cart, [item.id]: quantity })} />
              ))}
              {!cartCount && <p className="muted">Add dishes from the menu to build your order.</p>}
            </div>
            <input name="delivery_address" placeholder="Flat, street, landmark" required />
            <div className="bill-row">
              <span>Total</span>
              <strong>{formatMoney(total)}</strong>
            </div>
            <button className="primary-button full" type="submit">
              <Bike size={18} />
              Place order
            </button>
          </form>
        </aside>
      </div>

      <OrdersPanel title="Recent orders" orders={orders} />
    </section>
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
  const [activeRestaurant, setActiveRestaurant] = useState<number | null>(null);

  async function refresh() {
    const [restaurantData, orderData] = await Promise.all([api.restaurants(), api.orders(token)]);
    const owned = restaurantData.filter((restaurant) => restaurant.owner_id === user.id);
    setRestaurants(owned);
    setOrders(orderData);
    if (!activeRestaurant && owned[0]) setActiveRestaurant(owned[0].id);
  }

  useEffect(() => {
    void refresh().catch((error) => onMessage(error.message));
    const timer = window.setInterval(() => {
      void refresh().catch(() => undefined);
    }, 6000);
    return () => window.clearInterval(timer);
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
      price: Number(data.get("price")),
      is_available: true,
    });
    event.currentTarget.reset();
    onMessage("Menu item added.");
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
