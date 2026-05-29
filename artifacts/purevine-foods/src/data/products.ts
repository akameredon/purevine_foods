export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  description: string;
  tag?: string;
  popular?: boolean;
  image: string;
  emoji: string;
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
  { id: "1",  name: "Natural Palm Oil",         category: "Cooking Oils",       price: 3500, unit: "1 Litre",   description: "Unrefined, farm-sourced red palm oil. Rich colour, deep flavour, zero additives.",                        tag: "Best Seller", popular: true,  image: "palm-oil-1L.jpg",       emoji: "🛢️" },
  { id: "2",  name: "Natural Palm Oil",         category: "Cooking Oils",       price: 2000, unit: "500ml",    description: "Pure unrefined palm oil in a handy 500ml pack. Perfect for household cooking.",                         popular: true,  image: "palm-oil-500ml.jpg",    emoji: "🛢️" },
  { id: "3",  name: "Groundnut Oil",            category: "Cooking Oils",       price: 4200, unit: "1 Litre",   description: "Cold-pressed groundnut oil. Light, neutral taste. Perfect for frying and baking.",                    tag: "Premium",     image: "groundnut-oil.jpg",     emoji: "🥜" },
  { id: "4",  name: "Coconut Oil",              category: "Cooking Oils",       price: 5500, unit: "500ml",    description: "Cold-pressed virgin coconut oil. For cooking, baking, and everyday wellness.",                                          image: "coconut-oil-bottle.jpg", emoji: "🥥" },
  { id: "5",  name: "White Garri (Ijebu)",      category: "Grains & Staples",   price: 1800, unit: "5kg",      description: "Fine-grade Ijebu garri. Crispy, sour, and loved nationwide.",                                        tag: "Most Ordered", popular: true, image: "white-garri.jpg",       emoji: "🌾" },
  { id: "6",  name: "Yellow Garri",             category: "Grains & Staples",   price: 1600, unit: "5kg",      description: "Premium yellow garri. Ideal for eba. Smooth, consistent texture.",                                                        image: "yellow-garri.jpg",      emoji: "🌾" },
  { id: "7",  name: "Semolina",                 category: "Grains & Staples",   price: 2200, unit: "5kg",      description: "Premium semolina for soft, stretchy swallow. Loved across Nigeria.",                                                        image: "semolina.jpg",          emoji: "🍚" },
  { id: "8",  name: "Long Grain Rice",          category: "Grains & Staples",   price: 3800, unit: "5kg",      description: "Premium long-grain parboiled rice. Perfect jollof, fried rice, or plain white.",                    popular: true,  image: "rice-bowl.jpg",         emoji: "🍚" },
  { id: "9",  name: "Brown Beans (Oloyin)",     category: "Grains & Staples",   price: 2500, unit: "3kg",      description: "Sorted, clean Oloyin honey beans. Sweet flavour, fast cooking, stone-free.",                                              image: "brown-beans.jpg",       emoji: "🫘" },
  { id: "10", name: "Ofada Rice",               category: "Grains & Staples",   price: 4500, unit: "5kg",      description: "Authentic Nigerian ofada rice. Nutty, earthy, and full of character.",                               tag: "Local Pride", image: "ofada-rice.jpg",        emoji: "🌾" },
  { id: "11", name: "Suya Spice Blend",         category: "Spices & Seasonings",price: 1200, unit: "200g",     description: "Authentic suya spice. Smoky, peppery, perfectly balanced for meat and fish.",                       tag: "Fan Favourite", popular: true, image: "suya-spice.jpg",       emoji: "🌶️" },
  { id: "12", name: "Pepper Soup Mix",          category: "Spices & Seasonings",price: 1100, unit: "150g",     description: "Traditional pepper soup spice blend. 8 aromatic herbs in one packet.",                                                       image: "pepper-soup.jpg",       emoji: "🌶️" },
  { id: "13", name: "Jollof Seasoning",         category: "Spices & Seasonings",price: 900,  unit: "100g",     description: "Our secret blend for award-winning jollof rice. Parties will never be the same.",                   popular: true,  image: "jollof-seasoning.jpg",  emoji: "✨" },
  { id: "14", name: "Egusi (Ground)",           category: "Soup Ingredients",   price: 3200, unit: "1kg",      description: "Premium ground egusi melon seeds. Creamy, fresh, and full-bodied.",                                 tag: "Premium", popular: true,  image: "egusi.jpg",             emoji: "🥣" },
  { id: "15", name: "Crayfish (Blended)",       category: "Soup Ingredients",   price: 2800, unit: "500g",     description: "Freshly blended dried crayfish. The secret ingredient of every great Nigerian soup.",                                        image: "crayfish.jpg",          emoji: "🦐" },
  { id: "16", name: "Ogiri (Locust Beans)",     category: "Soup Ingredients",   price: 800,  unit: "100g",     description: "Fermented locust beans. The umami of West African cooking.",                                                                image: "locust-beans.jpg",      emoji: "🫙" },
  { id: "17", name: "Dried Cocoyam (Ede)",      category: "Soup Ingredients",   price: 1500, unit: "500g",     description: "Sun-dried cocoyam flour. Perfect thickener for oha and ora soup.",                                                           image: "cocoyam.jpg",           emoji: "🌿" },
  { id: "18", name: "Stockfish (Head)",         category: "Soup Ingredients",   price: 4800, unit: "500g",     description: "Premium Norwegian stockfish. Imported and carefully dried for incredible depth of flavour.",         tag: "Premium",     image: "stockfish.jpg",         emoji: "🐟" },
  { id: "19", name: "Tomato Paste",             category: "Packaged Goods",     price: 700,  unit: "400g tin", description: "Rich, concentrated tomato paste. Zero artificial preservatives.",                                                            image: "tomato-paste.jpg",      emoji: "🍅" },
  { id: "20", name: "Soybean Oil",              category: "Cooking Oils",       price: 3900, unit: "1 Litre",   description: "Refined soybean cooking oil. Light, healthy, high smoke point.",                                                            image: "soybean-oil.jpg",       emoji: "🌱" },
  { id: "21", name: "Oats (Rolled)",            category: "Packaged Goods",     price: 2100, unit: "1kg",      description: "Whole rolled oats. Quick breakfast, high fibre, real nutrition.",                                                            image: "oats.jpg",              emoji: "🥣" },
  { id: "22", name: "Raw Honey",                category: "Packaged Goods",     price: 3500, unit: "500g",     description: "Unfiltered raw honey from local Nigerian beekeepers. No sugar added.",                             tag: "Natural",     image: "honey.jpg",             emoji: "🍯" },
  { id: "23", name: "Zobo Leaves (Dried)",      category: "Drinks & Beverages", price: 1000, unit: "200g",     description: "Dried hibiscus leaves for fresh zobo drink. Rich colour, sharp refreshing taste.",                  popular: true,  image: "zobo.jpg",              emoji: "🌺" },
  { id: "24", name: "Kunu Powder Mix",          category: "Drinks & Beverages", price: 1400, unit: "300g",     description: "Ready-to-mix kunu spice blend. Authentic northern Nigerian recipe.",                                                          image: "kunu.jpg",              emoji: "🥛" },
  { id: "25", name: "Tiger Nuts (Aya)",         category: "Drinks & Beverages", price: 1800, unit: "500g",     description: "Fresh dried tiger nuts. For tigernut milk, snacking, and wellness.",                               tag: "Superfood",   image: "tiger-nuts.jpg",        emoji: "🌰" },
  { id: "26", name: "Uziza Leaves (Dried)",     category: "Soup Ingredients",   price: 900,  unit: "100g",     description: "Dried uziza leaves. The distinctive pepper-scent leaf for ofe onugbu.",                                                       image: "uziza.jpg",             emoji: "🌿" },
  { id: "27", name: "Ogbono Seeds",             category: "Soup Ingredients",   price: 4200, unit: "500g",     description: "Premium ogbono (wild mango) seeds. For thick, draw soup.",                                         popular: true,  image: "ogbono.jpg",            emoji: "🌰" },
  { id: "28", name: "Fufu Flour",               category: "Grains & Staples",   price: 2000, unit: "2kg",      description: "Cassava fufu flour. Smooth swallow, quick preparation, consistent results.",                                               image: "fufu.jpg",              emoji: "🍚" },
];
