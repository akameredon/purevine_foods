import { useState, useEffect, useRef, useCallback, createContext, useContext } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { products, categories } from "./data/products";
import type { Product } from "./data/products";

const WA_NUMBER = "2347068155092";
const WA_BASE = `https://wa.me/${WA_NUMBER}`;

// ─── Cart State ────────────────────────────────────────────────────────────────

interface CartItem { product: Product; quantity: number; }

interface CartCtx {
  items: CartItem[];
  isOpen: boolean;
  addItem: (p: Product) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  total: number;
  count: number;
}

const CartContext = createContext<CartCtx | null>(null);

function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart outside provider");
  return ctx;
}

function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addItem = useCallback((product: Product) => {
    setItems((prev) => {
      const ex = prev.find((i) => i.product.id === product.id);
      return ex
        ? prev.map((i) => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
        : [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((id: string) => setItems((p) => p.filter((i) => i.product.id !== id)), []);

  const updateQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) { removeItem(id); return; }
    setItems((p) => p.map((i) => i.product.id === id ? { ...i, quantity: qty } : i));
  }, [removeItem]);

  const clearCart = useCallback(() => setItems([]), []);
  const toggleCart = useCallback(() => setIsOpen((v) => !v), []);
  const total = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, isOpen, addItem, removeItem, updateQty, clearCart, toggleCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildWaMsg(items: CartItem[], total: number) {
  const lines = items.map((i) => `• ${i.product.name} (${i.product.unit}) x${i.quantity} = ₦${(i.product.price * i.quantity).toLocaleString()}`).join("\n");
  return encodeURIComponent(`Hello Purevine Foods! I'd like to order:\n\n${lines}\n\nTotal: ₦${total.toLocaleString()}\n\nPlease confirm availability and delivery. Thank you!`);
}

function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 48 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

// ─── Cart Drawer ──────────────────────────────────────────────────────────────

function CartDrawer() {
  const { items, isOpen, toggleCart, removeItem, updateQty, total, count, clearCart } = useCart();
  const waMsg = buildWaMsg(items, total);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={toggleCart} />
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <div>
                <h2 className="font-serif text-xl text-[#1C1008]">Your Order</h2>
                <p className="text-xs text-gray-400 mt-0.5">{count} item{count !== 1 ? "s" : ""}</p>
              </div>
              <button onClick={toggleCart} className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                <div className="text-6xl mb-4">🛒</div>
                <p className="font-serif text-xl text-[#1C1008] mb-2">Your cart is empty</p>
                <p className="text-gray-400 text-sm">Add products from the store below.</p>
                <button onClick={toggleCart} className="mt-6 bg-[#D4601A] text-white px-6 py-3 rounded-full font-semibold text-sm hover:bg-[#C0520F] transition-colors">
                  Browse Products
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                  <AnimatePresence>
                    {items.map((item) => (
                      <motion.div key={item.product.id} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }} className="flex items-start gap-4 pb-4 border-b border-gray-50">
                        <div className="w-14 h-14 rounded-2xl bg-[#FEF6ED] flex items-center justify-center text-2xl flex-shrink-0">
                          {item.product.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[#1C1008] text-sm truncate">{item.product.name}</p>
                          <p className="text-xs text-gray-400">{item.product.unit}</p>
                          <p className="text-[#D4601A] font-bold text-sm mt-0.5">₦{(item.product.price * item.quantity).toLocaleString()}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button onClick={() => updateQty(item.product.id, item.quantity - 1)}
                            className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#D4601A] hover:text-[#D4601A] text-sm font-bold transition-colors">−</button>
                          <span className="text-sm font-semibold w-5 text-center">{item.quantity}</span>
                          <button onClick={() => updateQty(item.product.id, item.quantity + 1)}
                            className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#D4601A] hover:text-[#D4601A] text-sm font-bold transition-colors">+</button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="px-6 py-5 border-t border-gray-100 space-y-3 bg-gray-50/50">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 text-sm">Subtotal</span>
                    <span className="font-bold text-[#1C1008] text-lg">₦{total.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-gray-400">Delivery fee confirmed at checkout via WhatsApp</p>
                  <a href={`${WA_BASE}?text=${waMsg}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 w-full bg-[#25D366] hover:bg-[#20BA5A] text-white py-4 rounded-2xl font-bold text-base transition-colors">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Send Order via WhatsApp
                  </a>
                  <button onClick={clearCart} className="w-full text-center text-xs text-gray-400 hover:text-red-400 transition-colors py-1">
                    Clear cart
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { count, toggleCart } = useCart();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-30 transition-all duration-500 ${scrolled ? "bg-white/96 backdrop-blur-md shadow-sm" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <a href="#" className={`font-display text-2xl tracking-widest transition-colors ${scrolled ? "text-[#1C1008]" : "text-white"}`}>PUREVINE</a>
        <div className="hidden md:flex items-center gap-7">
          {[["Store", "#store"], ["Story", "#story"], ["Why Us", "#why-us"], ["Contact", "#contact"]].map(([label, href]) => (
            <a key={label} href={href}
              className={`text-sm font-medium tracking-wide transition-colors ${scrolled ? "text-gray-600 hover:text-[#D4601A]" : "text-white/80 hover:text-white"}`}>
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleCart} className="relative p-2.5 rounded-full bg-[#D4601A] text-white hover:bg-[#C0520F] transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M17 13l1.5 6M9 19a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z" />
            </svg>
            {count > 0 && (
              <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-[#1C1008] text-white text-xs font-bold rounded-full flex items-center justify-center">
                {count}
              </motion.span>
            )}
          </button>
          <button onClick={() => setMobileOpen(!mobileOpen)}
            className={`md:hidden p-2 ${scrolled ? "text-[#1C1008]" : "text-white"}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden">
            <div className="px-6 py-4 flex flex-col gap-4">
              {[["Store", "#store"], ["Story", "#story"], ["Why Us", "#why-us"], ["Contact", "#contact"]].map(([label, href]) => (
                <a key={label} href={href} onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium text-gray-700 hover:text-[#D4601A] transition-colors">{label}</a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  const { toggleCart, addItem } = useCart();
  const heroProducts = products.filter((p) => p.popular).slice(0, 4);

  return (
    <section className="relative min-h-screen flex items-center bg-[#1C1008] overflow-hidden">
      <div className="absolute inset-0" style={{
        background: "radial-gradient(ellipse at 70% 50%, rgba(212,96,26,0.35) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(42,74,30,0.3) 0%, transparent 50%)"
      }} />
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: "repeating-linear-gradient(45deg, #FEF6ED 0, #FEF6ED 1px, transparent 0, transparent 50%)",
        backgroundSize: "30px 30px"
      }} />

      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full pt-28 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
              className="inline-flex items-center gap-2 bg-[#D4601A]/20 border border-[#D4601A]/30 rounded-full px-4 py-1.5 mb-8">
              <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
              <span className="text-[#E8A830] text-xs font-semibold tracking-widest uppercase">Now Delivering Nationwide</span>
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-white leading-[0.92] mb-6" style={{ fontSize: "clamp(3rem, 8vw, 7rem)" }}>
              Nigeria's<br />
              <span className="text-[#D4601A] italic">Freshest</span><br />
              Food Store.
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.38 }}
              className="text-white/60 text-lg leading-relaxed mb-10 max-w-md">
              Premium palm oil, garri, spices, grains and more — sourced from Nigerian farms and delivered to your door.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4">
              <a href="#store" className="inline-flex items-center justify-center gap-2 bg-[#D4601A] hover:bg-[#E8922A] text-white px-8 py-4 rounded-full font-bold text-base transition-all duration-300 hover:shadow-[0_0_40px_rgba(212,96,26,0.5)] hover:scale-105">
                Shop Now
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </a>
              <button onClick={toggleCart} className="inline-flex items-center justify-center gap-2 border border-white/25 text-white hover:border-white/60 px-8 py-4 rounded-full font-semibold text-base transition-all duration-300 hover:bg-white/10">
                View Cart
              </button>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }}
              className="flex items-center gap-8 mt-12 pt-8 border-t border-white/10">
              {[["28+", "Products"], ["500+", "Customers"], ["Nationwide", "Delivery"]].map(([val, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl text-[#D4601A]">{val}</p>
                  <p className="text-white/40 text-xs mt-0.5">{label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:grid grid-cols-2 gap-4">
            {heroProducts.map((p, i) => (
              <motion.div key={p.id}
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-3xl p-5 cursor-pointer hover:bg-white/20 transition-all duration-300"
                style={{ animation: `float ${3 + i * 0.4}s ease-in-out infinite`, animationDelay: `${i * 0.4}s` }}
                whileHover={{ scale: 1.04 }}
                onClick={() => addItem(p)}>
                <div className="text-4xl mb-3">{p.emoji}</div>
                <p className="text-white font-semibold text-sm">{p.name}</p>
                <p className="text-white/40 text-xs mt-0.5">{p.unit}</p>
                <p className="text-[#E8A830] font-bold mt-2">₦{p.price.toLocaleString()}</p>
                <p className="text-white/30 text-xs mt-1">Tap to add</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ─── Marquee ──────────────────────────────────────────────────────────────────

function Marquee() {
  const items = ["Natural Palm Oil", "Ijebu Garri", "Suya Spice", "Premium Rice", "Egusi", "Crayfish", "Zobo Leaves", "Raw Honey", "Ogbono", "Pepper Soup Mix", "Tiger Nuts", "Groundnut Oil"];
  return (
    <div className="bg-[#D4601A] py-3.5 overflow-hidden">
      <div className="flex whitespace-nowrap animate-marquee">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="inline-flex items-center gap-4 px-6 font-display text-base tracking-widest text-white">
            {item} <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Trust Bar ────────────────────────────────────────────────────────────────

function TrustBar() {
  const trust = [
    { icon: "🏆", label: "Trusted by 500+ customers" },
    { icon: "🚚", label: "Nationwide via GIG & DHL" },
    { icon: "✅", label: "100% natural, no additives" },
    { icon: "💬", label: "WhatsApp support 7 days a week" },
    { icon: "🔒", label: "Secure payment & money-back guarantee" },
    { icon: "🌾", label: "Direct from Nigerian farms" },
  ];
  return (
    <div className="bg-white border-y border-gray-100 py-4 overflow-x-auto scrollbar-hide">
      <div className="flex items-center gap-8 px-6 min-w-max mx-auto">
        {trust.map((t) => (
          <div key={t.label} className="flex items-center gap-2.5 text-sm text-gray-600 font-medium whitespace-nowrap">
            <span className="text-xl">{t.icon}</span>
            {t.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.3 }}
      className="group bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-[#D4601A]/20 hover:shadow-xl transition-all duration-300 flex flex-col"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="relative h-48 bg-gradient-to-br from-[#FEF6ED] to-[#F0DCC0] overflow-hidden cursor-pointer">
        <motion.div className="absolute inset-0 flex items-center justify-center text-7xl"
          animate={{ opacity: hovered ? 0 : 1, scale: hovered ? 0.8 : 1 }} transition={{ duration: 0.3 }}>
          {product.emoji}
        </motion.div>
        <motion.div className="absolute inset-0 flex items-center justify-center p-5"
          animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 1.05 }} transition={{ duration: 0.3 }}>
          <p className="text-center text-xs text-[#1C1008]/70 font-medium leading-relaxed italic">{product.hoverImage}</p>
        </motion.div>
        {product.tag && (
          <span className="absolute top-3 left-3 bg-[#D4601A] text-white text-xs font-bold px-3 py-1 rounded-full z-10">
            {product.tag}
          </span>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <p className="text-xs font-bold text-[#D4601A] tracking-widest uppercase mb-1">{product.category}</p>
        <h3 className="font-serif text-[#1C1008] text-lg leading-tight mb-0.5">{product.name}</h3>
        <p className="text-xs text-gray-400 mb-2">{product.unit}</p>
        <p className="text-gray-500 text-xs leading-relaxed mb-4 flex-1">{product.description}</p>
        <div className="flex items-center justify-between mt-auto">
          <p className="font-bold text-[#1C1008] text-lg">₦{product.price.toLocaleString()}</p>
          <motion.button onClick={handleAdd} whileTap={{ scale: 0.9 }}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${added ? "bg-[#25D366] text-white" : "bg-[#D4601A] hover:bg-[#C0520F] text-white"}`}>
            {added ? (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>Added</>
            ) : (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Add</>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Store ────────────────────────────────────────────────────────────────────

function Store() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = products.filter((p) => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <section id="store" className="py-24 bg-[#FAF6F1]">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUp className="text-center mb-12">
          <p className="text-[#D4601A] text-sm font-bold tracking-[0.4em] uppercase mb-3">The Store</p>
          <h2 className="font-serif text-[#1C1008] mb-4" style={{ fontSize: "clamp(2rem, 5vw, 4rem)" }}>
            Shop Fresh. Shop Premium.
          </h2>
          <p className="text-gray-500 max-w-md mx-auto text-sm">Add items to cart and order instantly via WhatsApp. We handle everything else.</p>
        </FadeUp>

        <FadeUp delay={0.1} className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:max-w-xs">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..."
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:border-[#D4601A] transition-colors" />
            </div>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide w-full sm:w-auto pb-1">
              {categories.map((cat) => (
                <button key={cat} onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200 ${activeCategory === cat ? "bg-[#D4601A] text-white shadow-md" : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </FadeUp>

        <AnimatePresence mode="wait">
          <motion.div key={activeCategory + search} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.4), duration: 0.4 }}>
                <ProductCard product={p} />
              </motion.div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-20">
                <p className="text-5xl mb-4">🔍</p>
                <p className="font-serif text-xl text-gray-500 mb-2">No products found</p>
                <button onClick={() => { setSearch(""); setActiveCategory("All"); }}
                  className="mt-2 text-[#D4601A] text-sm font-semibold hover:underline">Clear filters</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── Story ────────────────────────────────────────────────────────────────────

function Story() {
  return (
    <section id="story" className="bg-[#1C1008] py-28 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10" style={{ background: "radial-gradient(circle at 30% 60%, #D4601A, transparent 50%), radial-gradient(circle at 75% 30%, #2A4A1E, transparent 50%)" }} />
      <div className="max-w-7xl mx-auto px-6 relative grid lg:grid-cols-2 gap-16 items-center">
        <FadeUp>
          <p className="text-[#E8A830] text-sm font-bold tracking-[0.4em] uppercase mb-4">Our Story</p>
          <h2 className="font-serif text-white mb-6" style={{ fontSize: "clamp(2rem, 5vw, 4rem)", lineHeight: 1.05 }}>
            We remove the<br /><span className="text-[#D4601A] italic">friction</span> between<br />farm and family.
          </h2>
          <p className="text-white/60 leading-relaxed mb-5 text-lg">
            Purevine Foods was born from one truth: Nigerians deserve better access to quality food — without stress, without middlemen, without compromise.
          </p>
          <p className="text-white/45 leading-relaxed mb-10 text-sm">
            We source directly from farmers, package with premium branding, and deliver nationwide. You stay home in comfort. We do the running around. That is the Purevine promise.
          </p>
          <a href={`${WA_BASE}?text=${encodeURIComponent("Hello Purevine Foods! I'd like to know more.")}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-[#D4601A] hover:bg-[#E8922A] text-white px-8 py-4 rounded-full font-bold transition-all hover:shadow-[0_0_40px_rgba(212,96,26,0.5)] hover:scale-105">
            Talk to Us on WhatsApp
          </a>
        </FadeUp>
        <FadeUp delay={0.2} className="grid grid-cols-2 gap-4">
          {[["28+", "Products Available", "#D4601A"], ["500+", "Customers Served", "#E8A830"], ["12+", "Farm Partners", "#3D6B2C"], ["7 Days", "WhatsApp Support", "#D4601A"]].map(([v, l, c]) => (
            <div key={l} className="rounded-2xl p-6 border border-white/10" style={{ backgroundColor: `${c}20` }}>
              <p className="font-display text-5xl mb-2" style={{ color: c }}>{v}</p>
              <p className="text-white/50 text-sm">{l}</p>
            </div>
          ))}
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Why Us ───────────────────────────────────────────────────────────────────

function WhyUs() {
  const reasons = [
    { title: "Farm Direct", desc: "No middlemen. Straight from Nigerian farms — fresher products, better prices, traceable sourcing.", icon: "🌾" },
    { title: "Premium Packaging", desc: "Every product is packaged to look and feel world-class. Your shelf, your image.", icon: "🏷️" },
    { title: "Nationwide Delivery", desc: "We ship across Nigeria using GIG Logistics, DHL, and trusted courier partners.", icon: "🚚" },
    { title: "WhatsApp Ordering", desc: "No complicated checkout. Add to cart, message us on WhatsApp, we confirm in under an hour.", icon: "💬" },
    { title: "Zero Additives", desc: "No preservatives. No artificial colour. No flavour enhancers. Just honest, real food.", icon: "✅" },
    { title: "Bulk for Business", desc: "We supply restaurants, caterers, supermarkets, and retailers at wholesale prices.", icon: "🏪" },
  ];
  return (
    <section id="why-us" className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUp className="text-center mb-14">
          <p className="text-[#D4601A] text-sm font-bold tracking-[0.4em] uppercase mb-3">Why Choose Us</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2rem, 5vw, 4rem)" }}>The Purevine Advantage</h2>
        </FadeUp>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reasons.map((r, i) => (
            <FadeUp key={r.title} delay={i * 0.07}>
              <motion.div whileHover={{ y: -5 }}
                className="group border border-gray-100 hover:border-[#D4601A]/30 rounded-3xl p-8 transition-all duration-300 hover:shadow-lg bg-[#FAF6F1]">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{r.icon}</div>
                <h3 className="font-serif text-lg text-[#1C1008] mb-2">{r.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{r.desc}</p>
              </motion.div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

function Testimonials() {
  const reviews = [
    { name: "Adaeze O.", role: "Restaurant Owner, Lagos", text: "The palm oil is something else entirely. My customers ask what I use — I tell them Purevine. Delivery was fast, packaging looked premium. I won't go back.", stars: 5 },
    { name: "Emeka B.", role: "Caterer, Abuja", text: "I order garri, egusi, and suya spice monthly. The suya spice alone has transformed my BBQ business. Clients keep calling back asking for more.", stars: 5 },
    { name: "Fatima A.", role: "Provision Store Owner, Kano", text: "Purevine products move fast off my shelves. The packaging draws customers in and quality keeps them loyal. My margins are great.", stars: 5 },
    { name: "Chioma E.", role: "Home Cook, Port Harcourt", text: "I used to struggle to find clean palm oil. Now I just WhatsApp Purevine and it's at my door. This is the future of food shopping in Nigeria.", stars: 5 },
  ];
  return (
    <section className="bg-[#FAF6F1] py-24">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUp className="text-center mb-14">
          <p className="text-[#D4601A] text-sm font-bold tracking-[0.4em] uppercase mb-3">Reviews</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>What Customers Say</h2>
        </FadeUp>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {reviews.map((r, i) => (
            <FadeUp key={r.name} delay={i * 0.08}>
              <div className="bg-white rounded-3xl p-6 h-full flex flex-col border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex gap-1 mb-4">
                  {Array(r.stars).fill(0).map((_, j) => (
                    <svg key={j} className="w-4 h-4 text-[#E8A830]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed italic flex-1">"{r.text}"</p>
                <div className="mt-5 pt-4 border-t border-gray-50">
                  <p className="font-semibold text-[#1C1008] text-sm">{r.name}</p>
                  <p className="text-gray-400 text-xs">{r.role}</p>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Contact CTA ──────────────────────────────────────────────────────────────

function Contact() {
  return (
    <section id="contact" className="bg-[#D4601A] py-28 relative overflow-hidden">
      <div className="absolute inset-0 opacity-15" style={{ background: "radial-gradient(ellipse at 20% 50%, #E8A830, transparent 50%), radial-gradient(ellipse at 80% 50%, #A8420E, transparent 50%)" }} />
      <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(254,246,237,1) 40px, rgba(254,246,237,1) 41px)" }} />
      <div className="max-w-3xl mx-auto px-6 text-center relative">
        <FadeUp>
          <p className="text-white/60 text-sm font-bold tracking-[0.4em] uppercase mb-5">Place Your Order</p>
          <h2 className="font-serif text-white mb-5" style={{ fontSize: "clamp(2.2rem, 6vw, 5rem)", lineHeight: 1.05 }}>
            Ready to order?<br /><span className="italic">We're one message away.</span>
          </h2>
          <p className="text-white/75 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            Add items to your cart and order via WhatsApp. We confirm within an hour and arrange delivery anywhere in Nigeria.
          </p>
          <motion.a href={`${WA_BASE}?text=${encodeURIComponent("Hello Purevine Foods! I'd like to place an order.")}`} target="_blank" rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
            className="inline-flex items-center justify-center gap-3 bg-[#1C1008] text-white px-10 py-5 rounded-full font-bold text-lg hover:shadow-[0_20px_60px_rgba(28,16,8,0.4)] transition-all">
            <svg viewBox="0 0 24 24" fill="#25D366" className="w-6 h-6">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Chat on WhatsApp
          </motion.a>
          <p className="text-white/40 text-sm mt-6">Responds within 1 hour · Nationwide delivery in 1–3 days</p>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="bg-[#0E0804] py-14">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-10 pb-10 border-b border-white/10">
          <div>
            <p className="font-display text-3xl tracking-widest text-white mb-3">PUREVINE</p>
            <p className="text-white/35 text-sm leading-relaxed max-w-xs">Nigeria's premium farm-to-door food marketplace. Pure food. No shortcuts.</p>
          </div>
          <div>
            <p className="text-white font-semibold text-sm uppercase tracking-widest mb-4">Categories</p>
            <ul className="space-y-2">
              {categories.filter((c) => c !== "All").map((cat) => (
                <li key={cat}><a href="#store" className="text-white/35 text-sm hover:text-[#D4601A] transition-colors">{cat}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-white font-semibold text-sm uppercase tracking-widest mb-4">Contact</p>
            <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#25D366] text-sm font-semibold hover:text-white transition-colors mb-2">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              +234 706 815 5092
            </a>
            <p className="text-white/25 text-xs">Available 7 days a week</p>
          </div>
        </div>
        <div className="pt-8 flex flex-col sm:flex-row justify-between gap-3">
          <p className="text-white/20 text-xs">2024 Purevine Foods. All rights reserved.</p>
          <p className="text-white/20 text-xs">Farm to Door. Pure. Natural. Premium.</p>
        </div>
      </div>
    </footer>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <CartProvider>
      <div className="overflow-x-hidden">
        <Nav />
        <CartDrawer />
        <Hero />
        <Marquee />
        <TrustBar />
        <Store />
        <Story />
        <WhyUs />
        <Testimonials />
        <Contact />
        <Footer />
      </div>
    </CartProvider>
  );
}
