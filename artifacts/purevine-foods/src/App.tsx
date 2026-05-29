import { useState, useEffect, useRef, useCallback, createContext, useContext } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { products, categories } from "./data/products";
import type { Product } from "./data/products";

const WA_NUMBER = "2347068155092";
const WA_BASE = `https://wa.me/${WA_NUMBER}`;
const BASE = import.meta.env.BASE_URL;
const img = (file: string) => `${BASE}images/${file}`;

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
  return (
    <CartContext.Provider value={{ items, isOpen, addItem, removeItem, updateQty, clearCart, toggleCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

function buildWaMsg(items: CartItem[], total: number) {
  const lines = items.map(i => `• ${i.product.name} (${i.product.unit}) x${i.quantity} = ₦${(i.product.price * i.quantity).toLocaleString()}`).join("\n");
  return encodeURIComponent(`Hello Purevine Foods! I'd like to order:\n\n${lines}\n\nTotal: ₦${total.toLocaleString()}\n\nPlease confirm availability and delivery. Thank you!`);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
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
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="fixed right-0 top-0 h-full w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <div>
                <h2 className="font-serif text-lg text-[#1C1008]">Your Order</h2>
                <p className="text-xs text-gray-400 mt-0.5">{count} item{count !== 1 ? "s" : ""}</p>
              </div>
              <button onClick={toggleCart} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-3xl mb-4">🛒</div>
                <p className="font-serif text-lg text-[#1C1008] mb-1">Cart is empty</p>
                <p className="text-gray-400 text-sm">Add products below to get started.</p>
                <button onClick={toggleCart} className="mt-5 bg-[#1C1008] text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-[#D4601A] transition-colors">Browse Products</button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                  <AnimatePresence>
                    {items.map(item => (
                      <motion.div key={item.product.id} layout initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                        className="flex gap-3 pb-4 border-b border-gray-50">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
                          <img src={img(item.product.image)} alt={item.product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[#1C1008] text-sm leading-tight">{item.product.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{item.product.unit}</p>
                          <p className="text-[#D4601A] font-bold text-sm mt-1">₦{(item.product.price * item.quantity).toLocaleString()}</p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <button onClick={() => removeItem(item.product.id)} className="text-gray-300 hover:text-red-400 transition-colors">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                          <div className="flex items-center gap-2 border border-gray-200 rounded-full px-2 py-1">
                            <button onClick={() => updateQty(item.product.id, item.quantity - 1)} className="w-4 h-4 flex items-center justify-center text-gray-500 hover:text-[#D4601A] text-xs font-bold">−</button>
                            <span className="text-xs font-bold text-[#1C1008] w-4 text-center">{item.quantity}</span>
                            <button onClick={() => updateQty(item.product.id, item.quantity + 1)} className="w-4 h-4 flex items-center justify-center text-gray-500 hover:text-[#D4601A] text-xs font-bold">+</button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="px-5 py-5 border-t border-gray-100 bg-gray-50/50">
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-500 text-sm">Subtotal</span>
                    <span className="font-serif font-bold text-[#1C1008] text-lg">₦{total.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-4">Delivery fee confirmed on WhatsApp</p>
                  <a href={`${WA_BASE}?text=${waMsg}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2.5 w-full bg-[#25D366] hover:bg-[#20BA5A] text-white py-3.5 rounded-xl font-bold text-sm transition-colors">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    Order via WhatsApp
                  </a>
                  <button onClick={clearCart} className="w-full text-center text-xs text-gray-300 hover:text-red-400 transition-colors py-2 mt-2">Clear cart</button>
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
  const { count, toggleCart } = useCart();
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <header className={`fixed top-0 left-0 right-0 z-30 transition-all duration-500 ${scrolled ? "bg-white border-b border-gray-100 shadow-sm" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <a href="#" className={`font-display text-2xl tracking-[0.1em] transition-colors ${scrolled ? "text-[#1C1008]" : "text-white"}`}>PUREVINE</a>
        <nav className="hidden md:flex items-center gap-8">
          {[["Store", "#store"], ["Our Story", "#story"], ["Why Us", "#why-us"], ["Contact", "#contact"]].map(([l, h]) => (
            <a key={l} href={h} className={`text-sm font-medium tracking-wide transition-colors ${scrolled ? "text-gray-600 hover:text-[#1C1008]" : "text-white/70 hover:text-white"}`}>{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <motion.button onClick={toggleCart} whileTap={{ scale: 0.92 }}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${scrolled ? "bg-[#1C1008] text-white hover:bg-[#D4601A]" : "bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm border border-white/20"}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M17 13l1.5 6M9 19a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z" />
            </svg>
            Cart
            <AnimatePresence>
              {count > 0 && (
                <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#D4601A] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </header>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

const SLIDES = [
  {
    label: "Farm Direct",
    headline: "Pure Food,\nDelivered\nNationwide.",
    sub: "Premium Nigerian ingredients sourced directly from farms. Palm oil, garri, spices, grains — zero additives, maximum flavour.",
    cta: "Shop Now", ctaHref: "#store",
    cta2: "Our Story", cta2Href: "#story",
    bgImage: "palm-oil-1L.jpg",
    tag: "🇳🇬 Made in Nigeria",
  },
  {
    label: "For the Diaspora",
    headline: "The Taste\nof Home,\nShipped to You.",
    sub: "UK, USA, Canada — order authentic Nigerian food for yourself or send it home to family. International delivery available.",
    cta: "Order Internationally", ctaHref: `${WA_BASE}?text=${encodeURIComponent("Hello Purevine! I'm in the diaspora and want to order.")}`,
    cta2: "View Products", cta2Href: "#store",
    bgImage: "egusi.jpg",
    tag: "🌍 International Shipping",
  },
  {
    label: "Agents & Resellers",
    headline: "Sell Food.\nEarn Real\nIncome.",
    sub: "Join Nigeria's growing food agent network. Stock Purevine products, sell to your community, start with as little as ₦10,000.",
    cta: "Become an Agent", ctaHref: `${WA_BASE}?text=${encodeURIComponent("Hello Purevine! I want to become an agent/reseller.")}`,
    cta2: "Learn More", cta2Href: "#story",
    bgImage: "garri-ijebu.jpg",
    tag: "💼 Agent Programme",
  },
];

function Hero() {
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const DURATION = 6000;

  useEffect(() => {
    setProgress(0);
    const start = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / DURATION) * 100, 100);
      setProgress(pct);
      if (elapsed >= DURATION) {
        clearInterval(tick);
        setCurrent(c => (c + 1) % SLIDES.length);
      }
    }, 40);
    return () => clearInterval(tick);
  }, [current]);

  const slide = SLIDES[current];

  return (
    <section className="relative h-screen min-h-[600px] overflow-hidden bg-[#0E0804]">
      {SLIDES.map((s, i) => (
        <motion.div key={i} className="absolute inset-0"
          initial={false}
          animate={{ opacity: i === current ? 1 : 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}>
          <img src={img(s.bgImage)} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: "brightness(0.32) saturate(1.1)" }} />
        </motion.div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 w-full">
          <AnimatePresence mode="wait">
            <motion.div key={current} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3 py-1.5 mb-6">
                <span className="text-xs">{slide.tag.split(" ")[0]}</span>
                <span className="text-white/65 text-xs font-medium tracking-widest uppercase">{slide.tag.split(" ").slice(1).join(" ")}</span>
              </div>
              <p className="text-[#D4601A] text-xs font-bold tracking-[0.4em] uppercase mb-4">{slide.label}</p>
              <h1 className="font-serif text-white leading-[1.0] mb-6 whitespace-pre-line" style={{ fontSize: "clamp(3rem, 7vw, 6.5rem)" }}>
                {slide.headline.split("\n").map((line, i) => (
                  <span key={i} className={`block ${i === 1 ? "text-[#D4601A] italic" : ""}`}>{line}</span>
                ))}
              </h1>
              <p className="text-white/55 text-base leading-relaxed mb-8 max-w-lg">{slide.sub}</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <a href={slide.ctaHref} target={slide.ctaHref.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#D4601A] hover:bg-[#E07020] text-white px-7 py-3.5 rounded-full font-bold text-sm transition-all hover:shadow-[0_0_40px_rgba(212,96,26,0.5)] hover:scale-[1.03]">
                  {slide.cta}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </a>
                <a href={slide.cta2Href}
                  className="inline-flex items-center justify-center gap-2 border border-white/25 hover:border-white/50 text-white/80 hover:text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-all hover:bg-white/8">
                  {slide.cta2}
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="absolute bottom-8 left-6 sm:left-10 z-20 flex items-center gap-4">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className="group flex items-center gap-2">
            <div className={`relative h-0.5 rounded-full overflow-hidden transition-all duration-500 bg-white/20 ${i === current ? "w-14" : "w-6 hover:w-8"}`}>
              {i === current && (
                <div className="absolute inset-y-0 left-0 bg-[#D4601A] rounded-full" style={{ width: `${progress}%`, transition: "width 40ms linear" }} />
              )}
            </div>
            <span className="text-white/30 text-[10px] font-medium group-hover:text-white/60 transition-colors">{String(i + 1).padStart(2, "0")}</span>
          </button>
        ))}
      </div>

      <div className="absolute bottom-8 right-6 sm:right-10 z-20 hidden sm:flex items-center gap-6">
        {[["28+", "Products"], ["500+", "Customers"], ["Nationwide", "Delivery"]].map(([v, l]) => (
          <div key={l} className="text-right">
            <p className="font-display text-xl text-white tracking-wide">{v}</p>
            <p className="text-white/30 text-[10px] uppercase tracking-widest">{l}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Marquee ──────────────────────────────────────────────────────────────────

function Marquee() {
  const items = ["Natural Palm Oil", "Ijebu Garri", "Suya Spice", "Long Grain Rice", "Egusi", "Crayfish", "Zobo Leaves", "Raw Honey", "Ogbono", "Pepper Soup Mix", "Tiger Nuts", "Groundnut Oil", "Ofada Rice", "Fufu Flour"];
  return (
    <div className="bg-[#1C1008] py-3 overflow-hidden border-y border-[#D4601A]/20">
      <div className="flex whitespace-nowrap animate-marquee">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="inline-flex items-center gap-3 px-5 font-display text-xs tracking-[0.25em] text-[#D4601A] uppercase">
            {item}<span className="w-1 h-1 rounded-full bg-[#D4601A]/40" />
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Brand Partners ───────────────────────────────────────────────────────────

const PARTNERS = [
  { name: "GIG Logistics", sub: "Delivery Partner", emoji: "🚚" },
  { name: "Paystack", sub: "Payments", emoji: "💳" },
  { name: "DHL Nigeria", sub: "International", emoji: "📦" },
  { name: "NAFDAC", sub: "Certified", emoji: "✅" },
  { name: "Moniepoint", sub: "POS Partner", emoji: "📲" },
  { name: "FedEx", sub: "Diaspora Delivery", emoji: "✈️" },
  { name: "SON", sub: "Standardised", emoji: "🏛️" },
  { name: "Sterling Bank", sub: "Banking", emoji: "🏦" },
];

function Partners() {
  return (
    <div className="bg-white border-b border-gray-100 py-8 overflow-hidden">
      <p className="text-center text-[10px] font-bold tracking-[0.4em] text-gray-300 uppercase mb-6">Trusted Partners & Certifications</p>
      <div className="relative">
        <div className="flex whitespace-nowrap animate-marquee-slow">
          {[...PARTNERS, ...PARTNERS].map((p, i) => (
            <div key={i} className="inline-flex items-center gap-3 mx-10">
              <span className="text-2xl">{p.emoji}</span>
              <div>
                <p className="text-sm font-semibold text-[#1C1008] whitespace-nowrap">{p.name}</p>
                <p className="text-[10px] text-gray-400 tracking-wide">{p.sub}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent pointer-events-none" />
      </div>
    </div>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  const handleAdd = () => { addItem(product); setAdded(true); setTimeout(() => setAdded(false), 1400); };

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.25 }}
      className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col">
      <div className="relative overflow-hidden bg-gray-50" style={{ aspectRatio: "4/3" }}>
        {!imgErr ? (
          <img
            src={img(product.image)}
            alt={product.name}
            onError={() => setImgErr(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl bg-[#FEF6ED]">
            {product.emoji}
          </div>
        )}
        {product.tag && (
          <span className="absolute top-3 left-3 bg-[#1C1008] text-white text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide uppercase">
            {product.tag}
          </span>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      <div className="p-4 flex flex-col flex-1">
        <p className="text-[10px] font-bold text-[#D4601A] tracking-[0.3em] uppercase mb-1">{product.category}</p>
        <h3 className="font-serif text-[#1C1008] text-base leading-snug mb-0.5">{product.name}</h3>
        <p className="text-xs text-gray-400 mb-2">{product.unit}</p>
        <p className="text-gray-500 text-xs leading-relaxed mb-4 flex-1 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
          <p className="font-serif font-bold text-[#1C1008] text-xl">₦{product.price.toLocaleString()}</p>
          <motion.button onClick={handleAdd} whileTap={{ scale: 0.88 }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 ${added ? "bg-[#25D366] text-white" : "bg-[#1C1008] hover:bg-[#D4601A] text-white"}`}>
            {added
              ? <><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>Added</>
              : <><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>Add to cart</>
            }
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
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });
  return (
    <section id="store" className="py-20 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <FadeUp className="mb-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[#D4601A] text-xs font-bold tracking-[0.4em] uppercase mb-2">All Products</p>
              <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>The Full Range</h2>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-full text-sm focus:outline-none focus:border-[#1C1008] transition-colors" />
            </div>
          </div>
        </FadeUp>

        <FadeUp delay={0.05} className="mb-8">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap tracking-wide transition-all duration-200 flex-shrink-0 ${activeCategory === cat ? "bg-[#1C1008] text-white" : "bg-white text-gray-500 hover:text-[#1C1008] border border-gray-200"}`}>
                {cat}
              </button>
            ))}
          </div>
        </FadeUp>

        <AnimatePresence mode="wait">
          <motion.div key={activeCategory + search} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filtered.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}>
                <ProductCard product={p} />
              </motion.div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full py-20 text-center">
                <p className="text-4xl mb-3">🔍</p>
                <p className="font-serif text-xl text-gray-400 mb-2">No products found</p>
                <button onClick={() => { setSearch(""); setActiveCategory("All"); }} className="text-[#D4601A] text-sm font-semibold hover:underline">Clear filters</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── Featured Strip ───────────────────────────────────────────────────────────

function FeaturedStrip() {
  const featured = products.filter(p => p.popular).slice(0, 3);
  const { addItem } = useCart();
  return (
    <section className="bg-[#1C1008] py-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <FadeUp className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[#D4601A] text-xs font-bold tracking-[0.4em] uppercase mb-2">Customer Favourites</p>
            <h2 className="font-serif text-white" style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)" }}>Most Ordered</h2>
          </div>
          <a href="#store" className="hidden sm:flex items-center gap-1.5 text-white/40 hover:text-white text-sm font-medium transition-colors">
            View all <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </a>
        </FadeUp>
        <div className="grid md:grid-cols-3 gap-5">
          {featured.map((p, i) => (
            <FadeUp key={p.id} delay={i * 0.1}>
              <div className="group relative rounded-2xl overflow-hidden cursor-pointer" style={{ aspectRatio: "3/4" }}
                onClick={() => addItem(p)}>
                <img src={img(p.image)} alt={p.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-[#D4601A] text-[10px] font-bold tracking-[0.3em] uppercase mb-1">{p.category}</p>
                  <h3 className="font-serif text-white text-xl mb-1">{p.name}</h3>
                  <p className="text-white/50 text-xs mb-4">{p.unit}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-white font-bold text-xl">₦{p.price.toLocaleString()}</span>
                    <span className="text-white/60 text-xs font-medium border border-white/25 px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors">
                      + Add to cart
                    </span>
                  </div>
                </div>
                {p.tag && (
                  <div className="absolute top-4 left-4">
                    <span className="bg-[#D4601A] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">{p.tag}</span>
                  </div>
                )}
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
    <section id="story" className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <FadeUp className="order-2 lg:order-1">
            <p className="text-[#D4601A] text-xs font-bold tracking-[0.4em] uppercase mb-4">Our Story</p>
            <h2 className="font-serif text-[#1C1008] mb-6 leading-[1.05]" style={{ fontSize: "clamp(2rem, 5vw, 3.8rem)" }}>
              We remove the friction between farm and family.
            </h2>
            <p className="text-gray-500 leading-relaxed mb-5 text-base">
              Purevine Foods was born from one truth: Nigerians deserve better access to quality food — without stress, without middlemen, without compromise.
            </p>
            <p className="text-gray-400 leading-relaxed mb-8 text-sm">
              We source directly from farmers, package with premium branding, and deliver nationwide and internationally. You stay home in comfort. We do the hard work. That is the Purevine promise — for homes, businesses, and the diaspora.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-100">
              {[["28+", "Products"], ["500+", "Customers"], ["12+", "Farm Partners"]].map(([v, l]) => (
                <div key={l}>
                  <p className="font-serif text-3xl text-[#1C1008] font-bold">{v}</p>
                  <p className="text-gray-400 text-xs mt-1 uppercase tracking-wide">{l}</p>
                </div>
              ))}
            </div>
          </FadeUp>
          <FadeUp delay={0.15} className="order-1 lg:order-2">
            <div className="grid grid-cols-2 gap-3 h-[480px]">
              <div className="rounded-2xl overflow-hidden">
                <img src={img("palm-oil-1L.jpg")} alt="Palm oil" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col gap-3">
                <div className="rounded-2xl overflow-hidden flex-1">
                  <img src={img("suya-spice.jpg")} alt="Suya spice" className="w-full h-full object-cover" />
                </div>
                <div className="rounded-2xl overflow-hidden flex-1">
                  <img src={img("white-garri.jpg")} alt="Garri" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

// ─── Agent & Diaspora ─────────────────────────────────────────────────────────

function AgentDiaspora() {
  return (
    <section className="bg-[#FAF8F5] py-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <FadeUp className="text-center mb-12">
          <p className="text-[#D4601A] text-xs font-bold tracking-[0.4em] uppercase mb-3">Beyond the Store</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>Built for Every Nigerian</h2>
        </FadeUp>
        <div className="grid md:grid-cols-2 gap-5">
          {[
            {
              image: "crayfish.jpg",
              tag: "Youth & Entrepreneurs",
              title: "Start a food business with ₦10,000",
              body: "Join Nigeria's growing Purevine agent network. Stock our products, sell to your community, and earn real income — just like Moniepoint agents, but for food.",
              cta: "Become an Agent",
              href: `${WA_BASE}?text=${encodeURIComponent("Hello Purevine! I want to become an agent.")}`,
              dark: true,
            },
            {
              image: "zobo.jpg",
              tag: "Diaspora",
              title: "Real Nigerian taste, delivered anywhere",
              body: "Living in the UK, US, or Canada? Order authentic Purevine ingredients for yourself or send a food box to family back home. International shipping available.",
              cta: "Order Internationally",
              href: `${WA_BASE}?text=${encodeURIComponent("Hello Purevine! I'm in the diaspora and want to order.")}`,
              dark: false,
            },
          ].map((card, i) => (
            <FadeUp key={i} delay={i * 0.1}>
              <div className={`relative rounded-2xl overflow-hidden flex flex-col justify-end ${card.dark ? "bg-[#1C1008]" : "bg-[#2A4A1E]"}`} style={{ minHeight: 400 }}>
                <img src={img(card.image)} alt={card.title} className="absolute inset-0 w-full h-full object-cover opacity-30" />
                <div className="relative z-10 p-8 sm:p-10">
                  <span className="text-[#D4601A] text-[10px] font-bold tracking-[0.4em] uppercase mb-3 block">{card.tag}</span>
                  <h3 className="font-serif text-white text-2xl sm:text-3xl leading-tight mb-4">{card.title}</h3>
                  <p className="text-white/55 text-sm leading-relaxed mb-6">{card.body}</p>
                  <a href={card.href} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-white/30 hover:border-white/70 text-white hover:bg-white/10 px-5 py-3 rounded-full text-sm font-semibold transition-all">
                    {card.cta}
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                  </a>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Why Us ───────────────────────────────────────────────────────────────────

function WhyUs() {
  const reasons = [
    { icon: "🌾", title: "Farm Direct", desc: "No middlemen. Straight from Nigerian farms — fresher products, better prices, traceable sourcing." },
    { icon: "🏷️", title: "Premium Packaging", desc: "Every product repackaged to look and feel world-class. Your shelf, your image." },
    { icon: "🚚", title: "Nationwide Delivery", desc: "GIG Logistics, DHL, and trusted couriers. We ship everywhere in Nigeria." },
    { icon: "💬", title: "WhatsApp Ordering", desc: "No complex checkout. Add to cart, message us, confirmed in under an hour." },
    { icon: "✅", title: "Zero Additives", desc: "No preservatives. No artificial colour. No flavour enhancers. Real food only." },
    { icon: "🏪", title: "Business Supply", desc: "Restaurants, caterers, supermarkets, retailers — wholesale bulk pricing available." },
  ];
  return (
    <section id="why-us" className="bg-white py-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <FadeUp className="mb-12">
          <p className="text-[#D4601A] text-xs font-bold tracking-[0.4em] uppercase mb-3">Why Choose Purevine</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>The Purevine Advantage</h2>
        </FadeUp>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-gray-100 rounded-2xl overflow-hidden">
          {reasons.map((r, i) => (
            <FadeUp key={r.title} delay={i * 0.05}>
              <div className="bg-white p-8 hover:bg-[#FAF8F5] transition-colors">
                <div className="text-3xl mb-4">{r.icon}</div>
                <h3 className="font-serif text-[#1C1008] text-lg mb-2">{r.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{r.desc}</p>
              </div>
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
    { name: "Adaeze O.", role: "Restaurant Owner, Lagos", text: "The palm oil quality is unmatched. My customers always ask what I use. Delivery was fast, packaging looked premium. I won't go back.", stars: 5 },
    { name: "Emeka B.", role: "Caterer, Abuja", text: "Monthly orders — garri, egusi, suya spice. The suya spice transformed my BBQ business. Clients keep asking what my secret is.", stars: 5 },
    { name: "Fatima A.", role: "Provision Store, Kano", text: "Purevine moves fast off my shelves. The packaging attracts customers in, quality keeps them loyal. My margins are excellent.", stars: 5 },
    { name: "Chioma E.", role: "Diaspora, London", text: "I send boxes to my mum in Port Harcourt monthly. She says it's the best palm oil she's had in years. International delivery was smooth.", stars: 5 },
  ];
  return (
    <section className="bg-[#FAF8F5] py-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <FadeUp className="mb-10">
          <p className="text-[#D4601A] text-xs font-bold tracking-[0.4em] uppercase mb-3">Reviews</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>What Customers Say</h2>
        </FadeUp>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {reviews.map((r, i) => (
            <FadeUp key={r.name} delay={i * 0.07}>
              <div className="bg-white rounded-2xl p-6 h-full flex flex-col border border-gray-100">
                <div className="flex gap-0.5 mb-4">
                  {Array(r.stars).fill(0).map((_, j) => (
                    <svg key={j} className="w-3.5 h-3.5 text-[#E8A830]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-500 text-sm leading-relaxed flex-1">"{r.text}"</p>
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

// ─── Contact ──────────────────────────────────────────────────────────────────

function Contact() {
  return (
    <section id="contact" className="relative py-32 overflow-hidden bg-[#1C1008]">
      <img src={img("palm-oil-1L.jpg")} alt="" className="absolute inset-0 w-full h-full object-cover opacity-15" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#1C1008]/60 to-[#1C1008]" />
      <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
        <FadeUp>
          <p className="text-[#D4601A] text-xs font-bold tracking-[0.4em] uppercase mb-5">Order Today</p>
          <h2 className="font-serif text-white mb-5 leading-[1.0]" style={{ fontSize: "clamp(2.5rem, 7vw, 5.5rem)" }}>
            One message.<br /><span className="italic text-white/70">That's all it takes.</span>
          </h2>
          <p className="text-white/50 text-base mb-10 max-w-lg mx-auto leading-relaxed">
            Add products to your cart, send us the order on WhatsApp. We confirm in under 60 minutes and arrange delivery — anywhere in Nigeria or internationally.
          </p>
          <motion.a href={`${WA_BASE}?text=${encodeURIComponent("Hello Purevine Foods! I'd like to place an order.")}`} target="_blank" rel="noopener noreferrer"
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            className="inline-flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#20BA5A] text-white px-10 py-4 rounded-full font-bold text-base transition-all hover:shadow-[0_0_60px_rgba(37,211,102,0.4)]">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            Chat on WhatsApp Now
          </motion.a>
          <p className="text-white/25 text-xs mt-5">Responds within 1 hour · Nationwide delivery 1–3 days · International available</p>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="bg-[#0A0604] py-14 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid md:grid-cols-4 gap-10 pb-10 border-b border-white/8">
          <div className="md:col-span-2">
            <p className="font-display text-3xl tracking-[0.1em] text-white mb-3">PUREVINE</p>
            <p className="text-white/30 text-sm leading-relaxed max-w-xs mb-5">Nigeria's premium farm-to-door food marketplace. Pure food. No shortcuts. Serving homes, businesses and the diaspora.</p>
            <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#25D366] text-sm font-semibold hover:text-white transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              +234 706 815 5092
            </a>
          </div>
          <div>
            <p className="text-white text-xs font-bold uppercase tracking-[0.3em] mb-5">Shop</p>
            <ul className="space-y-3">
              {categories.filter(c => c !== "All").map(cat => (
                <li key={cat}><a href="#store" className="text-white/30 text-sm hover:text-[#D4601A] transition-colors">{cat}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-white text-xs font-bold uppercase tracking-[0.3em] mb-5">Business</p>
            <ul className="space-y-3">
              {["Become an Agent", "Wholesale Orders", "Diaspora Delivery", "Restaurant Supply", "Bulk Catering"].map(item => (
                <li key={item}>
                  <a href={`${WA_BASE}?text=${encodeURIComponent(`Hello Purevine! Interested in: ${item}`)}`} target="_blank" rel="noopener noreferrer"
                    className="text-white/30 text-sm hover:text-[#D4601A] transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="pt-8 flex flex-col sm:flex-row justify-between gap-2">
          <p className="text-white/15 text-xs">© 2024 Purevine Foods. All rights reserved.</p>
          <p className="text-white/15 text-xs">Farm to Door · Pure · Natural · Premium</p>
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
        <Partners />
        <FeaturedStrip />
        <Store />
        <Story />
        <AgentDiaspora />
        <WhyUs />
        <Testimonials />
        <Contact />
        <Footer />
      </div>
    </CartProvider>
  );
}
