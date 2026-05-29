import { useState, useEffect, useRef, useCallback, createContext, useContext } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { products, categories } from "./data/products";
import type { Product } from "./data/products";

const WA_NUMBER = "2347068155092";
const WA_BASE = `https://wa.me/${WA_NUMBER}`;

// ─── Cart ─────────────────────────────────────────────────────────────────────

interface CartItem { product: Product; quantity: number; }
interface CartCtx {
  items: CartItem[]; isOpen: boolean;
  addItem: (p: Product) => void; removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void; clearCart: () => void;
  toggleCart: () => void; total: number; count: number;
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
    setItems(prev => {
      const ex = prev.find(i => i.product.id === product.id);
      return ex ? prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) : [...prev, { product, quantity: 1 }];
    });
  }, []);
  const removeItem = useCallback((id: string) => setItems(p => p.filter(i => i.product.id !== id)), []);
  const updateQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) { removeItem(id); return; }
    setItems(p => p.map(i => i.product.id === id ? { ...i, quantity: qty } : i));
  }, [removeItem]);
  const clearCart = useCallback(() => setItems([]), []);
  const toggleCart = useCallback(() => setIsOpen(v => !v), []);
  const total = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);
  return <CartContext.Provider value={{ items, isOpen, addItem, removeItem, updateQty, clearCart, toggleCart, total, count }}>{children}</CartContext.Provider>;
}

function buildWaMsg(items: CartItem[], total: number) {
  const lines = items.map(i => `• ${i.product.name} (${i.product.unit}) x${i.quantity} = ₦${(i.product.price * i.quantity).toLocaleString()}`).join("\n");
  return encodeURIComponent(`Hello Purevine Foods! I'd like to order:\n\n${lines}\n\nTotal: ₦${total.toLocaleString()}\n\nPlease confirm availability and delivery. Thank you!`);
}

// ─── Shared ───────────────────────────────────────────────────────────────────

