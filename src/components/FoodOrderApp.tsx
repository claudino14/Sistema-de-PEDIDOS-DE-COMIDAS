"use client";

import { ButtonHTMLAttributes, FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { api, ExternalMeal, MenuItem, MenuPayload, Order, User } from "@/lib/client/api";
import { Language, TranslationKey, translate } from "@/lib/client/i18n";

type Theme = "light" | "dark";
type AuthMode = "login" | "register" | "forgot" | "reset";

type CartItem = {
  menuItem: MenuItem;
  quantity: number;
};

type MenuForm = {
  id?: number;
  namePt: string;
  nameEn: string;
  descriptionPt: string;
  descriptionEn: string;
  category: string;
  price: string;
  imageUrl: string;
  available: boolean;
};

const blankMenuForm: MenuForm = {
  namePt: "",
  nameEn: "",
  descriptionPt: "",
  descriptionEn: "",
  category: "",
  price: "",
  imageUrl: "",
  available: true,
};

const orderStatuses = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"] as const;

function money(valueInCents: number, language: Language) {
  return new Intl.NumberFormat(language === "pt" ? "pt-AO" : "en-US", {
    style: "currency",
    currency: "AOA",
    maximumFractionDigits: 2,
  }).format(valueInCents / 100);
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Erro inesperado.";
}

function Button({ children, className = "", variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; variant?: "primary" | "secondary" | "danger" | "ghost" }) {
  const variants = {
    primary: "bg-orange-600 text-white hover:bg-orange-700 shadow-lg shadow-orange-600/20",
    secondary: "bg-[var(--surface-muted)] text-[var(--text)] hover:bg-[var(--border)]",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
    ghost: "bg-transparent text-[var(--muted)] hover:bg-[var(--surface-muted)]",
  };

  return (
    <button
      {...props}
      className={`rounded-2xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xl shadow-black/5 ${className}`}>{children}</section>;
}

function Field({ label, value, onChange, type = "text", placeholder, textarea = false, required = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; placeholder?: string; textarea?: boolean; required?: boolean }) {
  const baseClass = "mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10";

  return (
    <label className="block text-sm font-semibold text-[var(--text)]">
      {label}
      {textarea ? (
        <textarea className={`${baseClass} min-h-24 resize-y`} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} />
      ) : (
        <input className={baseClass} value={value} onChange={(event) => onChange(event.target.value)} type={type} placeholder={placeholder} required={required} />
      )}
    </label>
  );
}

function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warning" | "danger" }) {
  const tones = {
    neutral: "bg-slate-500/10 text-[var(--muted)]",
    success: "bg-emerald-500/10 text-emerald-600",
    warning: "bg-amber-500/10 text-amber-600",
    danger: "bg-rose-500/10 text-rose-600",
  };
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}

function AuthPanel({ language, onAuthenticated, setMessage }: { language: Language; onAuthenticated: (user: User) => void; setMessage: (message: string) => void }) {
  const t = (key: TranslationKey) => translate(language, key);
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("admin@foodflow.local");
  const [password, setPassword] = useState("admin123");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);

    try {
      if (mode === "login") {
        const response = await api.login({ email, password });
        onAuthenticated(response.user);
        setMessage(t("success"));
      }

      if (mode === "register") {
        const response = await api.register({ name, email, password, phone, address });
        onAuthenticated(response.user);
        setMessage(t("success"));
      }

      if (mode === "forgot") {
        const response = await api.forgotPassword(email);
        if (response.resetToken) {
          setResetToken(response.resetToken);
          setMode("reset");
        }
        setMessage(response.message);
      }

      if (mode === "reset") {
        const response = await api.resetPassword(resetToken, password);
        setMode("login");
        setMessage(response.message);
      }
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">{t("authTitle")}</p>
          <h2 className="mt-2 text-2xl font-black text-[var(--text)]">{mode === "register" ? t("createAccount") : mode === "forgot" ? t("forgot") : mode === "reset" ? t("reset") : t("enterAccount")}</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{t("authSubtitle")}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-orange-500/10 p-3 text-sm text-[var(--muted)]">{t("signInHint")}</div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === "register" && <Field label={t("name")} value={name} onChange={setName} required />}
        <Field label={t("email")} type="email" value={email} onChange={setEmail} required />
        {(mode === "login" || mode === "register" || mode === "reset") && <Field label={mode === "reset" ? t("newPassword") : t("password")} type="password" value={password} onChange={setPassword} required />}
        {mode === "register" && <Field label={t("phone")} value={phone} onChange={setPhone} />}
        {mode === "register" && <Field label={t("address")} value={address} onChange={setAddress} textarea />}
        {mode === "reset" && <Field label={t("resetToken")} value={resetToken} onChange={setResetToken} required />}

        <Button disabled={busy} className="w-full" type="submit">
          {busy ? t("loading") : mode === "register" ? t("createAccount") : mode === "forgot" ? t("requestReset") : mode === "reset" ? t("applyReset") : t("login")}
        </Button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" variant="ghost" onClick={() => setMode("login")}>{t("login")}</Button>
        <Button type="button" variant="ghost" onClick={() => setMode("register")}>{t("register")}</Button>
        <Button type="button" variant="ghost" onClick={() => setMode("forgot")}>{t("forgot")}</Button>
      </div>
    </Card>
  );
}

