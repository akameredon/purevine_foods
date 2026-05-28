import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion";

const WHATSAPP_URL = "https://wa.me/2348000000000?text=Hello%20Purevine%20Foods%2C%20I%20would%20like%20to%20place%20an%20order.";

function useScrolled(threshold = 50) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Nav() {
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-[#1C1008]/95 backdrop-blur-md shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <motion.a
          href="#"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="font-display text-2xl tracking-widest text-[#FEF6ED]"
        >
          PUREVINE
        </motion.a>
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden md:flex items-center gap-8"
        >
          {["Products", "Story", "Sourcing", "Order"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-[#FEF6ED]/80 hover:text-[#E8A830] font-medium text-sm tracking-wide transition-colors duration-200"
            >
              {item}
            </a>
          ))}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#D4601A] hover:bg-[#E8922A] text-white px-5 py-2 text-sm font-semibold tracking-wide transition-all duration-200 rounded-full"
          >
            Order Now
          </a>
        </motion.div>
        <button
          className="md:hidden text-[#FEF6ED] p-2"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <div className="w-6 h-0.5 bg-current mb-1.5 transition-all" />
          <div className="w-6 h-0.5 bg-current mb-1.5 transition-all" />
          <div className="w-4 h-0.5 bg-current transition-all" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-[#1C1008] border-t border-white/10 overflow-hidden"
          >
            <div className="flex flex-col px-6 py-4 gap-4">
              {["Products", "Story", "Sourcing", "Order"].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  onClick={() => setOpen(false)}
                  className="text-[#FEF6ED]/80 hover:text-[#E8A830] font-medium text-sm tracking-wide transition-colors"
                >
                  {item}
                </a>
              ))}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#D4601A] text-white px-5 py-2 text-sm font-semibold tracking-wide rounded-full text-center"
              >
                Order Now
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function Hero() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 180]);
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);

  return (
    <section className="relative h-screen min-h-[700px] flex items-center overflow-hidden bg-[#1C1008]">
      <motion.div style={{ y }} className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#D4601A]/40 via-[#1C1008] to-[#2A4A1E]/30" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, #E8A830 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, #D4601A 0%, transparent 40%),
              radial-gradient(circle at 60% 80%, #2A4A1E 0%, transparent 40%)`,
          }}
        />
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, #FEF6ED 0px, #FEF6ED 1px, transparent 1px, transparent 60px)`,
          }}
        />
      </motion.div>

      <div className="absolute right-0 top-0 bottom-0 w-1/2 hidden lg:block overflow-hidden">
        <motion.div
          style={{ y: useTransform(scrollY, [0, 600], [0, 120]) }}
          className="w-full h-full"
        >
          <div
            className="w-full h-full"
            style={{
              background: `radial-gradient(ellipse at center, #E8922A 0%, #D4601A 30%, #A8420E 60%, #1C1008 100%)`,
              clipPath: "ellipse(85% 90% at 70% 50%)",
              opacity: 0.6,
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div
                className="w-56 h-80 mx-auto rounded-2xl"
                style={{
                  background: `linear-gradient(135deg, #E8922A 0%, #D4601A 40%, #8B3A0A 100%)`,
                  boxShadow: "0 40px 80px rgba(212,96,26,0.5), inset 0 1px 0 rgba(255,255,255,0.2)",
                }}
              >
                <div className="h-full flex flex-col items-center justify-center text-[#FEF6ED] px-6">
                  <div className="w-16 h-16 rounded-full bg-[#FEF6ED]/20 mb-4 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-[#E8A830]" />
                  </div>
                  <p className="font-display text-2xl tracking-widest mb-1">PUREVINE</p>
                  <p className="text-xs tracking-[0.3em] opacity-70">NATURAL PALM OIL</p>
                  <p className="text-xs opacity-50 mt-4">500ml</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div style={{ opacity }} className="relative z-10 max-w-7xl mx-auto px-6 w-full">
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-[#E8A830] text-sm font-semibold tracking-[0.4em] uppercase mb-6"
        >
          Farm to Bottle
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-[#FEF6ED] leading-[0.95] mb-8"
          style={{ fontSize: "clamp(3.5rem, 10vw, 9rem)" }}
        >
          Pure.<br />
          <span className="text-[#D4601A] italic">Natural.</span><br />
          Premium.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-[#FEF6ED]/70 text-lg max-w-md mb-10 leading-relaxed"
        >
          Unrefined palm oil and authentic African spice blends — sourced directly from farms, packaged with pride.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.65 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 bg-[#D4601A] hover:bg-[#E8922A] text-white px-8 py-4 font-semibold text-base tracking-wide rounded-full transition-all duration-300 hover:shadow-[0_0_40px_rgba(212,96,26,0.6)] hover:scale-105"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Order on WhatsApp
          </a>
          <a
            href="#products"
            className="inline-flex items-center justify-center gap-2 border border-[#FEF6ED]/30 text-[#FEF6ED] hover:border-[#FEF6ED] px-8 py-4 font-semibold text-base tracking-wide rounded-full transition-all duration-300 hover:bg-[#FEF6ED]/10"
          >
            Explore Products
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[#FEF6ED]/40"
      >
        <svg width="24" height="40" viewBox="0 0 24 40" fill="none">
          <rect x="1" y="1" width="22" height="38" rx="11" stroke="currentColor" strokeWidth="1.5" />
          <motion.rect
            x="10" y="8" width="4" height="8" rx="2" fill="currentColor"
            animate={{ y: [0, 12, 0], opacity: [1, 0, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>
    </section>
  );
}

function Marquee() {
  const items = ["Natural Palm Oil", "Suya Spice Blend", "Farm Sourced", "Premium Quality", "Pepper Soup Mix", "Jollof Seasoning", "No Additives", "Pure & Authentic"];
  return (
    <div className="bg-[#D4601A] py-4 overflow-hidden">
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="flex gap-0 whitespace-nowrap"
      >
        {[...items, ...items].map((item, i) => (
          <span key={i} className="inline-flex items-center gap-4 px-8 font-display text-lg tracking-widest text-[#FEF6ED]">
            {item}
            <span className="w-2 h-2 rounded-full bg-[#FEF6ED]/50 inline-block" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

const products = [
  {
    id: "palm-oil",
    name: "Natural Palm Oil",
    tagline: "Unrefined. Unfiltered. Unapologetically Pure.",
    description: "Sourced directly from small-scale palm fruit farms, our palm oil is cold-processed to retain its full nutritional profile, deep amber colour, and rich, authentic flavour. No bleaching. No deodourising. Just real palm oil the way nature intended.",
    sizes: ["250ml", "500ml", "1 Litre"],
    color: "#D4601A",
    bg: "#1C1008",
    accent: "#E8A830",
    badge: "Farm-Sourced",
  },
  {
    id: "spices",
    name: "Signature Spice Blends",
    tagline: "Three blends. Infinite possibilities.",
    description: "Hand-selected, sun-dried, and expertly blended — our spice collection brings the soul of West African cooking into every dish. Available in three signature blends crafted from premium local ingredients.",
    sizes: ["Suya Spice", "Pepper Soup Mix", "Jollof Seasoning"],
    color: "#2A4A1E",
    bg: "#FEF6ED",
    accent: "#D4601A",
    badge: "Artisan Blended",
  },
];

function Products() {
  return (
    <section id="products" className="bg-[#FEF6ED] py-24">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUp>
          <p className="text-[#D4601A] text-sm font-semibold tracking-[0.4em] uppercase mb-4 text-center">What We Make</p>
          <h2 className="font-serif text-[#1C1008] text-center mb-16" style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)" }}>
            Our Products
          </h2>
        </FadeUp>
        <div className="grid md:grid-cols-2 gap-6">
          {products.map((product, i) => (
            <FadeUp key={product.id} delay={i * 0.15}>
              <motion.div
                whileHover={{ y: -8, scale: 1.01 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-3xl overflow-hidden cursor-pointer group"
                style={{ backgroundColor: product.bg, minHeight: 480 }}
              >
                <div className="absolute top-6 right-6">
                  <span
                    className="text-xs font-semibold tracking-widest px-4 py-1.5 rounded-full uppercase"
                    style={{ backgroundColor: `${product.color}20`, color: product.color }}
                  >
                    {product.badge}
                  </span>
                </div>

                <div className="absolute top-0 right-0 w-2/3 h-full opacity-10"
                  style={{
                    background: `radial-gradient(ellipse at 80% 50%, ${product.color}, transparent 70%)`,
                  }}
                />

                <div className="relative p-10 flex flex-col h-full" style={{ minHeight: 480 }}>
                  <div
                    className="w-20 h-20 rounded-2xl mb-8 flex items-center justify-center"
                    style={{ backgroundColor: `${product.color}20` }}
                  >
                    {product.id === "palm-oil" ? (
                      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                        <circle cx="18" cy="18" r="14" fill={product.color} opacity="0.8" />
                        <circle cx="18" cy="18" r="8" fill={product.accent} opacity="0.9" />
                        <circle cx="18" cy="18" r="3" fill={product.color} />
                      </svg>
                    ) : (
                      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                        <path d="M18 4L22 14H32L24 20L27 30L18 24L9 30L12 20L4 14H14L18 4Z" fill={product.color} opacity="0.8" />
                      </svg>
                    )}
                  </div>

                  <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: product.color }}>
                    Purevine Foods
                  </p>
                  <h3 className="font-serif mb-3" style={{
                    fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)",
                    color: product.id === "spices" ? "#1C1008" : "#FEF6ED",
                    lineHeight: 1.1,
                  }}>
                    {product.name}
                  </h3>
                  <p className="font-serif italic mb-4 text-lg" style={{
                    color: product.id === "spices" ? "#D4601A" : "#E8A830",
                  }}>
                    {product.tagline}
                  </p>
                  <p className="text-sm leading-relaxed mb-8 max-w-sm" style={{
                    color: product.id === "spices" ? "#1C1008cc" : "#FEF6EDcc",
                  }}>
                    {product.description}
                  </p>
                  <div className="mt-auto">
                    <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{
                      color: product.id === "spices" ? "#1C1008aa" : "#FEF6EDaa",
                    }}>
                      {product.id === "palm-oil" ? "Available Sizes" : "Varieties"}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <span
                          key={size}
                          className="text-xs font-semibold px-4 py-1.5 rounded-full border"
                          style={{
                            borderColor: `${product.color}60`,
                            color: product.id === "spices" ? product.color : "#FEF6ED",
                          }}
                        >
                          {size}
                        </span>
                      ))}
                    </div>
                  </div>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-flex items-center gap-2 font-semibold text-sm tracking-wide group/link"
                    style={{ color: product.color }}
                  >
                    Order This Product
                    <motion.span
                      className="inline-block"
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    >
                      →
                    </motion.span>
                  </a>
                </div>
              </motion.div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

function Story() {
  return (
    <section id="story" className="bg-[#1C1008] py-28 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `radial-gradient(circle at 30% 60%, #D4601A, transparent 50%), radial-gradient(circle at 70% 30%, #2A4A1E, transparent 50%)`,
        }}
      />
      <div className="max-w-7xl mx-auto px-6 relative">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <FadeUp>
            <p className="text-[#E8A830] text-sm font-semibold tracking-[0.4em] uppercase mb-4">Our Story</p>
            <h2 className="font-serif text-[#FEF6ED] mb-6" style={{ fontSize: "clamp(2.2rem, 5vw, 4.5rem)", lineHeight: 1.1 }}>
              Born from a<br />
              <span className="text-[#D4601A] italic">belief in pure</span><br />
              ingredients.
            </h2>
            <p className="text-[#FEF6ED]/70 text-lg leading-relaxed mb-6">
              Purevine Foods was born from a simple frustration: the best foods from African farms were being buried under mass-produced, chemically processed alternatives. We decided to change that.
            </p>
            <p className="text-[#FEF6ED]/60 leading-relaxed mb-10">
              We work directly with smallholder farmers in West Africa, sourcing palm fruits and spice ingredients at their freshest, then processing and packaging them with the care they deserve. No shortcuts. No additives. Just the real thing — delivered to your door or retail shelf.
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-[#D4601A] hover:bg-[#E8922A] text-white px-8 py-4 font-semibold rounded-full transition-all duration-300 hover:shadow-[0_0_40px_rgba(212,96,26,0.5)] hover:scale-105"
            >
              Start Your Order
            </a>
          </FadeUp>
          <FadeUp delay={0.2}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Farms Partnered", value: "12+", color: "#D4601A" },
                { label: "Years of Quality", value: "5", color: "#E8A830" },
                { label: "Happy Clients", value: "500+", color: "#2A4A1E" },
                { label: "Products", value: "5", color: "#D4601A" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-colors"
                  style={{ backgroundColor: `${stat.color}15` }}
                >
                  <p className="font-display text-5xl mb-2" style={{ color: stat.color }}>{stat.value}</p>
                  <p className="text-[#FEF6ED]/60 text-sm font-medium">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

function Sourcing() {
  const steps = [
    {
      number: "01",
      title: "Farm Selection",
      desc: "We partner only with smallholder farms that use traditional, chemical-free cultivation methods.",
      color: "#D4601A",
    },
    {
      number: "02",
      title: "Hand Harvesting",
      desc: "Palm fruits and spice ingredients are harvested at peak ripeness for maximum flavour and nutrition.",
      color: "#E8A830",
    },
    {
      number: "03",
      title: "Cold Processing",
      desc: "Palm oil is cold-processed within hours of harvest. Spices are sun-dried and stone-ground.",
      color: "#2A4A1E",
    },
    {
      number: "04",
      title: "Premium Packaging",
      desc: "Sealed in quality bottles and jars that protect the product and reflect the premium inside.",
      color: "#D4601A",
    },
  ];
  return (
    <section id="sourcing" className="bg-[#F5E8D4] py-28">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUp className="text-center mb-20">
          <p className="text-[#D4601A] text-sm font-semibold tracking-[0.4em] uppercase mb-4">From Farm to You</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2.2rem, 5vw, 4.5rem)" }}>
            How We Source
          </h2>
        </FadeUp>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <FadeUp key={step.number} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-3xl p-8 h-full"
                style={{ boxShadow: "0 4px 30px rgba(28,16,8,0.08)" }}
              >
                <p className="font-display text-6xl mb-6" style={{ color: `${step.color}30` }}>
                  {step.number}
                </p>
                <h3 className="font-serif text-xl text-[#1C1008] mb-3">{step.title}</h3>
                <p className="text-[#1C1008]/60 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyChooseUs() {
  const reasons = [
    { icon: "◆", title: "No Additives", desc: "100% natural ingredients. No preservatives, no artificial colouring, no flavour enhancers." },
    { icon: "◆", title: "Direct from Farms", desc: "We cut out middlemen and work directly with farmers for fresher products and fairer prices." },
    { icon: "◆", title: "Premium Packaging", desc: "Beautifully packaged to look as good as they taste — perfect for retail and gifting." },
    { icon: "◆", title: "Bulk & Retail", desc: "We supply both retail consumers and business clients — supermarkets, restaurants, caterers." },
    { icon: "◆", title: "WhatsApp Ordering", desc: "Simple, fast ordering via WhatsApp. No complicated checkout. Just message and we deliver." },
    { icon: "◆", title: "Authentically African", desc: "Every product honours the flavours and farming traditions of West African food culture." },
  ];
  return (
    <section className="bg-[#FEF6ED] py-28">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUp className="text-center mb-16">
          <p className="text-[#D4601A] text-sm font-semibold tracking-[0.4em] uppercase mb-4">Why Purevine</p>
          <h2 className="font-serif text-[#1C1008]" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
            The Purevine Difference
          </h2>
        </FadeUp>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((r, i) => (
            <FadeUp key={r.title} delay={i * 0.08}>
              <motion.div
                whileHover={{ y: -5 }}
                className="group border border-[#1C1008]/10 hover:border-[#D4601A]/40 rounded-2xl p-8 transition-all duration-300 bg-white"
              >
                <div className="text-[#D4601A] text-2xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block">
                  {r.icon}
                </div>
                <h3 className="font-serif text-xl text-[#1C1008] mb-2">{r.title}</h3>
                <p className="text-[#1C1008]/60 text-sm leading-relaxed">{r.desc}</p>
              </motion.div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

function OrderCTA() {
  return (
    <section id="order" className="bg-[#D4601A] py-32 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, #E8A830, transparent 50%), radial-gradient(circle at 80% 50%, #A8420E, transparent 50%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(254,246,237,0.5) 40px, rgba(254,246,237,0.5) 41px)`,
        }}
      />
      <div className="max-w-4xl mx-auto px-6 text-center relative">
        <FadeUp>
          <p className="text-[#FEF6ED]/70 text-sm font-semibold tracking-[0.4em] uppercase mb-6">Ready to Order?</p>
          <h2 className="font-serif text-[#FEF6ED] mb-6" style={{ fontSize: "clamp(2.5rem, 7vw, 6rem)", lineHeight: 1.05 }}>
            Get Purevine<br />
            <span className="italic">delivered to you</span>
          </h2>
          <p className="text-[#FEF6ED]/80 text-lg mb-12 max-w-xl mx-auto leading-relaxed">
            Message us on WhatsApp to place your order. We supply individual customers, retailers, restaurants, and caterers. Fast delivery. Real quality.
          </p>
          <motion.a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-4 bg-[#1C1008] text-[#FEF6ED] px-10 py-5 font-semibold text-lg tracking-wide rounded-full transition-all duration-300 hover:shadow-[0_20px_60px_rgba(28,16,8,0.5)]"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-[#25D366]">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Chat with Us on WhatsApp
          </motion.a>
          <p className="text-[#FEF6ED]/50 text-sm mt-6">Typically responds within 1 hour</p>
        </FadeUp>
      </div>
    </section>
  );
}

function Testimonials() {
  const reviews = [
    { name: "Adaeze O.", role: "Restaurant Owner, Lagos", text: "I've been using Purevine palm oil in my kitchen for 6 months. My customers can taste the difference. This is the real deal — nothing like the refined stuff." },
    { name: "Emeka B.", role: "Caterer, Abuja", text: "The pepper soup mix is absolutely incredible. I blend it into my base and the depth of flavour it adds is unmatched. My clients keep asking what my secret is." },
    { name: "Fatima A.", role: "Supermarket Owner, Kano", text: "Purevine moves fast on my shelves. The premium packaging alone draws customers in, and the quality keeps them coming back. Reliable supply, great margins." },
  ];
  return (
    <section className="bg-[#1C1008] py-28">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUp className="text-center mb-16">
          <p className="text-[#E8A830] text-sm font-semibold tracking-[0.4em] uppercase mb-4">What Clients Say</p>
          <h2 className="font-serif text-[#FEF6ED]" style={{ fontSize: "clamp(2rem, 4.5vw, 3.8rem)" }}>
            Trusted by Businesses
          </h2>
        </FadeUp>
        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((review, i) => (
            <FadeUp key={review.name} delay={i * 0.1}>
              <div className="border border-white/10 rounded-2xl p-8 h-full flex flex-col bg-white/5">
                <div className="flex gap-1 mb-6">
                  {Array(5).fill(0).map((_, j) => (
                    <svg key={j} className="w-4 h-4 text-[#E8A830]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-[#FEF6ED]/80 leading-relaxed mb-6 flex-grow italic">"{review.text}"</p>
                <div>
                  <p className="text-[#FEF6ED] font-semibold">{review.name}</p>
                  <p className="text-[#FEF6ED]/40 text-sm">{review.role}</p>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#0E0804] py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-12 pb-12 border-b border-white/10">
          <div>
            <p className="font-display text-3xl tracking-widest text-[#FEF6ED] mb-3">PUREVINE</p>
            <p className="text-[#FEF6ED]/40 text-sm leading-relaxed max-w-xs">
              Pure. Natural. Premium. Farm-sourced palm oil and authentic African spice blends.
            </p>
          </div>
          <div>
            <p className="text-[#FEF6ED] font-semibold tracking-wide mb-4 text-sm uppercase">Products</p>
            <ul className="space-y-2">
              {["Natural Palm Oil (250ml)", "Natural Palm Oil (500ml)", "Natural Palm Oil (1L)", "Suya Spice Blend", "Pepper Soup Mix", "Jollof Seasoning"].map((item) => (
                <li key={item}>
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-[#FEF6ED]/40 text-sm hover:text-[#D4601A] transition-colors">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[#FEF6ED] font-semibold tracking-wide mb-4 text-sm uppercase">Get in Touch</p>
            <p className="text-[#FEF6ED]/40 text-sm leading-relaxed mb-4">Ready to stock Purevine or place a personal order? We're one message away.</p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#25D366] text-sm font-semibold hover:text-[#D4601A] transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Message on WhatsApp
            </a>
          </div>
        </div>
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[#FEF6ED]/20 text-sm">2024 Purevine Foods. All rights reserved.</p>
          <p className="text-[#FEF6ED]/20 text-sm">Pure. Natural. Premium.</p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="overflow-x-hidden">
      <Nav />
      <Hero />
      <Marquee />
      <Products />
      <Story />
      <Sourcing />
      <WhyChooseUs />
      <Testimonials />
      <OrderCTA />
      <Footer />
    </div>
  );
}
