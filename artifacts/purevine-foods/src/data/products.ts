export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  description: string;
  tag?: string;
  popular?: boolean;
  emoji: string;
  hoverImage: string;
}

export const categories = [
  "All",
  "Cooking Oils",
  "Grains & Staples",
  "Spices & Seasonings",
  "Soup Ingredients",
  "Packaged Goods",
  "Drinks & Beverages",
];

export const products: Product[] = [
  { id: "1", name: "Natural Palm Oil", category: "Cooking Oils", price: 3500, unit: "1 Litre", description: "Unrefined, farm-sourced red palm oil. Rich colour, deep flavour, zero additives.", tag: "Best Seller", popular: true, emoji: "🛢️", hoverImage: "A happy Nigerian family cooking jollof rice together in a warm kitchen, palm oil being poured into pot" },
  { id: "2", name: "Natural Palm Oil", category: "Cooking Oils", price: 2000, unit: "500ml", description: "Pure unrefined palm oil. Perfect size for households.", popular: true, emoji: "🛢️", hoverImage: "Nigerian woman cooking stew in a kitchen, steam rising" },
  { id: "3", name: "Groundnut Oil", category: "Cooking Oils", price: 4200, unit: "1 Litre", description: "Cold-pressed groundnut oil. Light, neutral taste. Perfect for frying.", tag: "Premium", emoji: "🥜", hoverImage: "Crispy fried plantain being lifted from groundnut oil in a pan" },
  { id: "4", name: "Coconut Oil", category: "Cooking Oils", price: 5500, unit: "500ml", description: "Cold-pressed virgin coconut oil. For cooking, baking, and beauty.", emoji: "🥥", hoverImage: "Fresh coconuts cracked open on a wooden surface" },
  { id: "5", name: "White Garri (Ijebu)", category: "Grains & Staples", price: 1800, unit: "5kg", description: "Fine-grade Ijebu garri. Crispy, sour, and loved nationwide.", tag: "Most Ordered", popular: true, emoji: "🌾", hoverImage: "Bowl of soaking garri with groundnuts and sugar, cold water being poured" },
  { id: "6", name: "Yellow Garri", category: "Grains & Staples", price: 1600, unit: "5kg", description: "Premium yellow garri. Ideal for eba. Smooth texture.", emoji: "🌾", hoverImage: "Freshly made smooth eba served with egusi soup" },
  { id: "7", name: "Semolina", category: "Grains & Staples", price: 2200, unit: "5kg", description: "Premium semolina for soft, stretchy swallow. Loved across Nigeria.", emoji: "🍚", hoverImage: "Smooth semolina swallow served with oha soup" },
  { id: "8", name: "Long Grain Rice", category: "Grains & Staples", price: 3800, unit: "5kg", description: "Premium long-grain parboiled rice. Perfect jollof, fried rice, or white rice.", popular: true, emoji: "🍚", hoverImage: "Perfectly cooked jollof rice in a large pot with party lighting" },
  { id: "9", name: "Brown Beans (Oloyin)", category: "Grains & Staples", price: 2500, unit: "3kg", description: "Sorted, clean Oloyin honey beans. Sweet flavour, fast cooking.", emoji: "🫘", hoverImage: "Steaming bowl of bean porridge with palm oil drizzle" },
  { id: "10", name: "Ofada Rice", category: "Grains & Staples", price: 4500, unit: "5kg", description: "Authentic Nigerian ofada rice. Nutty, earthy, and full of character.", tag: "Local Pride", emoji: "🌾", hoverImage: "Ofada rice served in a leaf with ayamase sauce" },
  { id: "11", name: "Suya Spice Blend", category: "Spices & Seasonings", price: 1200, unit: "200g", description: "Authentic suya spice. Smoky, peppery, perfectly balanced.", tag: "Fan Favourite", popular: true, emoji: "🌶️", hoverImage: "Sizzling suya skewers on a grill, smoke rising in the night market" },
  { id: "12", name: "Pepper Soup Mix", category: "Spices & Seasonings", price: 1100, unit: "150g", description: "Traditional pepper soup spice blend. 8 aromatic herbs, one packet.", emoji: "🌶️", hoverImage: "Hot bowl of goat meat pepper soup with herbs" },
  { id: "13", name: "Jollof Seasoning", category: "Spices & Seasonings", price: 900, unit: "100g", description: "Our secret blend for award-winning jollof rice. Parties will never be the same.", popular: true, emoji: "✨", hoverImage: "Party jollof rice in a massive pot, smoky and golden" },
  { id: "14", name: "Egusi (Ground)", category: "Soup Ingredients", price: 3200, unit: "1kg", description: "Premium ground egusi melon seeds. Creamy, fresh, and full-bodied.", tag: "Premium", popular: true, emoji: "🥣", hoverImage: "Rich egusi soup with assorted meat, served in a clay pot" },
  { id: "15", name: "Crayfish (Blended)", category: "Soup Ingredients", price: 2800, unit: "500g", description: "Freshly blended dried crayfish. The secret ingredient of every great Nigerian soup.", emoji: "🦐", hoverImage: "Aromatic Nigerian soup being stirred with crayfish aroma" },
  { id: "16", name: "Ogiri (Locust Beans)", category: "Soup Ingredients", price: 800, unit: "100g", description: "Fermented locust beans. The umami of West African cooking.", emoji: "🫙", hoverImage: "Traditional Nigerian soup with deep dark broth" },
  { id: "17", name: "Dried Ede (Cocoyam)", category: "Soup Ingredients", price: 1500, unit: "500g", description: "Sun-dried cocoyam flour. Perfect thickener for oha and ora soup.", emoji: "🌿", hoverImage: "Oha soup with cocoyam thickener, rich and creamy" },
  { id: "18", name: "Stockfish (Head)", category: "Soup Ingredients", price: 4800, unit: "500g", description: "Premium Norwegian stockfish. Imported and carefully dried for depth of flavour.", tag: "Premium", emoji: "🐟", hoverImage: "Egusi soup with stockfish pieces, rich orange colour" },
  { id: "19", name: "Tomato Paste", category: "Packaged Goods", price: 700, unit: "400g tin", description: "Rich, concentrated tomato paste. Zero artificial preservatives.", emoji: "🍅", hoverImage: "Tomato stew being made with fresh ingredients" },
  { id: "20", name: "Soybean Oil", category: "Cooking Oils", price: 3900, unit: "1 Litre", description: "Refined soybean cooking oil. Light, healthy, high smoke point.", emoji: "🌱", hoverImage: "Light golden oil being poured into a wok" },
  { id: "21", name: "Oats (Rolled)", category: "Packaged Goods", price: 2100, unit: "1kg", description: "Whole rolled oats. Quick breakfast, high fibre, real nutrition.", emoji: "🥣", hoverImage: "Bowl of warm oatmeal with honey and banana slices" },
  { id: "22", name: "Honey (Raw)", category: "Packaged Goods", price: 3500, unit: "500g", description: "Unfiltered raw honey from local beekeepers. No sugar added.", tag: "Natural", emoji: "🍯", hoverImage: "Honey being drizzled over bread in warm morning light" },
  { id: "23", name: "Zobo Leaves (Dried)", category: "Drinks & Beverages", price: 1000, unit: "200g", description: "Dried hibiscus leaves for fresh zobo drink. Rich colour, sharp taste.", popular: true, emoji: "🌺", hoverImage: "Deep red zobo drink in a glass with ice and pineapple" },
  { id: "24", name: "Kunu Powder Mix", category: "Drinks & Beverages", price: 1400, unit: "300g", description: "Ready-to-mix kunu spice blend. Authentic northern Nigerian recipe.", emoji: "🥛", hoverImage: "Creamy kunu drink in a clay cup with spice garnish" },
  { id: "25", name: "Tiger Nuts (Aya)", category: "Drinks & Beverages", price: 1800, unit: "500g", description: "Fresh dried tiger nuts. For tigernut milk, snacking, and wellness.", tag: "Superfood", emoji: "🌰", hoverImage: "Creamy tigernut milk in a glass with whole tiger nuts" },
  { id: "26", name: "Uziza Leaves (Dried)", category: "Soup Ingredients", price: 900, unit: "100g", description: "Dried uziza leaves. The distinctive pepper-scent leaf for ofe onugbu.", emoji: "🌿", hoverImage: "Ofe onugbu with uziza leaves, served with eba" },
  { id: "27", name: "Ogbono Seeds", category: "Soup Ingredients", price: 4200, unit: "500g", description: "Premium ogbono (wild mango) seeds. For thick, draw soup.", popular: true, emoji: "🌰", hoverImage: "Thick draw ogbono soup with assorted fish" },
  { id: "28", name: "Fufu Flour", category: "Grains & Staples", price: 2000, unit: "2kg", description: "Cassava fufu flour. Smooth swallow, quick preparation.", emoji: "🍚", hoverImage: "Smooth fufu served with egusi soup and fish" },
];