function InspirationCard({ language, meal, onRefresh }: { language: Language; meal: ExternalMeal | null; onRefresh: () => void }) {
  const t = (key: TranslationKey) => translate(language, key);

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">API</p>
          <h2 className="mt-1 text-xl font-black text-[var(--text)]">{t("inspiration")}</h2>
        </div>
        <Button type="button" variant="secondary" onClick={onRefresh}>{t("refreshSuggestion")}</Button>
      </div>
      {meal && (
        <div className="mt-5 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)]">
          {meal.imageUrl && <img src={meal.imageUrl} alt={meal.name} className="h-44 w-full object-cover" />}
          <div className="p-4">
            <h3 className="text-lg font-black text-[var(--text)]">{meal.name}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">{meal.category} · {meal.area}</p>
            <a href={meal.sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-bold text-orange-600">{t("source")}</a>
          </div>
        </div>
      )}
    </Card>
  );
}

function MenuManager({ language, form, setForm, onSave, onCancel, busy }: { language: Language; form: MenuForm; setForm: (form: MenuForm) => void; onSave: () => void; onCancel: () => void; busy: boolean }) {
  const t = (key: TranslationKey) => translate(language, key);

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">CRUD</p>
          <h2 className="text-2xl font-black text-[var(--text)]">{t("adminPanel")}</h2>
        </div>
        {form.id && <Button type="button" variant="ghost" onClick={onCancel}>{t("cancel")}</Button>}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Field label={t("itemNamePt")} value={form.namePt} onChange={(value) => setForm({ ...form, namePt: value })} />
        <Field label={t("itemNameEn")} value={form.nameEn} onChange={(value) => setForm({ ...form, nameEn: value })} />
        <Field label={t("category")} value={form.category} onChange={(value) => setForm({ ...form, category: value })} />
        <Field label={t("price")} value={form.price} onChange={(value) => setForm({ ...form, price: value })} type="number" />
        <Field label={t("descriptionPt")} value={form.descriptionPt} onChange={(value) => setForm({ ...form, descriptionPt: value })} textarea />
        <Field label={t("descriptionEn")} value={form.descriptionEn} onChange={(value) => setForm({ ...form, descriptionEn: value })} textarea />
        <div className="md:col-span-2">
          <Field label={t("imageUrl")} value={form.imageUrl} onChange={(value) => setForm({ ...form, imageUrl: value })} />
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold text-[var(--text)]">
          <input checked={form.available} onChange={(event) => setForm({ ...form, available: event.target.checked })} type="checkbox" className="h-5 w-5 accent-orange-600" />
          {t("available")}
        </label>
      </div>

      <Button type="button" className="mt-5" disabled={busy} onClick={onSave}>{form.id ? t("updateItem") : t("addItem")}</Button>
    </Card>
  );
}