function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 52 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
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
            className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={toggleCart} />
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-[#0E0804] z-50 flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div>
                <h2 className="font-serif text-xl text-white">Your Order</h2>
                <p className="text-xs text-white/40 mt-0.5 font-body">{count} item{count !== 1 ? "s" : ""}</p>
              </div>
              <button onClick={toggleCart} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                <div className="text-6xl mb-4">🛒</div>
                <p className="font-serif text-xl text-white mb-2">Cart is empty</p>
                <p className="text-white/40 text-sm font-body">Add products to get started.</p>
                <button onClick={toggleCart} className="mt-6 bg-[#D4601A] text-white px-6 py-3 rounded-full font-semibold text-sm hover:bg-[#C0520F] transition-colors font-body">
                  Browse Products
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                  <AnimatePresence>
                    {items.map(item => (
                      <motion.div key={item.product.id} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                        className="flex items-start gap-4 pb-4 border-b border-white/8">
                        <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-2xl flex-shrink-0">{item.product.emoji}</div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-white text-sm truncate font-body">{item.product.name}</p>
                          <p className="text-xs text-white/40 font-body">{item.product.unit}</p>
                          <p className="text-[#E8A830] font-bold text-sm mt-0.5 font-body">₦{(item.product.price * item.quantity).toLocaleString()}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button onClick={() => updateQty(item.product.id, item.quantity - 1)} className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center hover:border-[#D4601A] hover:text-[#D4601A] text-white text-sm font-bold transition-colors">−</button>
                          <span className="text-sm font-semibold w-5 text-center text-white font-body">{item.quantity}</span>
                          <button onClick={() => updateQty(item.product.id, item.quantity + 1)} className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center hover:border-[#D4601A] hover:text-[#D4601A] text-white text-sm font-bold transition-colors">+</button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="px-6 py-5 border-t border-white/10 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-white/50 text-sm font-body">Subtotal</span>
                    <span className="font-bold text-white text-xl font-serif">₦{total.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-white/30 font-body">Delivery confirmed via WhatsApp</p>
                  <a href={`${WA_BASE}?text=${waMsg}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 w-full bg-[#25D366] hover:bg-[#20BA5A] text-white py-4 rounded-2xl font-bold text-base transition-colors font-body">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    Order via WhatsApp
                  </a>
                  <button onClick={clearCart} className="w-full text-center text-xs text-white/25 hover:text-red-400 transition-colors py-1 font-body">Clear cart</button>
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
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav className={`fixed top-0 left-0 right-0 z-30 transition-all duration-700 ${scrolled ? "bg-[#0E0804]/96 backdrop-blur-xl shadow-[0_1px_0_rgba(255,255,255,0.06)]" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between">
        <a href="#" className="font-display text-2xl tracking-[0.12em] text-white">PUREVINE</a>
        <div className="hidden md:flex items-center gap-8">
          {[["Store", "#store"], ["Story", "#story"], ["Why Us", "#why-us"], ["Contact", "#contact"]].map(([label, href]) => (
            <a key={label} href={href} className="text-sm font-body font-medium text-white/60 hover:text-white transition-colors tracking-wide">{label}</a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <motion.button onClick={toggleCart} whileTap={{ scale: 0.92 }}
            className="relative p-2.5 rounded-full bg-[#D4601A] text-white hover:bg-[#C0520F] transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M17 13l1.5 6M9 19a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z" />
            </svg>
            <AnimatePresence>
              {count > 0 && (
                <motion.span key={count} initial={{ scale: 0, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-[#E8A830] text-[#1C1008] text-xs font-bold rounded-full flex items-center justify-center font-body">
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-[#0E0804] border-t border-white/10 overflow-hidden">
            <div className="px-6 py-5 flex flex-col gap-5">
              {[["Store", "#store"], ["Story", "#story"], ["Why Us", "#why-us"], ["Contact", "#contact"]].map(([label, href]) => (
                <a key={label} href={href} onClick={() => setMobileOpen(false)} className="text-sm font-body font-medium text-white/70 hover:text-[#D4601A] transition-colors">{label}</a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

// ─── Hero Slides ──────────────────────────────────────────────────────────────

const SLIDES = [
  {
    eyebrow: "Farm to Your Door",
    headline: ["Nigeria's", "Purest", "Food."],
    accent: 1,
    sub: "Premium palm oil, garri, spices and grains — sourced directly from farms, delivered nationwide and to the diaspora.",
    cta: "Shop the Store",
    ctaHref: "#store",
    bg: "radial-gradient(ellipse at 65% 45%, rgba(212,96,26,0.45) 0%, transparent 55%), radial-gradient(ellipse at 15% 80%, rgba(42,74,30,0.35) 0%, transparent 50%), radial-gradient(ellipse at 90% 10%, rgba(232,168,48,0.15) 0%, transparent 40%)",
    stat: { value: "28+", label: "Products" },
    floatEmoji: ["🛢️", "🌾", "🌶️", "🍯"],
    tag: "🇳🇬 Made in Nigeria",
  },
  {
    eyebrow: "For the Diaspora",
    headline: ["The Taste", "of Home,", "Delivered."],
    accent: 0,
    sub: "UK, US, Canada — send authentic Nigerian ingredients to your family back home, or order for yourself. We ship internationally.",
    cta: "Order Now",
    ctaHref: `${WA_BASE}?text=${encodeURIComponent("Hello Purevine! I'm in the diaspora and want to order.")}`,
    bg: "radial-gradient(ellipse at 30% 40%, rgba(42,74,30,0.5) 0%, transparent 55%), radial-gradient(ellipse at 80% 70%, rgba(212,96,26,0.3) 0%, transparent 50%), radial-gradient(ellipse at 60% 10%, rgba(232,168,48,0.2) 0%, transparent 40%)",
    stat: { value: "3 Continents", label: "We Deliver To" },
    floatEmoji: ["✈️", "📦", "🌍", "🥣"],
    tag: "🌍 International Shipping",
  },
  {
    eyebrow: "Agents & Resellers",
    headline: ["Build Your", "Food", "Business."],
    accent: 2,
    sub: "Join 500+ Purevine agents earning income by reselling our products. Bulk pricing, unique referral codes, zero middlemen.",
    cta: "Become an Agent",
    ctaHref: `${WA_BASE}?text=${encodeURIComponent("Hello Purevine! I want to become an agent/reseller.")}`,
    bg: "radial-gradient(ellipse at 70% 60%, rgba(232,168,48,0.4) 0%, transparent 55%), radial-gradient(ellipse at 20% 30%, rgba(212,96,26,0.3) 0%, transparent 50%), radial-gradient(ellipse at 50% 90%, rgba(42,74,30,0.25) 0%, transparent 40%)",
    stat: { value: "₦10k", label: "Start Capital" },
    floatEmoji: ["💰", "🏪", "📊", "🤝"],
    tag: "💼 Agents Welcome",
  },
];

function HeroSlide({ slide, isActive }: { slide: typeof SLIDES[0]; isActive: boolean }) {
  const { addItem, toggleCart } = useCart();
  const heroProducts = products.filter(p => p.popular).slice(0, 4);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isActive ? 1 : 0 }}
      transition={{ duration: 1.4, ease: "easeInOut" }}
      className="absolute inset-0 flex items-center"
      style={{ pointerEvents: isActive ? "auto" : "none" }}>
      <div className="absolute inset-0" style={{ background: slide.bg }} />
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: "repeating-linear-gradient(45deg, #FEF6ED 0, #FEF6ED 1px, transparent 0, transparent 50%)", backgroundSize: "28px 28px" }} />
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 w-full pt-28 pb-16">
        <div className="grid lg:grid-cols-[1fr_420px] gap-12 items-center">
          <div>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={isActive ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="inline-flex items-center gap-2.5 bg-white/10 border border-white/15 rounded-full px-4 py-1.5 mb-7 backdrop-blur-sm">
              <span className="text-sm">{slide.tag.split(" ")[0]}</span>
              <span className="text-white/70 text-xs font-body font-medium tracking-widest uppercase">{slide.tag.split(" ").slice(1).join(" ")}</span>
            </motion.div>
            <div className="overflow-hidden mb-2">
              <motion.p initial={{ y: 30, opacity: 0 }} animate={isActive ? { y: 0, opacity: 1 } : {}}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-[#E8A830] font-display text-sm tracking-[0.4em] uppercase mb-4">{slide.eyebrow}</motion.p>
            </div>
            <div className="mb-7">
              {slide.headline.map((line, i) => (
                <div key={i} className="overflow-hidden">
                  <motion.h1
                    initial={{ y: 80, opacity: 0 }}
                    animate={isActive ? { y: 0, opacity: 1 } : {}}
                    transition={{ duration: 0.9, delay: 0.25 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className={`font-serif leading-[0.9] block ${i === slide.accent ? "shimmer-text" : "text-white"}`}
                    style={{ fontSize: "clamp(3.2rem, 8.5vw, 7.5rem)" }}>
                    {line}
                  </motion.h1>
                </div>
              ))}
            </div>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={isActive ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="text-white/55 text-base sm:text-lg leading-relaxed mb-9 max-w-lg font-body">
              {slide.sub}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={isActive ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.65 }}
              className="flex flex-col sm:flex-row gap-4">
              <a href={slide.ctaHref} target={slide.ctaHref.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#D4601A] hover:bg-[#E07020] text-white px-8 py-4 rounded-full font-body font-bold text-base transition-all duration-300 hover:shadow-[0_0_50px_rgba(212,96,26,0.55)] hover:scale-[1.03]">
                {slide.cta}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </a>
              <button onClick={toggleCart}
                className="inline-flex items-center justify-center gap-2 border border-white/20 hover:border-white/50 text-white/80 hover:text-white px-8 py-4 rounded-full font-body font-semibold text-base transition-all duration-300 hover:bg-white/8 backdrop-blur-sm">
                View Cart
              </button>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={isActive ? { opacity: 1 } : {}}
              transition={{ delay: 0.9 }}
              className="flex items-center gap-10 mt-12 pt-8 border-t border-white/10">
              <div>
                <p className="font-display text-2xl text-[#D4601A] tracking-wide">{slide.stat.value}</p>
                <p className="text-white/35 text-xs mt-0.5 font-body">{slide.stat.label}</p>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div>
                <p className="font-display text-2xl text-[#D4601A] tracking-wide">500+</p>
                <p className="text-white/35 text-xs mt-0.5 font-body">Happy Customers</p>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div>
                <p className="font-display text-2xl text-[#D4601A] tracking-wide">7 Days</p>
                <p className="text-white/35 text-xs mt-0.5 font-body">Support</p>
              </div>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, x: 40 }} animate={isActive ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:grid grid-cols-2 gap-3.5">
            {heroProducts.map((p, i) => (
              <motion.div key={p.id}
                className="bg-white/[0.07] backdrop-blur-md border border-white/[0.12] rounded-3xl p-5 cursor-pointer group relative overflow-hidden"
                style={{ animationDelay: `${i * 0.5}s` }}
                whileHover={{ scale: 1.04, backgroundColor: "rgba(255,255,255,0.12)" }}
                whileTap={{ scale: 0.97 }}
                animate={{ y: [0, -8, 0] }}
                transition={{ y: { duration: 3.5 + i * 0.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 } }}
                onClick={() => addItem(p)}>
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="text-4xl mb-3">{p.emoji}</div>
                <p className="text-white font-body font-semibold text-sm leading-tight">{p.name}</p>
                <p className="text-white/35 text-xs mt-0.5 font-body">{p.unit}</p>
                <p className="text-[#E8A830] font-serif font-bold mt-2.5 text-base">₦{p.price.toLocaleString()}</p>
                <p className="text-white/25 text-[10px] mt-1 font-body">Tap to add →</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function Hero() {
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const DURATION = 5500;

  const next = useCallback((n?: number) => {
    setCurrent(n !== undefined ? n : c => (c + 1) % SLIDES.length);
    setProgress(0);
  }, []);

  useEffect(() => {
    setProgress(0);
    const start = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / DURATION) * 100, 100);
      setProgress(pct);
      if (elapsed >= DURATION) {
        clearInterval(tick);
        next();
      }
    }, 30);
    intervalRef.current = tick;
    return () => clearInterval(tick);
  }, [current, next]);

  return (
    <section className="relative min-h-screen bg-[#0E0804] overflow-hidden noise-overlay">
      <div className="absolute inset-0 bg-[#0E0804]" />
      {SLIDES.map((slide, i) => (
        <HeroSlide key={i} slide={slide} isActive={i === current} />
      ))}

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex items-center gap-6">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => next(i)} className="relative group flex items-center gap-2">
            <div className={`relative overflow-hidden rounded-full transition-all duration-500 ${i === current ? "w-16 h-1.5 bg-white/20" : "w-6 h-1.5 bg-white/15 hover:bg-white/30"}`}>
              {i === current && (
                <div className="absolute inset-y-0 left-0 bg-[#D4601A] rounded-full"
                  style={{ width: `${progress}%`, transition: "width 30ms linear" }} />
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="absolute right-8 top-1/2 -translate-y-1/2 z-20 hidden lg:flex flex-col gap-4">
        {["N", "D", "A"].map((label, i) => (
          <button key={i} onClick={() => next(i)}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-display tracking-wider transition-all duration-300 ${i === current ? "bg-[#D4601A] text-white scale-110" : "bg-white/10 text-white/40 hover:bg-white/20 hover:text-white/70"}`}>
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}

// ─── Marquee ──────────────────────────────────────────────────────────────────

function Marquee() {
  const items = ["Natural Palm Oil", "Ijebu Garri", "Suya Spice", "Premium Rice", "Egusi", "Crayfish", "Zobo Leaves", "Raw Honey", "Ogbono", "Pepper Soup Mix", "Tiger Nuts", "Groundnut Oil", "Ofada Rice", "Ogiri", "Fufu Flour"];
  return (
    <div className="bg-[#D4601A] py-3.5 overflow-hidden relative">
      <div className="flex whitespace-nowrap animate-marquee">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="inline-flex items-center gap-4 px-5 font-display text-sm tracking-[0.2em] text-white uppercase">
            {item}<span className="w-1 h-1 rounded-full bg-white/40" />
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Brand Logos ──────────────────────────────────────────────────────────────

const BRANDS = [
  { name: "GIG Logistics", emoji: "🚚", desc: "Delivery Partner" },
  { name: "Paystack", emoji: "💳", desc: "Payments" },
  { name: "DHL Nigeria", emoji: "📦", desc: "International Shipping" },
  { name: "NAFDAC", emoji: "✅", desc: "Certified" },
  { name: "Jumia Foods", emoji: "🛒", desc: "Listed On" },
  { name: "SON", emoji: "🏛️", desc: "Standardized" },
  { name: "Cowrywise", emoji: "💰", desc: "Business Finance" },
  { name: "Moniepoint", emoji: "📲", desc: "POS Partner" },
  { name: "FedEx", emoji: "✈️", desc: "Diaspora Delivery" },
  { name: "Sterling Bank", emoji: "🏦", desc: "Banking Partner" },
];

function BrandLogos() {
  return (
    <section className="bg-[#FAF6F1] py-14 overflow-hidden border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 mb-8 text-center">
        <p className="font-body text-xs font-semibold text-gray-400 tracking-[0.4em] uppercase">Trusted Partners & Certifications</p>
      </div>
      <div className="relative">
        <div className="flex whitespace-nowrap animate-marquee-slow">
          {[...BRANDS, ...BRANDS].map((brand, i) => (
            <div key={i}
              className="inline-flex flex-col items-center gap-2 mx-8 group cursor-default">
              <div className="w-16 h-16 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-2xl group-hover:shadow-md group-hover:scale-105 group-hover:border-[#D4601A]/20 transition-all duration-300">
                {brand.emoji}
              </div>
              <div className="text-center">
                <p className="font-body font-semibold text-[#1C1008] text-xs">{brand.name}</p>
                <p className="font-body text-gray-400 text-[10px]">{brand.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#FAF6F1] to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#FAF6F1] to-transparent pointer-events-none" />
      </div>
    </section>
  );
}

// ─── Trust Bar ────────────────────────────────────────────────────────────────

function TrustBar() {
  const trust = [
    { icon: "🏆", label: "500+ customers served" },
    { icon: "🚚", label: "GIG & DHL nationwide delivery" },
    { icon: "✅", label: "100% natural, zero additives" },
    { icon: "💬", label: "WhatsApp support, 7 days" },
    { icon: "🌍", label: "International shipping" },
    { icon: "🌾", label: "Direct from Nigerian farms" },
  ];
  return (
    <div className="bg-white border-b border-gray-100 py-4 overflow-x-auto scrollbar-hide">
      <div className="flex items-center gap-8 px-8 min-w-max mx-auto">
        {trust.map((t, i) => (
          <div key={i} className="flex items-center gap-2.5 text-sm text-gray-500 font-body font-medium whitespace-nowrap">
            <span className="text-lg">{t.icon}</span>{t.label}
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
  const handleAdd = () => { addItem(product); setAdded(true); setTimeout(() => setAdded(false), 1300); };
  return (
    <motion.div whileHover={{ y: -7 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="group bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-[#D4601A]/25 hover:shadow-[0_20px_60px_rgba(212,96,26,0.1)] transition-all duration-400 flex flex-col"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="relative h-48 bg-gradient-to-br from-[#FEF6ED] to-[#EDDCC2] overflow-hidden">
        <motion.div className="absolute inset-0 flex items-center justify-center text-7xl"
          animate={{ opacity: hovered ? 0 : 1, scale: hovered ? 0.75 : 1, rotate: hovered ? -10 : 0 }}
          transition={{ duration: 0.35 }}>
          {product.emoji}
        </motion.div>
        <motion.div className="absolute inset-0 flex items-center justify-center p-5"
          animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 8 }}
          transition={{ duration: 0.35 }}>
          <p className="text-center text-xs text-[#1C1008]/65 font-body leading-relaxed italic">{product.hoverImage}</p>
        </motion.div>
        {product.tag && (
          <span className="absolute top-3 left-3 bg-[#D4601A] text-white text-[10px] font-body font-bold px-2.5 py-1 rounded-full z-10 tracking-wide">{product.tag}</span>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <p className="text-[10px] font-body font-bold text-[#D4601A] tracking-[0.35em] uppercase mb-1.5">{product.category}</p>
        <h3 className="font-serif text-[#1C1008] text-[1.1rem] leading-tight mb-0.5">{product.name}</h3>
        <p className="text-xs text-gray-400 mb-2.5 font-body">{product.unit}</p>
        <p className="text-gray-500 text-xs leading-relaxed mb-4 flex-1 font-body">{product.description}</p>
        <div className="flex items-center justify-between mt-auto">
          <p className="font-serif text-[#1C1008] text-xl font-bold">₦{product.price.toLocaleString()}</p>
          <motion.button onClick={handleAdd} whileTap={{ scale: 0.88 }}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-body font-bold transition-all duration-300 ${added ? "bg-[#25D366] text-white" : "bg-[#1C1008] hover:bg-[#D4601A] text-white"}`}>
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
  const filtered = products.filter(p => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });
  return (
    <section id="store" className="py-24 bg-[#FAF6F1]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <FadeUp className="text-center mb-12">
          <p className="font-body text-[#D4601A] text-xs font-bold tracking-[0.45em] uppercase mb-4">The Store</p>
          <h2 className="font-serif text-[#1C1008] mb-4" style={{ fontSize: "clamp(2.2rem, 5.5vw, 4.5rem)" }}>
            Shop Fresh.<br />Shop Premium.
          </h2>
          <p className="text-gray-500 max-w-sm mx-auto text-sm font-body leading-relaxed">Add to cart. Order via WhatsApp. We handle delivery.</p>
        </FadeUp>
        <FadeUp delay={0.1} className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative w-full sm:max-w-xs">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-body focus:outline-none focus:border-[#D4601A] transition-colors" />
            </div>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide w-full sm:w-auto pb-1">
              {categories.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2.5 rounded-full text-xs font-body font-bold whitespace-nowrap tracking-wide transition-all duration-200 ${activeCategory === cat ? "bg-[#1C1008] text-white shadow-lg" : "bg-white text-gray-500 hover:bg-gray-50 border border-gray-200"}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </FadeUp>
        <AnimatePresence mode="wait">
          <motion.div key={activeCategory + search} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.35), duration: 0.45 }}>
                <ProductCard product={p} />
              </motion.div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-20">
                <p className="text-5xl mb-4">🔍</p>
                <p className="font-serif text-xl text-gray-500 mb-2">No products found</p>
                <button onClick={() => { setSearch(""); setActiveCategory("All"); }} className="mt-2 text-[#D4601A] text-sm font-body font-semibold hover:underline">Clear filters</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── Agent / Diaspora CTA ─────────────────────────────────────────────────────

function AgentDiaspora() {
  const cards = [
    {
      tag: "For Youth & Entrepreneurs",
      headline: "Start Your Food Business Today",
      body: "Join Nigeria's fastest-growing food agent network. Stock Purevine products, sell to your community, earn real income. Like Moniepoint — but for food.",
      cta: "Become an Agent",
      href: `${WA_BASE}?text=${encodeURIComponent("Hello Purevine! I want to become an agent/reseller.")}`,
      bg: "#1C1008",
      accent: "#D4601A",
      emoji: ["💰", "📊", "🤝", "🏪"],
    },
    {
      tag: "For the Diaspora",
      headline: "Send Real Nigerian Food Home",
      body: "Living in UK, USA, Canada? Send authentic Purevine products to your family in Nigeria, or order for yourself from anywhere in the world.",
      cta: "Order Internationally",
      href: `${WA_BASE}?text=${encodeURIComponent("Hello Purevine! I'm in the diaspora and want to order.")}`,
      bg: "#2A4A1E",
      accent: "#E8A830",
      emoji: ["✈️", "📦", "🌍", "🏠"],
    },
  ];
  return (
    <section className="bg-white py-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <FadeUp className="text-center mb-12">
          <p className="font-body text-[#D4601A] text-xs font-bold tracking-[0.45em] uppercase mb-4">Built for Everyone</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2rem, 5vw, 3.8rem)" }}>
            More Than a Store.
          </h2>
        </FadeUp>
        <div className="grid md:grid-cols-2 gap-5">
          {cards.map((card, i) => (
            <FadeUp key={i} delay={i * 0.12}>
              <div className="relative rounded-[2rem] p-8 sm:p-10 overflow-hidden h-full flex flex-col" style={{ backgroundColor: card.bg }}>
                <div className="absolute inset-0 opacity-[0.04]"
                  style={{ backgroundImage: "repeating-linear-gradient(45deg, #FEF6ED 0, #FEF6ED 1px, transparent 0, transparent 50%)", backgroundSize: "24px 24px" }} />
                <div className="flex gap-3 mb-6 relative z-10">
                  {card.emoji.map((e, j) => (
                    <motion.span key={j} className="text-2xl"
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 2.5 + j * 0.3, repeat: Infinity, delay: j * 0.4 }}>
                      {e}
                    </motion.span>
                  ))}
                </div>
                <span className="font-body text-[10px] font-bold tracking-[0.4em] uppercase mb-4 relative z-10" style={{ color: card.accent }}>{card.tag}</span>
                <h3 className="font-serif text-white text-2xl sm:text-3xl mb-4 leading-tight relative z-10">{card.headline}</h3>
                <p className="text-white/50 font-body text-sm leading-relaxed mb-8 flex-1 relative z-10">{card.body}</p>
                <a href={card.href} target="_blank" rel="noopener noreferrer"
                  className="relative z-10 inline-flex items-center gap-2 self-start font-body font-bold text-sm text-white border border-white/20 hover:border-white/50 px-6 py-3.5 rounded-full transition-all duration-300 hover:bg-white/10">
                  {card.cta}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </a>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Story ────────────────────────────────────────────────────────────────────

function Story() {
  return (
    <section id="story" className="bg-[#0E0804] py-28 relative overflow-hidden noise-overlay">
      <div className="absolute inset-0 opacity-[0.12]" style={{ background: "radial-gradient(circle at 30% 60%, #D4601A, transparent 50%), radial-gradient(circle at 75% 30%, #2A4A1E, transparent 50%)" }} />
      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative grid lg:grid-cols-2 gap-16 items-center z-10">
        <FadeUp>
          <p className="font-body text-[#E8A830] text-xs font-bold tracking-[0.45em] uppercase mb-5">Our Story</p>
          <h2 className="font-serif text-white mb-7" style={{ fontSize: "clamp(2.2rem, 5.5vw, 4.5rem)", lineHeight: 1.0 }}>
            We remove the<br /><span className="shimmer-text">friction</span> between<br />farm and family.
          </h2>
          <p className="text-white/55 leading-relaxed mb-5 text-lg font-body">
            Purevine Foods was born from one truth: Nigerians deserve better access to quality food — without stress, without middlemen, without compromise.
          </p>
          <p className="text-white/40 leading-relaxed mb-10 text-sm font-body">
            We source directly from farmers, package with premium branding, and deliver nationwide. You stay home. We do the running around. That is the Purevine promise — for homes, businesses, and the diaspora.
          </p>
          <a href={`${WA_BASE}?text=${encodeURIComponent("Hello Purevine Foods! I'd like to know more.")}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-[#D4601A] hover:bg-[#E07020] text-white px-8 py-4 rounded-full font-body font-bold transition-all hover:shadow-[0_0_50px_rgba(212,96,26,0.5)] hover:scale-[1.04]">
            Talk to Us on WhatsApp
          </a>
        </FadeUp>
        <FadeUp delay={0.15} className="grid grid-cols-2 gap-4">
          {[["28+", "Products", "#D4601A"], ["500+", "Customers Served", "#E8A830"], ["12+", "Farm Partners", "#4A8A3A"], ["7 Days", "Support Always", "#D4601A"]].map(([v, l, c]) => (
            <div key={l} className="rounded-2xl p-6 border border-white/8" style={{ backgroundColor: `${c}18` }}>
              <p className="font-display text-5xl mb-2.5 tracking-wide" style={{ color: c }}>{v}</p>
              <p className="text-white/45 text-sm font-body">{l}</p>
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
    { title: "Farm Direct", desc: "No middlemen. Straight from Nigerian farms — fresher, better prices, traceable sourcing.", icon: "🌾" },
    { title: "Premium Packaging", desc: "Every product repackaged to look world-class. Your shelf, your image.", icon: "🏷️" },
    { title: "Nationwide Delivery", desc: "GIG Logistics, DHL, and trusted couriers. We ship everywhere in Nigeria.", icon: "🚚" },
    { title: "WhatsApp Ordering", desc: "No complex checkout. Add to cart, message us, confirmed in under an hour.", icon: "💬" },
    { title: "Zero Additives", desc: "No preservatives. No artificial colour. No flavour enhancers. Real food.", icon: "✅" },
    { title: "Business Supply", desc: "Restaurants, caterers, supermarkets, retailers — wholesale bulk pricing available.", icon: "🏪" },
  ];
  return (
    <section id="why-us" className="bg-[#FAF6F1] py-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <FadeUp className="text-center mb-14">
          <p className="font-body text-[#D4601A] text-xs font-bold tracking-[0.45em] uppercase mb-4">Why Choose Us</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2.2rem, 5.5vw, 4.5rem)" }}>The Purevine Advantage</h2>
        </FadeUp>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reasons.map((r, i) => (
            <FadeUp key={r.title} delay={i * 0.07}>
              <motion.div whileHover={{ y: -6 }}
                className="group bg-white border border-gray-100 hover:border-[#D4601A]/25 rounded-3xl p-8 transition-all duration-300 hover:shadow-[0_16px_50px_rgba(212,96,26,0.08)]">
                <div className="text-4xl mb-5 group-hover:scale-110 transition-transform duration-400">{r.icon}</div>
                <h3 className="font-serif text-lg text-[#1C1008] mb-2.5">{r.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed font-body">{r.desc}</p>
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
    { name: "Adaeze O.", role: "Restaurant Owner, Lagos", text: "The palm oil is something else. My customers ask what I use — I tell them Purevine. Fast delivery, premium packaging. Won't go back.", stars: 5 },
    { name: "Emeka B.", role: "Caterer, Abuja", text: "Monthly orders: garri, egusi, suya spice. That suya spice transformed my BBQ business. Clients keep coming back asking what my secret is.", stars: 5 },
    { name: "Fatima A.", role: "Provision Store, Kano", text: "Purevine moves fast off my shelves. The packaging draws customers in, quality keeps them loyal. Margins are excellent.", stars: 5 },
    { name: "Chioma E.", role: "Lagos Diaspora, London", text: "I send Purevine boxes to my mum in Port Harcourt every month. She says it's the best palm oil she's had in years. Delivery was perfect.", stars: 5 },
  ];
  return (
    <section className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <FadeUp className="text-center mb-14">
          <p className="font-body text-[#D4601A] text-xs font-bold tracking-[0.45em] uppercase mb-4">Reviews</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2rem, 5vw, 3.8rem)" }}>What Customers Say</h2>
        </FadeUp>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {reviews.map((r, i) => (
            <FadeUp key={r.name} delay={i * 0.08}>
              <motion.div whileHover={{ y: -5 }} className="bg-[#FAF6F1] rounded-3xl p-6 h-full flex flex-col border border-gray-100 hover:border-[#D4601A]/20 transition-all">
                <div className="flex gap-1 mb-4">
                  {Array(r.stars).fill(0).map((_, j) => (
                    <svg key={j} className="w-3.5 h-3.5 text-[#E8A830]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-500 text-sm leading-relaxed italic flex-1 font-body">"{r.text}"</p>
                <div className="mt-5 pt-4 border-t border-gray-100">
                  <p className="font-body font-semibold text-[#1C1008] text-sm">{r.name}</p>
                  <p className="text-gray-400 text-xs font-body">{r.role}</p>
                </div>
              </motion.div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Contact ──────────────────────────────────────────────────────────────────

function Contact() {
  return (
    <section id="contact" className="bg-[#D4601A] py-28 relative overflow-hidden noise-overlay">
      <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 50%, #E8A830, transparent 50%), radial-gradient(ellipse at 80% 50%, #A8420E, transparent 50%)" }} />
      <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
        <FadeUp>
          <p className="font-body text-white/60 text-xs font-bold tracking-[0.45em] uppercase mb-6">Place Your Order</p>
          <h2 className="font-serif text-white mb-6" style={{ fontSize: "clamp(2.5rem, 7vw, 5.5rem)", lineHeight: 1.0 }}>
            Ready?<br /><span className="italic">One message away.</span>
          </h2>
          <p className="text-white/70 text-lg mb-10 max-w-lg mx-auto font-body leading-relaxed">
            Add products to cart, send via WhatsApp. We confirm within 60 minutes and arrange delivery anywhere in Nigeria — or internationally.
          </p>
          <motion.a href={`${WA_BASE}?text=${encodeURIComponent("Hello Purevine Foods! I'd like to place an order.")}`} target="_blank" rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
            className="inline-flex items-center justify-center gap-3 bg-[#0E0804] text-white px-10 py-5 rounded-full font-body font-bold text-lg hover:shadow-[0_20px_70px_rgba(14,8,4,0.5)] transition-all">
            <svg viewBox="0 0 24 24" fill="#25D366" className="w-6 h-6"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            Chat on WhatsApp
          </motion.a>
          <p className="text-white/35 text-sm mt-6 font-body">Responds within 1 hour · Delivery 1–5 days · International available</p>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="bg-[#060402] py-16">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid md:grid-cols-4 gap-10 pb-12 border-b border-white/8">
          <div className="md:col-span-2">
            <p className="font-display text-4xl tracking-[0.12em] text-white mb-4">PUREVINE</p>
            <p className="text-white/30 text-sm font-body leading-relaxed max-w-xs mb-6">Nigeria's premium farm-to-door food marketplace. Pure food. No shortcuts. Serving homes, businesses and the diaspora.</p>
            <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#25D366] text-sm font-body font-semibold hover:text-white transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              +234 706 815 5092
            </a>
          </div>
          <div>
            <p className="text-white font-body font-semibold text-xs uppercase tracking-[0.3em] mb-5">Products</p>
            <ul className="space-y-3">
              {categories.filter(c => c !== "All").map(cat => (
                <li key={cat}><a href="#store" className="text-white/30 text-sm font-body hover:text-[#D4601A] transition-colors">{cat}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-white font-body font-semibold text-xs uppercase tracking-[0.3em] mb-5">Business</p>
            <ul className="space-y-3">
              {["Become an Agent", "Wholesale Orders", "Diaspora Delivery", "Restaurant Supply", "Catering Bulk"].map(item => (
                <li key={item}>
                  <a href={`${WA_BASE}?text=${encodeURIComponent(`Hello Purevine! I'm interested in: ${item}`)}`} target="_blank" rel="noopener noreferrer"
                    className="text-white/30 text-sm font-body hover:text-[#D4601A] transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="pt-8 flex flex-col sm:flex-row justify-between gap-3">
          <p className="text-white/15 text-xs font-body">© 2024 Purevine Foods. All rights reserved.</p>
          <p className="text-white/15 text-xs font-body">Farm to Door · Pure · Natural · Premium</p>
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
        <BrandLogos />
        <TrustBar />
        <Store />
        <AgentDiaspora />
        <Story />
        <WhyUs />
        <Testimonials />
        <Contact />
        <Footer />
      </div>
    </CartProvider>
  );
}