function MenuGrid({
  language,
  items,
  categories,
  selectedCategory,
  searchTerm,
  isAdmin,
  onSelectCategory,
  onSearch,
  onAddToCart,
  onEdit,
  onDelete,
}: {
  language: Language;
  items: MenuItem[];
  categories: string[];
  selectedCategory: string;
  searchTerm: string;
  isAdmin: boolean;
  onSelectCategory: (category: string) => void;
  onSearch: (term: string) => void;
  onAddToCart: (item: MenuItem) => void;
  onEdit: (item: MenuItem) => void;
  onDelete: (id: number) => void;
}) {
  const t = (key: TranslationKey) => translate(language, key);

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">FoodFlow</p>
          <h2 className="text-2xl font-black text-[var(--text)]">{t("menu")}</h2>
        </div>
        <Badge tone="success">{items.filter((item) => item.available).length} {t("available")}</Badge>
      </div>

      <div className="mt-5 space-y-4">
        <input
          value={searchTerm}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={t("searchFood")}
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
        />
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button type="button" variant={selectedCategory === "all" ? "primary" : "secondary"} onClick={() => onSelectCategory("all")}>
            {t("allCategories")}
          </Button>
          {categories.map((category) => (
            <Button key={category} type="button" variant={selectedCategory === category ? "primary" : "secondary"} onClick={() => onSelectCategory(category)} className="whitespace-nowrap">
              {category}
            </Button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-8 text-center text-sm font-semibold text-[var(--muted)]">
          {t("noMenuItems")}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)]">
              {item.imageUrl ? <img src={item.imageUrl} alt={language === "pt" ? item.namePt : item.nameEn} className="h-40 w-full object-cover" /> : <div className="grid h-40 place-items-center bg-orange-500/10 text-5xl">🍽️</div>}
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-[var(--text)]">{language === "pt" ? item.namePt : item.nameEn}</h3>
                    <button type="button" onClick={() => onSelectCategory(item.category)} className="mt-1 text-left text-xs font-bold uppercase tracking-[0.14em] text-orange-600 hover:underline">
                      {item.category}
                    </button>
                  </div>
                  <Badge tone={item.available ? "success" : "danger"}>{item.available ? t("available") : t("unavailable")}</Badge>
                </div>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--muted)]">{language === "pt" ? item.descriptionPt : item.descriptionEn}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-lg text-[var(--text)]">{money(item.priceCents, language)}</strong>
                  <Button type="button" disabled={!item.available} onClick={() => onAddToCart(item)}>{t("addToCart")}</Button>
                </div>
                {isAdmin && (
                  <div className="mt-3 flex gap-2">
                    <Button type="button" variant="secondary" onClick={() => onEdit(item)}>{t("edit")}</Button>
                    <Button type="button" variant="danger" onClick={() => onDelete(item.id)}>{t("delete")}</Button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}

function CartPanel({ language, user, cart, address, phone, notes, setAddress, setPhone, setNotes, onQuantity, onCheckout, busy }: { language: Language; user: User | null; cart: CartItem[]; address: string; phone: string; notes: string; setAddress: (value: string) => void; setPhone: (value: string) => void; setNotes: (value: string) => void; onQuantity: (id: number, quantity: number) => void; onCheckout: () => void; busy: boolean }) {
  const t = (key: TranslationKey) => translate(language, key);
  const total = cart.reduce((sum, item) => sum + item.menuItem.priceCents * item.quantity, 0);

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-[var(--text)]">{t("cart")}</h2>
        <Badge>{cart.length} itens</Badge>
      </div>

      {cart.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--muted)]">{t("emptyCart")}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {cart.map((item) => (
            <div key={item.menuItem.id} className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--surface-muted)] p-3">
              <div>
                <p className="font-bold text-[var(--text)]">{language === "pt" ? item.menuItem.namePt : item.menuItem.nameEn}</p>
                <p className="text-sm text-[var(--muted)]">{money(item.menuItem.priceCents, language)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="secondary" onClick={() => onQuantity(item.menuItem.id, item.quantity - 1)}>-</Button>
                <span className="min-w-6 text-center font-bold">{item.quantity}</span>
                <Button type="button" variant="secondary" onClick={() => onQuantity(item.menuItem.id, item.quantity + 1)}>+</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 rounded-2xl bg-orange-500/10 p-4 text-lg font-black text-[var(--text)]">{t("total")}: {money(total, language)}</div>

      <div className="mt-5 space-y-4">
        <Field label={t("address")} value={address} onChange={setAddress} textarea />
        <Field label={t("phone")} value={phone} onChange={setPhone} />
        <Field label={t("notes")} value={notes} onChange={setNotes} textarea />
        {!user && <p className="rounded-2xl bg-amber-500/10 p-3 text-sm text-amber-600">{t("requiredLogin")}</p>}
        <Button type="button" disabled={!user || cart.length === 0 || busy} className="w-full" onClick={onCheckout}>{busy ? t("loading") : t("checkout")}</Button>
      </div>
    </Card>
  );
}

function OrdersPanel({ language, user, orders, onStatus, onDelete }: { language: Language; user: User | null; orders: Order[]; onStatus: (id: number, status: string) => void; onDelete: (id: number) => void }) {
  const t = (key: TranslationKey) => translate(language, key);
  const isAdmin = user?.role === "admin";
  const statusLabel = (status: string) => orderStatuses.includes(status as (typeof orderStatuses)[number]) ? t(status as TranslationKey) : status;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-[var(--text)]">{t("orders")}</h2>
        {user && <Button type="button" variant="secondary" onClick={() => window.open("/api/reports/orders", "_blank")}>{t("exportCsv")}</Button>}
      </div>

      {!user ? (
        <p className="mt-4 text-sm text-[var(--muted)]">{t("requiredLogin")}</p>
      ) : orders.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--muted)]">{t("noOrders")}</p>
      ) : (
        <div className="mt-5 space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-[var(--text)]">#{order.id} · {order.customerName}</h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">{new Date(order.createdAt).toLocaleString(language === "pt" ? "pt-AO" : "en-US")}</p>
                </div>
                <Badge tone={order.status === "cancelled" ? "danger" : order.status === "delivered" ? "success" : "warning"}>{statusLabel(order.status)}</Badge>
              </div>
              <div className="mt-3 grid gap-2 text-sm text-[var(--muted)] sm:grid-cols-2">
                <p>{t("address")}: {order.address}</p>
                <p>{t("phone")}: {order.phone}</p>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-[var(--text)]">
                {order.items.map((item) => (
                  <li key={item.id}>{item.quantity}x {item.itemName} · {money(item.unitPriceCents * item.quantity, language)}</li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <strong>{t("total")}: {money(order.totalCents, language)}</strong>
                <div className="flex flex-wrap gap-2">
                  {isAdmin ? (
                    <select value={order.status} onChange={(event) => onStatus(order.id, event.target.value)} className="rounded-2xl border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)]">
                      {orderStatuses.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
                    </select>
                  ) : (
                    <Button type="button" variant="secondary" disabled={!["pending", "confirmed"].includes(order.status)} onClick={() => onStatus(order.id, "cancelled")}>{t("cancelOrder")}</Button>
                  )}
                  <Button type="button" variant="danger" onClick={() => onDelete(order.id)}>{t("removeOrder")}</Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function FoodOrderApp() {
  const [language, setLanguage] = useState<Language>("pt");
  const [theme, setTheme] = useState<Theme>("light");
  const [user, setUser] = useState<User | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [meal, setMeal] = useState<ExternalMeal | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [menuForm, setMenuForm] = useState<MenuForm>(blankMenuForm);
  const [orderAddress, setOrderAddress] = useState("");
  const [orderPhone, setOrderPhone] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const t = (key: TranslationKey) => translate(language, key);
  const isAdmin = user?.role === "admin";

  const categories = useMemo(() => Array.from(new Set(menu.map((item) => item.category))).sort((a, b) => a.localeCompare(b)), [menu]);

  const filteredMenu = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return menu.filter((item) => {
      const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
      const searchableText = `${item.namePt} ${item.nameEn} ${item.descriptionPt} ${item.descriptionEn} ${item.category}`.toLowerCase();
      const matchesSearch = !normalizedSearch || searchableText.includes(normalizedSearch);
      return matchesCategory && matchesSearch;
    });
  }, [menu, searchTerm, selectedCategory]);

  const dashboardStats = useMemo(() => {
    const revenue = orders.reduce((sum, order) => sum + order.totalCents, 0);
    return [
      { label: t("menu"), value: String(menu.length) },
      { label: t("orders"), value: String(orders.length) },
      { label: t("total"), value: money(revenue, language) },
    ];
  }, [language, menu.length, orders, t]);

  async function loadMenu() {
    const response = await api.listMenu();
    setMenu(response.items);
  }

  async function loadOrders() {
    if (!user) {
      setOrders([]);
      return;
    }
    const response = await api.listOrders();
    setOrders(response.orders);
  }

  async function loadMeal() {
    const response = await api.getMealSuggestion();
    setMeal(response.meal);
  }

  useEffect(() => {
    const savedTheme = localStorage.getItem("foodflow-theme") as Theme | null;
    const savedLanguage = localStorage.getItem("foodflow-language") as Language | null;
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    if (savedLanguage === "pt" || savedLanguage === "en") setLanguage(savedLanguage);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("foodflow-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("foodflow-language", language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    async function bootstrap() {
      try {
        const [session] = await Promise.all([api.me(), loadMenu(), loadMeal()]);
        if (session.user) {
          setUser(session.user);
          setOrderAddress(session.user.address ?? "");
          setOrderPhone(session.user.phone ?? "");
        }
      } catch (error) {
        setMessage(getErrorMessage(error));
      }
    }

    void bootstrap();
  }, []);

  useEffect(() => {
    void loadOrders().catch((error) => setMessage(getErrorMessage(error)));
    setOrderAddress(user?.address ?? "");
    setOrderPhone(user?.phone ?? "");
  }, [user]);

  async function handleLogout() {
    await api.logout();
    setUser(null);
    setOrders([]);
    setCart([]);
    setMessage(t("success"));
  }

  function addToCart(item: MenuItem) {
    setCart((current) => {
      const existing = current.find((cartItem) => cartItem.menuItem.id === item.id);
      if (existing) {
        return current.map((cartItem) => (cartItem.menuItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem));
      }
      return [...current, { menuItem: item, quantity: 1 }];
    });
  }

  function updateCartQuantity(id: number, quantity: number) {
    setCart((current) => (quantity <= 0 ? current.filter((item) => item.menuItem.id !== id) : current.map((item) => (item.menuItem.id === id ? { ...item, quantity } : item))));
  }

  function editMenuItem(item: MenuItem) {
    setMenuForm({
      id: item.id,
      namePt: item.namePt,
      nameEn: item.nameEn,
      descriptionPt: item.descriptionPt,
      descriptionEn: item.descriptionEn,
      category: item.category,
      price: String(item.priceCents / 100),
      imageUrl: item.imageUrl ?? "",
      available: item.available,
    });
  }

  function menuPayloadFromForm(): MenuPayload {
    return {
      namePt: menuForm.namePt,
      nameEn: menuForm.nameEn,
      descriptionPt: menuForm.descriptionPt,
      descriptionEn: menuForm.descriptionEn,
      category: menuForm.category,
      priceCents: Math.round(Number(menuForm.price) * 100),
      imageUrl: menuForm.imageUrl,
      available: menuForm.available,
    };
  }

  async function saveMenuItem() {
    setBusy(true);
    try {
      if (menuForm.id) {
        await api.updateMenuItem(menuForm.id, menuPayloadFromForm());
      } else {
        await api.createMenuItem(menuPayloadFromForm());
      }
      setMenuForm(blankMenuForm);
      await loadMenu();
      setMessage(t("success"));
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function deleteMenuItem(id: number) {
    setBusy(true);
    try {
      await api.deleteMenuItem(id);
      await loadMenu();
      setMessage(t("success"));
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    if (!user) return;
    setBusy(true);
    try {
      await api.createOrder({
        address: orderAddress,
        phone: orderPhone,
        notes: orderNotes,
        items: cart.map((item) => ({ menuItemId: item.menuItem.id, quantity: item.quantity })),
      });
      setCart([]);
      setOrderNotes("");
      await loadOrders();
      setMessage(t("success"));
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function changeOrderStatus(id: number, status: string) {
    setBusy(true);
    try {
      await api.updateOrderStatus(id, status);
      await loadOrders();
      setMessage(t("success"));
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function removeOrder(id: number) {
    setBusy(true);
    try {
      await api.deleteOrder(id);
      await loadOrders();
      setMessage(t("success"));
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] px-4 py-5 text-[var(--text)] transition-colors sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl shadow-black/5 md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.24em] text-orange-600">{t("stepLabel")}</p>
              <h1 className="mt-3 text-4xl font-black tracking-tight text-[var(--text)] md:text-6xl">{t("appName")}</h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--muted)] md:text-lg">{t("tagline")} · {t("responsiveNote")}</p>
              <p className="mt-4 rounded-2xl bg-orange-500/10 p-3 text-sm font-semibold text-orange-700 dark:text-orange-300">{t("stepText")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="secondary" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>{theme === "light" ? t("dark") : t("light")}</Button>
              <Button type="button" variant="secondary" onClick={() => setLanguage(language === "pt" ? "en" : "pt")}>{t("language")}: {language.toUpperCase()}</Button>
              {user && <Button type="button" variant="danger" onClick={() => void handleLogout()}>{t("logout")}</Button>}
            </div>
          </div>

          {user && (
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-3xl bg-[var(--surface-muted)] p-4">
              <span className="text-sm text-[var(--muted)]">{t("authenticatedAs")}</span>
              <strong>{user.name}</strong>
              <Badge tone={isAdmin ? "warning" : "success"}>{isAdmin ? t("roleAdmin") : t("roleCustomer")}</Badge>
            </div>
          )}

          {message && <div className="mt-5 rounded-2xl border border-orange-500/20 bg-orange-500/10 p-4 text-sm font-semibold text-[var(--text)]">{message}</div>}
        </header>

        <section className="mt-6 grid gap-4 md:grid-cols-3">
          {dashboardStats.map((stat) => (
            <Card key={stat.label}>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--muted)]">{stat.label}</p>
              <p className="mt-2 text-3xl font-black text-[var(--text)]">{stat.value}</p>
            </Card>
          ))}
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
          <aside className="space-y-6">
            {!user && <AuthPanel language={language} onAuthenticated={setUser} setMessage={setMessage} />}
            <Card>
              <h2 className="text-2xl font-black text-[var(--text)]">{t("permissionsTitle")}</h2>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{t("permissionsText")}</p>
            </Card>
            <InspirationCard language={language} meal={meal} onRefresh={() => void loadMeal().catch((error) => setMessage(getErrorMessage(error)))} />
            <CartPanel
              language={language}
              user={user}
              cart={cart}
              address={orderAddress}
              phone={orderPhone}
              notes={orderNotes}
              setAddress={setOrderAddress}
              setPhone={setOrderPhone}
              setNotes={setOrderNotes}
              onQuantity={updateCartQuantity}
              onCheckout={() => void checkout()}
              busy={busy}
            />
          </aside>

          <section className="space-y-6">
            {isAdmin && <MenuManager language={language} form={menuForm} setForm={setMenuForm} onSave={() => void saveMenuItem()} onCancel={() => setMenuForm(blankMenuForm)} busy={busy} />}
            <MenuGrid
              language={language}
              items={filteredMenu}
              categories={categories}
              selectedCategory={selectedCategory}
              searchTerm={searchTerm}
              isAdmin={Boolean(isAdmin)}
              onSelectCategory={setSelectedCategory}
              onSearch={setSearchTerm}
              onAddToCart={addToCart}
              onEdit={editMenuItem}
              onDelete={(id) => void deleteMenuItem(id)}
            />
            <OrdersPanel language={language} user={user} orders={orders} onStatus={(id, status) => void changeOrderStatus(id, status)} onDelete={(id) => void removeOrder(id)} />
          </section>
        </div>
      </div>
    </main>
  );
}
