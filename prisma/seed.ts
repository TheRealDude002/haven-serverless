/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================================
// Haven — Seed Script
// Generates: 60 properties, 6 agents, 6 neighbourhoods, 9 blog posts, 48 FAQs
// Run: npm run db:seed
// ============================================================
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// ---------- Helpers ----------
const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T,>(arr: T[], n: number): T[] => {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && copy.length; i++) {
    out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
  return out;
};

// ---------- Unsplash image pools (real, luxury real estate) ----------
const INTERIOR_IMAGES = [
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
  "https://images.unsplash.com/photo-1600210492493-0946911123ea?w=1200&q=80",
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200&q=80",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&q=80",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80",
  "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80",
  "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=1200&q=80",
  "https://images.unsplash.com/photo-1564540583246-934409427776?w=1200&q=80",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80",
  "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200&q=80",
];

const EXTERIOR_IMAGES = [
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80",
  "https://images.unsplash.com/photo-1448630360428-65456885c650?w=1200&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80",
  "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?w=1200&q=80",
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200&q=80",
  "https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&q=80",
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=80",
  "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80",
  "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&q=80",
];

const NEIGHBOURHOOD_IMAGES: Record<string, string> = {
  ikoyi: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&q=80",
  lekki: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
  "victoria-island": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80",
  maitama: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80",
  asokoro: "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?w=1200&q=80",
  "gra-port-harcourt": "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200&q=80",
  "upper-east-side": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1200&q=80",
  tribeca: "https://images.unsplash.com/photo-1543716091-a840c05249ec?w=1200&q=80",
  "beverly-hills": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
  malibu: "https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1200&q=80",
  "hollywood-hills": "https://images.unsplash.com/photo-1448630360428-65456885c650?w=1200&q=80",
  mayfair: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&q=80",
  "notting-hill": "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200&q=80",
  "palm-jumeirah": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80",
  "downtown-dubai": "https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1200&q=80",
  "8e-arrondissement": "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1200&q=80",
  "le-marais": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&q=80",
};

const FEATURE_POOL = [
  "Underfloor heating",
  "Private terrace",
  "Concierge service",
  "Floor-to-ceiling windows",
  "Smart home automation",
  "Marble bathrooms",
  "Gaggenau appliances",
  "Wine cellar",
  "Private lift",
  "Air conditioning",
  "Residents' gym",
  "Infinity pool",
  "Secure underground parking",
  "24/7 security",
  "Bespoke joinery",
  "Home cinema",
  "Spa room",
  "Landscaped gardens",
  "Roof terrace",
  "Utility room",
  "Walk-in dressing room",
  "Double-aspect living",
  "Bike storage",
  "EV charging",
];

const AMENITY_TEMPLATES: Record<string, { type: string; icon: string }[]> = {
  lagos: [
    { type: "Transport", icon: "Train" }, { type: "School", icon: "GraduationCap" },
    { type: "Restaurant", icon: "UtensilsCrossed" }, { type: "Park", icon: "Trees" },
  ],
  abuja: [
    { type: "Transport", icon: "Train" }, { type: "School", icon: "GraduationCap" },
    { type: "Restaurant", icon: "UtensilsCrossed" }, { type: "Park", icon: "Trees" },
  ],
  "port-harcourt": [
    { type: "Transport", icon: "Train" }, { type: "School", icon: "GraduationCap" },
    { type: "Restaurant", icon: "UtensilsCrossed" }, { type: "Park", icon: "Trees" },
  ],
  "new-york": [
    { type: "Subway", icon: "Train" }, { type: "School", icon: "GraduationCap" },
    { type: "Restaurant", icon: "UtensilsCrossed" }, { type: "Park", icon: "Trees" },
  ],
  "los-angeles": [
    { type: "Transit", icon: "Train" }, { type: "School", icon: "GraduationCap" },
    { type: "Restaurant", icon: "UtensilsCrossed" }, { type: "Park", icon: "Trees" },
  ],
  london: [
    { type: "Underground", icon: "Train" }, { type: "School", icon: "GraduationCap" },
    { type: "Restaurant", icon: "UtensilsCrossed" }, { type: "Park", icon: "Trees" },
  ],
  dubai: [
    { type: "Metro", icon: "Train" }, { type: "School", icon: "GraduationCap" },
    { type: "Restaurant", icon: "UtensilsCrossed" }, { type: "Park", icon: "Trees" },
  ],
  paris: [
    { type: "Métro", icon: "Train" }, { type: "School", icon: "GraduationCap" },
    { type: "Restaurant", icon: "UtensilsCrossed" }, { type: "Park", icon: "Trees" },
  ],
};

// ---------- Agents (16: 2 per city) ----------
const AGENTS_SEED = [
  // Lagos
  { slug: "adaeze-okonkwo", name: "Adaeze Okonkwo", title: "Head of Lagos Sales", city: "lagos",
    bio: "Adaeze has spent fourteen years curating exceptional homes across Ikoyi, Victoria Island and Lekki. A former private banking adviser, she is known for her discretion and an encyclopaedic knowledge of Lagos's prime postcodes.",
    phone: "+234 803 000 0001", email: "adaeze.okonkwo@haven.com", languages: ["English","Yoruba","Igbo"],
    specialisations: ["Ikoyi","Victoria Island","Penthouses"], yearsExperience: 14, totalSales: 218, avgSalePrice: 1200000 },
  { slug: "tunde-bakare", name: "Tunde Bakare", title: "Senior Sales Negotiator, Lagos", city: "lagos",
    bio: "Tunde brings a quietly rigorous approach to buying and selling across Lekki and the mainland. He has a particular talent for matching families with the right school districts and is a trusted guide for diaspora buyers relocating home.",
    phone: "+234 803 000 0002", email: "tunde.bakare@haven.com", languages: ["English","Yoruba"],
    specialisations: ["Family Homes","Lekki","New Developments"], yearsExperience: 9, totalSales: 142, avgSalePrice: 650000 },
  // Abuja
  { slug: "fatima-bello", name: "Fatima Bello", title: "Director, Abuja", city: "abuja",
    bio: "Fatima has closed over three hundred transactions from Maitama villas to Asokoro diplomatic residences. A native Abujan, she is fluent in the city's diplomatic and government buying process.",
    phone: "+234 803 000 0003", email: "fatima.bello@haven.com", languages: ["English","Hausa","French"],
    specialisations: ["Maitama","Asokoro","Diplomatic Residences"], yearsExperience: 16, totalSales: 312, avgSalePrice: 1400000 },
  { slug: "emeka-nwosu", name: "Emeka Nwosu", title: "Senior Agent, Abuja", city: "abuja",
    bio: "Emeka specialises in Abuja's premium developments, with a portfolio that spans architecturally significant conversions and new-build towers. He is a registered surveyor, giving clients an unusually sharp eye on title and value.",
    phone: "+234 803 000 0004", email: "emeka.nwosu@haven.com", languages: ["English","Igbo","Hausa"],
    specialisations: ["Wuse II","New Developments","Investment"], yearsExperience: 11, totalSales: 187, avgSalePrice: 850000 },
  // Port Harcourt
  { slug: "grace-pepple", name: "Grace Pepple", title: "Head of Port Harcourt", city: "port-harcourt",
    bio: "Grace leads Haven's Port Harcourt practice from our GRA office. She advises on acquisitions across GRA Phases 1-3 and is one of the few agents in the city fully versed in corporate executive relocations.",
    phone: "+234 803 000 0005", email: "grace.pepple@haven.com", languages: ["English","Igbo","Ikwerre"],
    specialisations: ["GRA Port Harcourt","Waterfront","Executive Relocation"], yearsExperience: 12, totalSales: 264, avgSalePrice: 580000 },
  { slug: "daniel-foster", name: "Daniel Foster", title: "Sales Director, Port Harcourt", city: "port-harcourt",
    bio: "Daniel has been a fixture of Port Harcourt's prime residential market for over a decade. He brings a measured, data-led approach to investment purchases and has advised on more than forty signature estate launches in the Niger Delta.",
    phone: "+234 803 000 0006", email: "daniel.foster@haven.com", languages: ["English","Pidgin","Igbo"],
    specialisations: ["Elena Riverside","Off-plan","Investment"], yearsExperience: 13, totalSales: 231, avgSalePrice: 420000 },
  // New York
  { slug: "sophia-marchetti", name: "Sophia Marchetti", title: "Director, New York", city: "new-york",
    bio: "Sophia has closed over three hundred transactions from Tribeca lofts to Upper East Side classics. A native New Yorker, she sits on the board of two co-ops and is fluent in the city's famously opaque buying process.",
    phone: "+1 212 555 0142", email: "sophia.marchetti@haven.com", languages: ["English","Italian","Portuguese"],
    specialisations: ["Manhattan Lofts","Pre-war Co-ops","Penthouses"], yearsExperience: 16, totalSales: 312, avgSalePrice: 4200000 },
  { slug: "marcus-chen", name: "Marcus Chen", title: "Senior Agent, New York", city: "new-york",
    bio: "Marcus specialises in downtown Manhattan, with a portfolio that spans architecturally significant conversions and new-build towers. He is a licensed architect, giving clients an unusually sharp eye on layout and value.",
    phone: "+1 212 555 0177", email: "marcus.chen@haven.com", languages: ["English","Mandarin","Cantonese"],
    specialisations: ["Tribeca Lofts","New Developments","Investment"], yearsExperience: 11, totalSales: 187, avgSalePrice: 3100000 },
  // Los Angeles
  { slug: "isabella-rossi", name: "Isabella Rossi", title: "Director, Los Angeles", city: "los-angeles",
    bio: "Isabella has spent fifteen years brokering the hills above Sunset — from architectural glass houses in the Bird Streets to compound estates in Beverly Hills. She is the go-to for entertainment-industry clients who value absolute discretion.",
    phone: "+1 310 555 0188", email: "isabella.rossi@haven.com", languages: ["English","Italian","Spanish"],
    specialisations: ["Beverly Hills","Hollywood Hills","Architectural"], yearsExperience: 15, totalSales: 246, avgSalePrice: 5800000 },
  { slug: "james-park", name: "James Park", title: "Senior Agent, Los Angeles", city: "los-angeles",
    bio: "James covers the Westside — from Malibu beachfront to Brentwood family estates. A former developer, he brings an unusually sharp read on renovation potential and entitlement risk.",
    phone: "+1 310 555 0192", email: "james.park@haven.com", languages: ["English","Korean"],
    specialisations: ["Malibu","Brentwood","Waterfront"], yearsExperience: 10, totalSales: 168, avgSalePrice: 3900000 },
  // London
  { slug: "olivia-hartwell", name: "Olivia Hartwell", title: "Head of London Sales", city: "london",
    bio: "Olivia has spent fourteen years curating exceptional homes across Mayfair, Belgravia and Notting Hill. A former Sotheby's specialist, she is known for her discretion and an encyclopaedic knowledge of London's prime postcodes.",
    phone: "+44 20 7946 0214", email: "olivia.hartwell@haven.com", languages: ["English","French","Italian"],
    specialisations: ["Mayfair","Knightsbridge","Penthouses"], yearsExperience: 14, totalSales: 218, avgSalePrice: 3450000 },
  { slug: "james-arden", name: "James Arden", title: "Senior Sales Negotiator, London", city: "london",
    bio: "James brings a quietly rigorous approach to buying and selling in West London. He has a particular talent for matching families with the right school catchments and is a trusted guide for international buyers relocating to the capital.",
    phone: "+44 20 7946 0218", email: "james.arden@haven.com", languages: ["English","Spanish"],
    specialisations: ["Family Homes","Notting Hill","New Developments"], yearsExperience: 9, totalSales: 142, avgSalePrice: 2150000 },
  // Dubai
  { slug: "aisha-al-mansoori", name: "Aisha Al Mansoori", title: "Head of Dubai", city: "dubai",
    bio: "Aisha leads Haven's Dubai practice from our DIFC office. She advises on both ready and off-plan acquisitions across Palm Jumeirah and Downtown, and is one of the few agents in the Emirate fully licensed to advise GCC and international buyers alike.",
    phone: "+971 4 555 0193", email: "aisha.almansoori@haven.com", languages: ["Arabic","English","French"],
    specialisations: ["Palm Jumeirah","Off-plan","Waterfront"], yearsExperience: 12, totalSales: 264, avgSalePrice: 2650000 },
  { slug: "omar-rasheed", name: "Omar Rasheed", title: "Sales Director, Dubai", city: "dubai",
    bio: "Omar has been a fixture of Dubai's prime residential market for over a decade. He brings a measured, data-led approach to off-plan investment and has advised on more than forty signature tower launches.",
    phone: "+971 4 555 0156", email: "omar.rasheed@haven.com", languages: ["Arabic","English","Hindi"],
    specialisations: ["Downtown Dubai","Off-plan","Investment"], yearsExperience: 13, totalSales: 231, avgSalePrice: 1980000 },
  // Paris
  { slug: "camille-dubois", name: "Camille Dubois", title: "Director, Paris", city: "paris",
    bio: "Camille has spent seventeen years brokering Haussmannian apartments and private hôtels particuliers across the 7th, 8th and 16th arrondissements. A former Notaire's clerk, she is unmatched on French conveyancing and title.",
    phone: "+33 1 55 00 01 42", email: "camille.dubois@haven.com", languages: ["French","English","Italian"],
    specialisations: ["8th Arrondissement","Haussmann","Hôtels Particuliers"], yearsExperience: 17, totalSales: 198, avgSalePrice: 3900000 },
  { slug: "luc-moreau", name: "Luc Moreau", title: "Senior Agent, Paris", city: "paris",
    bio: "Luc covers Le Marais and the emerging east — from loft conversions to contemporary pied-à-terres. He is the trusted first call for international buyers seeking a Parisian base.",
    phone: "+33 1 55 00 01 77", email: "luc.moreau@haven.com", languages: ["French","English","German"],
    specialisations: ["Le Marais","Pied-à-terre","Lofts"], yearsExperience: 11, totalSales: 156, avgSalePrice: 2100000 },
];

const AGENT_PHOTOS: Record<string, string> = {
  "adaeze-okonkwo": "https://images.pexels.com/photos/6311668/pexels-photo-6311668.jpeg",
  "tunde-bakare": "https://images.pexels.com/photos/4584664/pexels-photo-4584664.jpeg",
  "fatima-bello": "https://images.pexels.com/photos/34900676/pexels-photo-34900676.jpeg",
  "emeka-nwosu": "https://images.pexels.com/photos/36687795/pexels-photo-36687795.jpeg",
  "grace-pepple": "https://images.pexels.com/photos/11215202/pexels-photo-11215202.jpeg",
  "daniel-foster": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80",
  "sophia-marchetti": "https://images.pexels.com/photos/8558832/pexels-photo-8558832.jpeg",
  "marcus-chen": "https://images.pexels.com/photos/30976000/pexels-photo-30976000.jpeg",
  "isabella-rossi": "https://images.pexels.com/photos/20819288/pexels-photo-20819288.jpeg",
  "james-park": "https://images.pexels.com/photos/15014092/pexels-photo-15014092.jpeg",
  "olivia-hartwell": "https://images.pexels.com/photos/32222061/pexels-photo-32222061.jpeg",
  "james-arden": "https://images.pexels.com/photos/12311420/pexels-photo-12311420.jpeg",
  "aisha-al-mansoori": "https://images.pexels.com/photos/9587160/pexels-photo-9587160.jpeg",
  "omar-rasheed": "https://images.pexels.com/photos/14267043/pexels-photo-14267043.jpeg",
  "camille-dubois": "https://images.pexels.com/photos/30049747/pexels-photo-30049747.jpeg",
  "luc-moreau": "https://images.pexels.com/photos/33345085/pexels-photo-33345085.jpeg",
};

// ---------- Neighbourhoods ----------
const NEIGHBOURHOODS_SEED = [
  // Lagos
  { slug: "ikoyi", name: "Ikoyi", city: "lagos", avgPricePerSqft: 850, priceTrendPct: 6, trendUp: true, walkScore: 78,
    transportLinks: ["Third Mainland Bridge","Lekki-Ikoyi Link Bridge","Falomo"],
    description: "Ikoyi is Lagos's most established prestige address — a quiet grid of leafy streets, diplomatic missions and colonial-era bungalows on the Lagos Lagoon. It remains the city's most consistently resilient prime market.",
    localGuide: { eating: "The Yellow Chilli, Bottles, Hard Rock Cafe.", shopping: "Ikoyi boutique strip, Palmgrove retail.", schools: "Lagos Preparatory School, Children's International School.", parks: "Ikoyi Club 1938, lagoon front." } },
  { slug: "lekki", name: "Lekki", city: "lagos", avgPricePerSqft: 520, priceTrendPct: 9, trendUp: true, walkScore: 64,
    transportLinks: ["Lekki-Epe Expressway","Admiralty Way","Lekki Phase 1 Gate"],
    description: "Lekki is the engine of Lagos's new-money growth — a corridor of gated estates, waterfront developments and the city's most ambitious new-build towers stretching from Phase 1 to Ajah.",
    localGuide: { eating: "Sailor's Lounge, Rovingheights, Native.", shopping: "Lekki Phase 1 retail, The Palms Mall.", schools: "Lekki British School, Greenwood House.", parks: "Lekki Conservation Centre, Lekki Leisure Lake." } },
  { slug: "victoria-island", name: "Victoria Island", city: "lagos", avgPricePerSqft: 780, priceTrendPct: 5, trendUp: true, walkScore: 82,
    transportLinks: ["Adeola Odeku","Akin Adesola","Bonny Camp"],
    description: "Victoria Island is Lagos's commercial and diplomatic heart — a grid of corporate towers, embassies and high-rise residences between the lagoon and the Atlantic ocean front.",
    localGuide: { eating: "Terra Kulture, Bogobiri, The Patrice.", shopping: "Mega Plaza, The Palms Oniru.", schools: "Ecole Francaise, Aunty Ayo International.", parks: "Muri Okunola Park, Oniru Beach." } },
  // Abuja
  { slug: "maitama", name: "Maitama", city: "abuja", avgPricePerSqft: 690, priceTrendPct: 4, trendUp: true, walkScore: 72,
    transportLinks: ["Murtala Mohammed Expressway","Shehu Shagari Way","IBB Way"],
    description: "Maitama is Abuja's most exclusive district — a serene grid of ambassadorial residences, ministerial villas and the city's most expensive private homes, all within minutes of the Three Arms Zone.",
    localGuide: { eating: "BluCabana, Salt Restaurant, Wakkis.", shopping: "Maitama Shopping Complex, Ceddi Plaza.", schools: "Loyola Jesuit shuttle, Regent School.", parks: "Millennium Park, Maitama Park." } },
  { slug: "asokoro", name: "Asokoro", city: "abuja", avgPricePerSqft: 560, priceTrendPct: 7, trendUp: true, walkScore: 70,
    transportLinks: ["Yakubu Gowon Crescent","Aso Drive","Nnamdi Azikiwe Expressway"],
    description: "Asokoro is Abuja's diplomatic quarter — a leafy, elevated district of embassies, international schools and architecturally significant homes overlooking the city's central plateau.",
    localGuide: { eating: "Nkoyo, The Zenith, Bungalow.", shopping: "Asokoro Shopping Mall, NEXT Cash & Carry.", schools: "American International School, ICS.", parks: "Aso Rock vista, Millennium Park extension." } },
  // Port Harcourt
  { slug: "gra-port-harcourt", name: "GRA Port Harcourt", city: "port-harcourt", avgPricePerSqft: 420, priceTrendPct: 5, trendUp: true, walkScore: 68,
    transportLinks: ["GRA Phase 1-3 Roads","Abacha Road","Ikwerre Road"],
    description: "GRA Port Harcourt is the city's premier residential district — three phases of spacious plots, executive homes and oil-company housing, anchored by the Port Harcourt Golf Club.",
    localGuide: { eating: "Casa de Pedro, Genesis Restaurant.", shopping: "GRA Shopping Centre, Polo Mall.", schools: "Bereton Montessori, Jephthah Comprehensive.", parks: "Port Harcourt Golf Club, GRA greens." } },
  // New York
  { slug: "upper-east-side", name: "Upper East Side", city: "new-york", avgPricePerSqft: 2100, priceTrendPct: 3, trendUp: true, walkScore: 97,
    transportLinks: ["4/5/6 Lex Line","Q Second Ave","F 63rd St"],
    description: "The Upper East Side is Manhattan at its most composed — pre-war cooperatives along Fifth and Park, museum-mile culture, and a riverfront esplanade that turns gold at sundown.",
    localGuide: { eating: "Daniel, Cafe Boulud, J.G. Melon.", shopping: "Madison Avenue flagships, Hermès to The Row.", schools: "Spence, Chapin, Brearley.", parks: "Central Park, Carl Schurz Park." } },
  { slug: "tribeca", name: "Tribeca", city: "new-york", avgPricePerSqft: 2950, priceTrendPct: 6, trendUp: true, walkScore: 99,
    transportLinks: ["1/2/3 Chambers","A/C/E Canal","N/Q/R Cortlandt"],
    description: "Tribeca's cast-iron warehouses set the template for downtown loft living. Today it is the most expensive zip code in Manhattan — a quiet, family-friendly grid of cobblestones and contemporary towers.",
    localGuide: { eating: "Locanda Verde, Bouley at Home, The Odeon.", shopping: "J.Crew Liquor Store, Steven Alan, MARNI.", schools: "PS 234, PS 150, York Prep.", parks: "Washington Market Park, Hudson River Park." } },
  // Los Angeles
  { slug: "beverly-hills", name: "Beverly Hills", city: "los-angeles", avgPricePerSqft: 1850, priceTrendPct: 4, trendUp: true, walkScore: 71,
    transportLinks: ["Sunset Boulevard","Rodeo Drive","Wilshire Boulevard"],
    description: "Beverly Hills needs no introduction — a city-within-a-city of manicured estates, gated compounds and the world's most famous shopping street, all policed by its own independent force.",
    localGuide: { eating: "Spago, Matsuhisa, The Beverly Hills Hotel.", shopping: "Rodeo Drive, Two Rodeo, Brighton Way.", schools: "Beverly Hills Unified, Harvard-Westlake shuttle.", parks: "Beverly Gardens Park, Roxbury Park." } },
  { slug: "malibu", name: "Malibu", city: "los-angeles", avgPricePerSqft: 1620, priceTrendPct: 8, trendUp: true, walkScore: 48,
    transportLinks: ["Pacific Coast Highway","Malibu Canyon Road","Kanan-Dume Road"],
    description: "Malibu is twenty-one miles of Pacific coastline — from Carbon Beach's billionaire row to Point Dume's bluff-top estates. It is the most private of LA's prestige markets.",
    localGuide: { eating: "Nobu Malibu, Georgie, The Surfrider.", shopping: "Malibu Country Mart, Cross Creek.", schools: "Malibu High, Webster Elementary.", parks: "Zuma Beach, El Matador, Point Dume." } },
  { slug: "hollywood-hills", name: "Hollywood Hills", city: "los-angeles", avgPricePerSqft: 1240, priceTrendPct: 7, trendUp: true, walkScore: 52,
    transportLinks: ["Mulholland Drive","Laurel Canyon","Sunset Boulevard"],
    description: "The Hollywood Hills are LA's architectural showcase — mid-century glass houses and contemporary cantilevers perched above the basin, with jetliner views from the ocean to downtown.",
    localGuide: { eating: "Yamashiro, Musso & Frank, Pace.", shopping: "Sunset Plaza, Hollywood & Highland.", schools: "Lycée International, Los Feliz STEMM.", parks: "Runyon Canyon, Griffith Park." } },
  // London
  { slug: "mayfair", name: "Mayfair", city: "london", avgPricePerSqft: 3200, priceTrendPct: 4, trendUp: true, walkScore: 98,
    transportLinks: ["Bond Street","Green Park","Marble Arch"],
    description: "Mayfair remains the grand address of London — a grid of garden squares, members' clubs and discreet townhouses between Hyde Park and Soho. It is the capital's most consistently resilient prime market.",
    localGuide: { eating: "Sketch, The Connaught, Park Chinois.", shopping: "Mount Street boutiques, Old Bond Street.", schools: "Wetherby, Eaton Square Mayfair.", parks: "Hyde Park, Green Park, Mount Street Gardens." } },
  { slug: "notting-hill", name: "Notting Hill", city: "london", avgPricePerSqft: 1850, priceTrendPct: 2, trendUp: true, walkScore: 94,
    transportLinks: ["Notting Hill Gate","Ladbroke Grove","Westbourne Park"],
    description: "Notting Hill pairs pastel stucco terraces with one of London's best Sunday markets. Westbourne Grove and Ladbroke Square give the neighbourhood its village feel, minutes from the West End.",
    localGuide: { eating: "The Ledbury, Core by Clare Smyth, Ottolenghi.", shopping: "Portobello Road antiques, Aimé Leon Dore.", schools: "Pembridge Hall, Fox Primary, Thomas's.", parks: "Holland Park, Kensington Gardens." } },
  // Dubai
  { slug: "palm-jumeirah", name: "Palm Jumeirah", city: "dubai", avgPricePerSqft: 980, priceTrendPct: 11, trendUp: true, walkScore: 72,
    transportLinks: ["Palm Monorail","Sheikh Zayed Road","Al Sufouh Tram"],
    description: "The Palm is Dubai's signature address — a man-made archipelago of frond villas and signature towers, all opening onto private beach and uninterrupted sea views toward the Burj Al Arab.",
    localGuide: { eating: "Nobu, STAY by Yannick Alléno, The Beach House.", shopping: "Nakheel Mall, The Pointe promenade.", schools: "Dubai College, Regent International.", parks: "Palm West Beach, Al Ittihad Park." } },
  { slug: "downtown-dubai", name: "Downtown Dubai", city: "dubai", avgPricePerSqft: 760, priceTrendPct: 8, trendUp: true, walkScore: 88,
    transportLinks: ["Burj Khalifa/Dubai Mall Metro","Financial Centre Rd"],
    description: "Downtown Dubai is the city's gravitational centre — the Burj Khalifa, Dubai Mall and the Opera District, ringed by high-rise residences that frame the world's tallest skyline.",
    localGuide: { eating: "Armani/Ristorante, Thiptara, La Petite Maison.", shopping: "Dubai Mall, Souk Al Bahar.", schools: "Jumeirah International Nursery, Horizon School.", parks: "Burj Park, Dubai Garden Glow." } },
  // Paris
  { slug: "8e-arrondissement", name: "8th Arrondissement", city: "paris", avgPricePerSqft: 2400, priceTrendPct: 3, trendUp: true, walkScore: 99,
    transportLinks: ["Métro Line 1","Métro Line 8","RER A"],
    description: "The 8th is Paris at its most prestigious — the Champs-Élysées, the Madeleine and the golden triangle of Avenue Montaigne, all Haussmannian stone and diplomatic quiet.",
    localGuide: { eating: "Alain Ducasse, L'Abeille, Le Bristol.", shopping: "Avenue Montaigne, Rue Saint-Honoré.", schools: "École Bilingue, Jeannine Manuel.", parks: "Parc Monceau, Jardins des Champs-Élysées." } },
  { slug: "le-marais", name: "Le Marais", city: "paris", avgPricePerSqft: 1650, priceTrendPct: 6, trendUp: true, walkScore: 100,
    transportLinks: ["Métro Line 1","Métro Line 8","Métro Line 11"],
    description: "Le Marais is the historic heart of fashionable Paris — 17th-century hôtels particuliers converted into lofts, galleries and the city's best independent shopping, from the Place des Vosges to the Rue de Bretagne.",
    localGuide: { eating: "Septime, Breizh Café, Chez Janou.", shopping: "Merci, Broken English, Rue Charlot.", schools: "École Massillon, Bilingue International.", parks: "Place des Vosges, Square du Temple." } },
];

// ---------- Property title + description generators ----------// ---------- Property title + description generators ----------
const LAGOS_TITLES = [
  "Lagoon-View Apartment on Gerard Road", "Detached Villa in Ikoyi",
  "Penthouse above Bourdillon Road", "Townhouse with Mews, Ikoyi",
  "Serviced Residence at The Haven Towers", "Duplex on Admiralty Way",
  "Garden Apartment, Lekki Phase 1", "Corner Residence, Victoria Island",
  "Waterfront Villa, Lekki Phase 1", "Sky Home, Oniru",
];
const ABUJA_TITLES = [
  "Ambassadorial Villa, Maitama", "Ministerial Residence, Asokoro",
  "Full-floor Penthouse, Wuse II", "Corner Residence at The Oaks",
  "Detached House, Ministers' Hill", "Diplomatic Quarters Duplex",
  "Sun-bathed Apartment, Maitama", "Aerie at The Aso Residences",
  "Garden Villa, Asokoro", "Whitewashed Home, Ministers' Hill",
];
const PH_TITLES = [
  "Executive Villa, GRA Phase 2", "Signature Residence, Elena Riverside",
  "Waterfront Penthouse, GRA Phase 1", "Corner Residence at The Portico",
  "Detached Villa, GRA Phase 3", "Garden Townhouse, GRA Phase 1",
  "Marina View Residence, GRA", "Full-floor Apartment, The Portico",
  "Private Pool Villa, Elena Riverside", "Sky Home, GRA Phase 2",
];
const NY_TITLES = [
  "Tribeca Cast-Iron Loft", "Pre-war Cooperative on Park Avenue",
  "Full-floor Penthouse, Greenwich Street", "Corner Residence at 15 CPW",
  "Loft Conversion, Hudson Square", "Madison Avenue Classic Six",
  "Sun-bathed Loft on Watts Street", "Aerie at 56 Leonard",
  "Brownstone on West 88th", "Whitewashed Loft, Franklin Street",
];
const LA_TITLES = [
  "Glass House in the Bird Streets", "Compound Estate, Beverly Hills",
  "Beachfront Villa, Carbon Beach", "Architectural on Sunset Strip",
  "Bluff-top Estate, Point Dume", "Mid-century in the Hollywood Hills",
  "Cantilevered Home, Outpost Estates", "Tuscan Villa, Beverly Park",
  "Ocean-view Duplex, Malibu", "Garden Bungalow, Brentwood",
];
const LONDON_TITLES = [
  "Garden Apartment on Mount Street", "Stucco Terrace off Ladbroke Square",
  "Penthouse above Park Lane", "Mayfair Townhouse with Mews",
  "Converted Ladbroke Estate Flat", "Duplex on Westbourne Grove",
  "Lateral Apartment in Georgian Block", "Serviced Residence at The Breville",
  "Cottage on Stanhope Mews", "Corner Apartment, Hyde Park Estates",
];
const DUBAI_TITLES = [
  "Signature Villa, Frond M", "Sky Residence, Burj Khalifa",
  "Beachfront Penthouse, Palm Tower", "Canal-facing Apartment, Bluewaters",
  "Sub-penthouse at Six Senses Residences", "Garden Villa, Frond K",
  "Marina View Residence, Bluewaters", "Full-floor Apartment, Address Sky View",
  "Private Pool Villa, Palm East", "Opera District Sky Home",
];
const PARIS_TITLES = [
  "Haussmannian Apartment, Avenue Montaigne", "Hôtel Particulier, 7th Arrondissement",
  "Pied-à-terre near Place des Vosges", "Loft Conversion, Rue Charlot",
  "Penthouse with Terrace, Avenue Foch", "Classic Six, Boulevard Haussmann",
  "Atelier in Le Marais", "Stone Townhouse, 16th Arrondissement",
  "Garden Apartment, Rue de Rivoli", "Sky Loft, La Défense",
];

const CITY_TITLES: Record<string, string[]> = {
  lagos: LAGOS_TITLES, abuja: ABUJA_TITLES, "port-harcourt": PH_TITLES,
  "new-york": NY_TITLES, "los-angeles": LA_TITLES, london: LONDON_TITLES,
  dubai: DUBAI_TITLES, paris: PARIS_TITLES,
};

function genDescription(
  title: string, city: string, neigh: string, beds: number, sqft: number, propertyType: string
): string {
  const cityLine: Record<string, string> = {
    lagos: "in the heart of Lagos's most prestigious residential belt",
    abuja: "in one of Abuja's most sought-after diplomatic enclaves",
    "port-harcourt": "in Port Harcourt's most coveted residential district",
    "new-york": "in one of Manhattan's most sought-after enclaves",
    "los-angeles": "above the Los Angeles basin",
    london: "in the heart of prime central London",
    dubai: "in Dubai's most coveted waterfront district",
    paris: "in the most prestigious quarter of Paris",
  };
  const cityText = cityLine[city] ?? "in a sought-after residential district";
  return `Set ${cityText}, this exceptional ${beds}-bedroom ${propertyType} in ${neigh} spans approximately ${sqft.toLocaleString()} sq ft of considered, architect-designed space. The reception rooms enjoy generous proportions and natural light throughout, with carefully retained detailing sitting alongside a fully reformed specification.\n\nThe principal suite is a genuinely private retreat, while the additional bedrooms are all doubles with en-suite or dedicated bathroom access. A bespoke kitchen sits at the heart of the home, opening to a relaxed dining area and, in turn, to a reception room oriented for both formal entertaining and family life.\n\nResidents benefit from 24-hour security, secure parking and direct access to the neighbourhood's celebrated restaurants, parks and transport links. This is a rare opportunity to acquire a turnkey residence in one of the world's most resilient property markets.`;
}

function genImages(propertyType: string): string[] {
  const interiors = pick(INTERIOR_IMAGES, 4);
  const exterior = rand(EXTERIOR_IMAGES);
  return [exterior, ...interiors];
}

function genAmenities(city: string): {
  type: string; name: string; distance: string; icon: string;
}[] {
  const templates = AMENITY_TEMPLATES[city] ?? AMENITY_TEMPLATES.lagos;
  const namesByType: Record<string, Record<string, string[]>> = {
    lagos: {
      Transport: ["Third Mainland Bridge","Lekki-Ikoyi Link Bridge","Falomo Bridge"],
      School: ["Lagos Preparatory School","Children's International School","Lekki British"],
      Restaurant: ["The Yellow Chilli","Bottles","Sailor's Lounge"],
      Park: ["Lekki Conservation Centre","Muri Okunola Park","Oniru Beach"],
    },
    abuja: {
      Transport: ["Shehu Shagari Way","IBB Way","Murtala Mohammed Expressway"],
      School: ["Loyola Jesuit","Regent School","American International School"],
      Restaurant: ["BluCabana","Salt Restaurant","Wakkis"],
      Park: ["Millennium Park","Maitama Park","Aso Rock vista"],
    },
    "port-harcourt": {
      Transport: ["Abacha Road","Ikwerre Road","GRA Phase 1-3 Roads"],
      School: ["Bereton Montessori","Jephthah Comprehensive","Tantua"],
      Restaurant: ["Casa de Pedro","Genesis Restaurant","Le Méridien"],
      Park: ["Port Harcourt Golf Club","GRA greens","Isaac Boro Park"],
    },
    "new-york": {
      Subway: ["Lex Line 4/5/6","Second Ave Q","Canal A/C/E"],
      School: ["PS 234","Spence","Chapin"],
      Restaurant: ["Daniel","Locanda Verde","The Odeon"],
      Park: ["Central Park","Washington Market Park","Hudson River Park"],
    },
    "los-angeles": {
      Transit: ["Sunset Boulevard","Santa Monica Blvd","Pacific Coast Highway"],
      School: ["Harvard-Westlake","Crossroads","Brentwood School"],
      Restaurant: ["Nobu Malibu","Spago","The Beverly Hills Hotel"],
      Park: ["Runyon Canyon","Griffith Park","Zuma Beach"],
    },
    london: {
      Underground: ["Bond Street","Green Park","Notting Hill Gate"],
      School: ["Wetherby","Fox Primary","Eaton Square"],
      Restaurant: ["The Connaught","Sketch","Core by Clare Smyth"],
      Park: ["Hyde Park","Green Park","Holland Park"],
    },
    dubai: {
      Metro: ["Burj Khalifa Station","Dubai Mall Station","Emirates Towers"],
      School: ["Dubai College","Regent International","Horizon School"],
      Restaurant: ["Armani/Ristorante","Nobu","Thiptara"],
      Park: ["Burj Park","Palm West Beach","Al Ittihad Park"],
    },
    paris: {
      "Métro": ["Line 1","Line 8","RER A"],
      School: ["École Massillon","Jeannine Manuel","École Bilingue"],
      Restaurant: ["Alain Ducasse","L'Abeille","Le Bristol"],
      Park: ["Parc Monceau","Jardins des Champs-Élysées","Place des Vosges"],
    },
  };
  const names = namesByType[city] ?? namesByType.lagos;
  const unit = city === "lagos" || city === "abuja" || city === "port-harcourt" ? "km" : "mi";
  return templates.map((t) => ({
    type: t.type,
    name: rand(names[t.type] ?? ["Local"]),
    distance: `${(Math.random() * (unit === "km" ? 2.5 : 0.9) + 0.1).toFixed(1)} ${unit}`,
    icon: t.icon,
  }));
}

// ---------- Property generator ----------
function genProperties(agents: { id: string; slug: string; city: string }[]) {
  const props: any[] = [];
  const cities: { city: string; neigh: { slug: string; name: string }[] }[] = [
    { city: "lagos", neigh: [
      { slug: "ikoyi", name: "Ikoyi" }, { slug: "lekki", name: "Lekki" },
      { slug: "victoria-island", name: "Victoria Island" },
    ]},
    { city: "abuja", neigh: [
      { slug: "maitama", name: "Maitama" }, { slug: "asokoro", name: "Asokoro" },
    ]},
    { city: "port-harcourt", neigh: [
      { slug: "gra-port-harcourt", name: "GRA Port Harcourt" },
    ]},
    { city: "new-york", neigh: [
      { slug: "upper-east-side", name: "Upper East Side" },
      { slug: "tribeca", name: "Tribeca" },
    ]},
    { city: "los-angeles", neigh: [
      { slug: "beverly-hills", name: "Beverly Hills" },
      { slug: "malibu", name: "Malibu" },
      { slug: "hollywood-hills", name: "Hollywood Hills" },
    ]},
    { city: "london", neigh: [
      { slug: "mayfair", name: "Mayfair" },
      { slug: "notting-hill", name: "Notting Hill" },
    ]},
    { city: "dubai", neigh: [
      { slug: "palm-jumeirah", name: "Palm Jumeirah" },
      { slug: "downtown-dubai", name: "Downtown Dubai" },
    ]},
    { city: "paris", neigh: [
      { slug: "8e-arrondissement", name: "8th Arrondissement" },
      { slug: "le-marais", name: "Le Marais" },
    ]},
  ];

  // Prices in USD (base currency)
  const priceRanges: Record<string, [number, number]> = {
    lagos: [120000, 5000000],
    abuja: [180000, 4000000],
    "port-harcourt": [90000, 2000000],
    "new-york": [800000, 25000000],
    "los-angeles": [700000, 20000000],
    london: [600000, 20000000],
    dubai: [300000, 8000000],
    paris: [500000, 15000000],
  };

  const types: ("buy" | "rent" | "new-development")[] = [
    "buy", "buy", "buy", "rent", "rent", "new-development",
  ];
  const propTypes = ["apartment", "house", "villa", "penthouse", "studio", "townhouse", "commercial"];

  let counter = 0;
  for (const c of cities) {
    const cityAgents = agents.filter((a) => a.city === c.city);
    if (!cityAgents.length) continue;
    const [minP, maxP] = priceRanges[c.city];
    const perCity = 8; // 8 per city × 8 cities = 64 properties
    for (let i = 0; i < perCity; i++) {
      const neigh = rand(c.neigh);
      const agent = rand(cityAgents);
      const type = rand(types);
      const propertyType =
        type === "new-development"
          ? rand(["apartment", "penthouse", "villa"])
          : rand(propTypes);
      const beds = propertyType === "commercial" ? 0 : randInt(1, 5);
      const baths = propertyType === "commercial" ? randInt(1, 3) : Math.min(beds + randInt(0, 1), 6);
      const sqft =
        propertyType === "studio" ? randInt(450, 700)
        : propertyType === "penthouse" ? randInt(2200, 6500)
        : propertyType === "commercial" ? randInt(1500, 8000)
        : propertyType === "villa" || propertyType === "house" ? randInt(2500, 6000)
        : randInt(700, 3200);
      let price: number;
      if (type === "rent") {
        price =
          c.city === "new-york" || c.city === "los-angeles" ? randInt(4500, 22000)
          : c.city === "london" || c.city === "paris" ? randInt(3500, 18000)
          : c.city === "dubai" ? randInt(3000, 16000)
          : randInt(1500, 12000);
      } else {
        price = randInt(minP, maxP);
      }
      const titlePool = CITY_TITLES[c.city] ?? LAGOS_TITLES;
      const baseTitle = titlePool[i % titlePool.length].trim();
      const title = `${baseTitle}, ${neigh.name}`;
      const slug = `${slugify(baseTitle)}-${neigh.slug}-${c.city}-${counter + 1}`;
      const images = genImages(propertyType);
      const features = pick(FEATURE_POOL, randInt(5, 8));
      const amenities = genAmenities(c.city);
      const listedDaysAgo = randInt(0, 60);
      const listedAt = new Date(Date.now() - listedDaysAgo * 86400000);
      const isFeatured = i < 1 ? 1 : 0; // 1 featured per city

      const devStatus =
        type === "new-development"
          ? rand(["coming-soon", "selling-now", "selling-now"]) : null;
      const developer =
        type === "new-development"
          ? rand(["Haven Developments", "Cooperative Homes", "Meridian Estates", "Lattice Living", "Grenadines Homes"])
          : null;
      const percentSold =
        type === "new-development"
          ? devStatus === "sold-out" ? 100
          : devStatus === "coming-soon" ? 0
          : randInt(20, 80) : null;

      props.push({
        slug, title,
        description: genDescription(baseTitle, c.city, neigh.name, beds, sqft, propertyType),
        price: Math.round(price), currency: "USD",
        type, propertyType, city: c.city,
        neighbourhood: neigh.slug, neighbourhoodName: neigh.name,
        address: `${randInt(1, 220)} ${rand([
          "Bourdillon Road", "Gerard Road", "Admiralty Way", "Adeola Odeku",
          "Akin Adesola", "Maitama Street", "Shehu Shagari Way", "Yakubu Gowon Crescent",
          "Park Avenue", "Madison Avenue", "Greene Street", "Franklin Street",
          "Sunset Boulevard", "Rodeo Drive", "Pacific Coast Highway", "Mulholland Drive",
          "Park Lane", "Mount Street", "Ladbroke Square", "Bond Street",
          "Palm Crescent", "Burj Khalifa Boulevard", "Sky View Drive",
          "Avenue Montaigne", "Rue Saint-Honoré", "Place des Vosges", "Boulevard Haussmann",
        ])}, ${neigh.name}`,
        beds, baths, sqft,
        floor: propertyType === "house" || propertyType === "villa" ? null : randInt(1, 25),
        totalFloors: propertyType === "house" || propertyType === "villa" ? null : randInt(4, 30),
        furnished: rand([1, 1, 0, 0, 1]),
        parking: rand([1, 1, 1, 0]),
        garden: propertyType === "house" || propertyType === "villa" ? 1 : rand([1, 0, 0, 0]),
        petFriendly: rand([1, 1, 0]),
        newBuild: type === "new-development" ? 1 : rand([1, 0, 0, 0, 0]),
        images: JSON.stringify(images),
        floorplan: images[1],
        features: JSON.stringify(features),
        nearbyAmenities: JSON.stringify(amenities),
        agentId: agent.id, isFeatured,
        viewCount: randInt(40, 2400),
        listedAt,
        status: rand(["active", "active", "active", "under-offer"]),
        devStatus, developer, percentSold,
        completionDate:
          type === "new-development"
            ? new Date(Date.now() + randInt(180, 900) * 86400000).toISOString().split("T")[0]
            : null,
        paymentPlan:
          type === "new-development"
            ? JSON.stringify([
                { stage: "Reservation", percent: 10, due: "On reservation" },
                { stage: "Foundation", percent: 20, due: "Within 60 days" },
                { stage: "Superstructure", percent: 40, due: "Within 12 months" },
                { stage: "Handover", percent: 30, due: "On completion" },
              ])
            : null,
      });
      counter++;
    }
  }
  return props;
}

// ---------- Blog posts ----------
const BLOG_SEED = [
  { slug: "global-prime-market-outlook-2025", title: "Global Prime Markets in 2025: A Measured Recovery",
    excerpt: "From Lagos to Paris, the world's prime postcodes are quietly outperforming expectations. We examine what's driving the recovery across our eight cities.",
    category: "Market News", author: "Olivia Hartwell", authorRole: "Head of London Sales", readTimeMins: 7, tags: ["Global","Market"] },
  { slug: "buying-in-ikoyi-what-to-look-for", title: "Buying in Ikoyi: What to Look For Beyond the Facade",
    excerpt: "Ikoyi remains Lagos's most established prestige address. Here is our guide to identifying value, spotting title pitfalls, and negotiating in a closed-market enclave.",
    category: "Buying Guides", author: "Adaeze Okonkwo", authorRole: "Head of Lagos Sales", readTimeMins: 9, tags: ["Lagos","Ikoyi","Buying"] },
  { slug: "tribeca-loft-buying-guide", title: "Buying a Tribeca Loft: What to Look For Beyond the Cast-Iron Facade",
    excerpt: "Tribeca lofts are the archetype of downtown Manhattan living. Here is our guide to identifying value, spotting structural pitfalls, and negotiating in a co-op market.",
    category: "Buying Guides", author: "Marcus Chen", authorRole: "Senior Agent, New York", readTimeMins: 9, tags: ["New York","Tribeca","Lofts"] },
  { slug: "beverly-hills-compound-guide", title: "Buying a Beverly Hills Compound: Privacy, Paper and Price",
    excerpt: "Beverly Hills compounds are their own asset class. Our guide to navigating gated estates, privacy hedging and the famously discreet off-market trade.",
    category: "Buying Guides", author: "Isabella Rossi", authorRole: "Director, Los Angeles", readTimeMins: 10, tags: ["Los Angeles","Beverly Hills"] },
  { slug: "off-plan-investment-dubai-2025", title: "Off-Plan in Dubai: A Rational Framework for 2025 Investors",
    excerpt: "Dubai's off-plan market is offering some of the most attractive payment plans in a decade. We set out a framework for evaluating developer, location and exit.",
    category: "Investment Advice", author: "Omar Rasheed", authorRole: "Sales Director, Dubai", readTimeMins: 10, tags: ["Dubai","Off-plan","Investment"] },
  { slug: "haussmannian-apartments-explained", title: "Haussmannian Apartments, Explained",
    excerpt: "The Parisian Haussmannian is the most characterful apartment type in Europe. Here is how to navigate copropriété, façade rules and notaire conveyancing.",
    category: "Buying Guides", author: "Camille Dubois", authorRole: "Director, Paris", readTimeMins: 11, tags: ["Paris","Haussmann"] },
  { slug: "diaspora-buyers-nigeria-property-rulebook", title: "Diaspora Buyers and Nigerian Property: The 2025 Rulebook",
    excerpt: "Governor's consent, Omonile risk, repatriation rules — the framework for diaspora buyers of Nigerian property has shifted. We summarise the current regime.",
    category: "Investment Advice", author: "Adaeze Okonkwo", authorRole: "Head of Lagos Sales", readTimeMins: 9, tags: ["Nigeria","Diaspora","Legal"] },
  { slug: "designing-for-lagos-climate", title: "Designing for the Lagos Climate: Interior Choices That Last",
    excerpt: "Humidity, dust and power reliability shape every interior decision in Lagos. Our design team shares the materials, finishes and layouts that stand the test of time.",
    category: "Interior Inspiration", author: "Grace Pepple", authorRole: "Head of Port Harcourt", readTimeMins: 7, tags: ["Lagos","Design","Interiors"] },
  { slug: "mayfair-vs-notting-hill", title: "Mayfair vs Notting Hill: Where Should You Buy in London?",
    excerpt: "Two of London's most recognisable prime postcodes, two very different propositions. We compare capital growth, rental yields and lifestyle trade-offs.",
    category: "Market News", author: "Olivia Hartwell", authorRole: "Head of London Sales", readTimeMins: 8, tags: ["London","Comparison"] },
];

const BLOG_THUMBS = [
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80",
  "https://images.unsplash.com/photo-1543716091-a840c05249ec?w=1200&q=80",
  "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&q=80",
  "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80",
  "https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1200&q=80",
  "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1200&q=80",
  "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200&q=80",
  "https://images.unsplash.com/photo-1448630360428-65456885c650?w=1200&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80",
];

function genBlogBody(title: string): string {
  return [
    `${title} is a question we are asked more than any other at Haven. The answer, as is so often the case in prime property, is that it depends — on your time horizon, your use case, and the kind of value you are looking for.`,
    `The first principle is to separate noise from signal. Headline indices rarely reflect the specific postcodes, building types or price bands our clients are buying into. A 2% move in the broader market can mask a 12% move in a specific micro-market. This is why our advice begins with granular, neighbourhood-level data rather than national averages.`,
    `The second principle is to understand the structural drivers. In London, it is the chronic undersupply of genuinely prime stock. In New York, it is the irreducible friction of the co-op system. In Dubai, it is the maturation of the off-plan market. In Lagos, it is the diaspora-driven demand for prime Ikoyi and Lekki. Each of these dynamics shapes pricing in ways that are not always obvious from the outside.`,
    `The third principle — and the one most often overlooked — is that the best purchase is the one you would be happy to own for a decade, regardless of short-term market conditions. The transaction costs of prime property mean that speculative timing is rarely rewarded. What is rewarded is patience, quality of stock, and a clear-eyed view of the neighbourhood's long-term trajectory.`,
    `If you are considering a purchase in any of our eight cities, our advice is to begin with the neighbourhood, not the building. The right street, square or frond will outperform the right apartment in the wrong location almost every time. We are always happy to talk through the specifics of your situation — there is no substitute for a conversation.`,
  ].join("\n\n");
}

// ---------- FAQs (48: 8 per category × 6 categories) ----------
const FAQ_CATEGORIES = [
  "Buying", "Renting", "New Developments", "Mortgages", "Diaspora Buyers", "Working with Haven",
];

function genFaqs(): { category: string; question: string; answer: string }[] {
  const sets: Record<string, [string, string][]> = {
    Buying: [
      ["What is the process for buying a property in Lagos?",
        "Buying in Lagos typically follows: making an offer, signing an agreement, conducting title verification at the Lands Bureau, and obtaining Governor's Consent. The whole process usually takes eight to twelve weeks. Haven introduces you to vetted legal partners who specialise in prime property and manage the process end-to-end."],
      ["What is the difference between a Certificate of Occupancy and Governor's Consent?",
        "A Certificate of Occupancy (C of O) is the original title issued by the government for a property. Governor's Consent is the subsequent approval required each time the property changes hands. Both are essential for a clean, marketable title. We advise buyers on title status before any offer is made."],
      ["What are closing costs in New York?",
        "Buyers in New York should budget approximately 1.5% to 4% of the purchase price in closing costs, depending on whether the property is a co-op or condo and whether it is over $1m (which triggers the mansion tax). Costs include title insurance, mansion tax, recording fees and, for condos, NY State transfer taxes paid by the buyer where the sponsor is the seller."],
      ["What is a co-op board package?",
        "In a New York co-op, buyers must submit a detailed financial package and be interviewed by the building's board of directors before the purchase is approved. Boards evaluate net worth, debt-to-income ratios, post-closing liquidity and personal fit. The process is famously rigorous; Haven prepares every client's package personally and rehearses the board interview with them."],
      ["What is the conveyancing process in London?",
        "In England and Wales, conveyancing is carried out by a solicitor. The process: offer accepted, solicitors instructed, searches and enquiries, exchange of contracts (legally binding, 10% deposit), completion. Prime central London transactions take eight to twelve weeks; cash purchases can be faster."],
      ["How does buying in Dubai work for foreign nationals?",
        "Since 2002, non-GCC nationals can buy freehold in designated areas of Dubai, which include Palm Jumeirah, Downtown Dubai and most prime communities. The process: reservation, deposit, Oqood registration (for off-plan) or title transfer at the Dubai Land Department (for ready). Haven coordinates the entire process."],
      ["Can I negotiate on price?",
        "Yes. In all of our eight markets, well-priced properties in prime postcodes attract strong interest, but there is almost always room for negotiation on condition, chain position and completion timing. Haven's agents have deep, local comparable data and will advise on a realistic opening offer."],
      ["How long does a typical purchase take from offer to completion?",
        "In Lagos, eight to twelve weeks with title work. In London, eight to twelve weeks for a leasehold or freehold purchase with a mortgage. In New York, co-op purchases take eight to ten weeks once the board package is submitted; condos can be faster. In Dubai, ready transactions complete in thirty to sixty days; off-plan depends on the payment plan."],
    ],
    Renting: [
      ["What documents do I need to rent in Lagos?",
        "Landlords require valid identification (international passport or national ID), proof of income, employer reference, previous landlord reference, and a deposit equivalent to one to two years' rent (Nigerian leases are typically annual). Haven prepares a complete referencing pack for every applicant."],
      ["How long are typical tenancy agreements?",
        "In Lagos and Abuja, leases are usually 12 months, paid in one or two cheques. In New York, leases are typically 12 months. In London, assured shorthold tenancies are usually 12 to 24 months with a break clause. In Dubai, standard leases are 12 months. We negotiate break clauses and renewal terms on your behalf."],
      ["What is the deposit structure in Nigeria?",
        "Nigerian tenancies typically require the full year's rent upfront, plus a caution deposit equivalent to one or two months' rent. This is markedly different from the UK/US model. We will clarify the exact structure for every property we show you."],
      ["Are utilities included in the rent?",
        "In most cases, no. Rent typically covers the building and the demised premises only. Utilities (electricity, water, service charge, internet) are the tenant's responsibility. Some serviced apartments include utilities and a weekly housekeeping service; we set out exactly what is included."],
      ["Can I decorate or furnish a rental property?",
        "Most tenancy agreements prohibit significant decoration without the landlord's written consent. Minor changes (pictures, soft furnishings) are usually fine. Some landlords offer unfurnished, part-furnished or fully furnished options."],
      ["What happens at the end of the tenancy?",
        "At least two months before the end of the term, we discuss renewal, renegotiation or notice. If you are leaving, the property must be returned in the condition it was let, subject to fair wear and tear. The caution deposit is returned after check-out."],
      ["Are pets allowed in rentals?",
        "It depends on the landlord and the building. In Lagos, many landlords will consider pets with a small additional deposit. In New York, co-op and condo buildings often have their own pet policies. In London, it varies by landlord. We confirm the position before you view."],
      ["What is a guarantor and when is one required?",
        "A guarantor is someone who agrees to cover the rent if you default. Guarantors are typically required where a tenant's income does not meet the affordability threshold, or where the tenant has recently relocated. Haven can arrange institutional guarantor services for international tenants."],
    ],
    "New Developments": [
      ["What does off-plan mean?",
        "Off-plan means buying a property before it is built, based on the architect's plans, specifications and a show apartment. Buyers typically pay a deposit (10-20%) on reservation, with further stage payments during construction and the balance on completion. Off-plan is common in Dubai, increasingly common in Lagos, and less prevalent in New York."],
      ["Is off-plan cheaper than buying completed?",
        "Off-plan is often priced at a discount to comparable completed stock — typically 5% to 15% — because the buyer is taking on construction and timing risk. In rising markets this discount can be a genuine value opportunity; in flat or falling markets, buyers should be cautious."],
      ["What protections exist for off-plan buyers?",
        "In Dubai, all off-plan developments must be registered with RERA and escrow accounts protect buyer funds until construction milestones are met. In Lagos, the Lagos State Building Control Agency (LASBCA) and the Land Bureau provide oversight. We walk you through the specific protections on every development we represent."],
      ["What is a payment plan?",
        "A payment plan sets out when stage payments fall due during construction. A typical Dubai plan might be 10% on reservation, 30% during construction, and 60% on handover. Lagos plans often require a larger upfront exchange deposit with the balance on completion."],
      ["How do I assess a developer's track record?",
        "We assess developers on four dimensions: completed projects (quality and on-time delivery), financial standing, current pipeline, and aftercare reputation. We share our internal developer scorecard for any development we represent."],
      ["What is the difference between selling-now and coming-soon?",
        "Selling-now means the development is actively releasing units, often with a published price list and show apartment. Coming-soon means the launch is imminent — typically within three to six months — and buyers can register interest for priority access to the best plots or floors."],
      ["Can I sell before completion (flip)?",
        "In Dubai, assignment of an off-plan contract before completion is usually permitted with the developer's consent and a fee. In Lagos, sub-sales are possible but depend on the contract. In New York and London, assignment is rare and usually requires approval. We advise on the assignment position before you commit."],
      ["What happens if the developer delays completion?",
        "Most contracts include a long-stop completion date with compensation if the developer misses it. In Dubai, RERA regulates delays and buyers can claim compensation through the courts. We scrutinise the delay clauses in every contract before exchange."],
    ],
    Mortgages: [
      ["Can international buyers get a mortgage in Lagos?",
        "Yes. Several Nigerian banks offer mortgages to non-resident buyers, typically up to 60-70% loan-to-value on prime property. Lenders assess affordability in the currency of income, with a stress test. We work with specialist brokers who can place these cases."],
      ["What loan-to-value can I expect in New York?",
        "For condos, 75% LTV is typical for primary residences; for co-ops, the building often sets its own (usually 50-80%). Investment purchases are usually capped at 65-70%. Jumbo loans above the conforming limit are widely available from portfolio lenders."],
      ["Are mortgages available to non-residents in Dubai?",
        "Yes. UAE banks lend to non-resident buyers, typically up to 60-70% LTV, with a maximum term of 25 years and an age cap of 70 at maturity. The process takes six to eight weeks. We introduce you to a panel of UAE mortgage brokers."],
      ["Can I get a mortgage on a Parisian apartment?",
        "Yes. French banks lend to non-residents up to 70-80% LTV on prime property. The notaire conveyancing process runs in parallel. Rates are typically lower than the UK or US. We work with Parisian brokers who place these cases."],
      ["What is a stress test?",
        "A stress test is the lender's calculation of whether you could still afford the mortgage if interest rates rose by a specified margin. UK regulators require a 3% stress above the reversion rate; UAE banks typically stress at 2-3% above the offered rate. We model stress scenarios before you commit."],
      ["Should I fix or take a variable rate?",
        "In the UK, 2- and 5-year fixes are the most common structures. In the US, 30-year fixed rates are the norm and offer exceptional long-term certainty. In the UAE, variable and 3-5 year fixed options dominate. In France, fixed rates for the full term are standard. We help you weigh certainty against flexibility."],
      ["What are typical mortgage arrangement fees?",
        "Arrangement fees vary by market. UK prime mortgages often carry a 0.5-1% broker fee. US mortgages typically charge 0.5-1% origination. UAE mortgages carry a 1% bank arrangement fee plus a 0.25% mortgage registration fee. We set out the all-in cost of borrowing before you commit."],
      ["What is an Agreement in Principle?",
        "An Agreement in Principle (AIP) — also called a Decision in Principle or pre-approval — is a lender's indicative offer subject to a valuation and full underwriting. Having an AIP before you make an offer signals to the seller that you are a serious, financeable buyer. We help you secure an AIP before viewings begin."],
    ],
    "Diaspora Buyers": [
      ["Can a diaspora buyer acquire property in Nigeria without being physically present?",
        "Yes. Haven coordinates the entire process remotely — from power of attorney and title verification to Governor's Consent and handover. We act as your eyes and ears on the ground, with video walkthroughs, document e-signing and a dedicated case manager."],
      ["What is Governor's Consent and why does it matter?",
        "Governor's Consent is the formal approval of the State Governor required for every transfer of land in Nigeria under the Land Use Act. Without it, your title is defective and the property cannot be cleanly resold. We ensure every transaction we handle secures Consent as part of the process."],
      ["How do I avoid Omonile issues when buying in Lagos?",
        "Omonile (customary land holders) can pose risks on untitled land. The mitigation is to buy only in government-allocated layouts with a clean C of O, to verify title at the Lands Bureau, and to use a reputable developer or estate. Haven only transacts on verified-titled property."],
      ["Can I repatriate sale proceeds from Nigeria?",
        "Yes, through the formal banking system. Sale proceeds are typically repatriated via a Form NXP/NFX, subject to central bank documentation. We work with tax and FX advisers who can structure this efficiently."],
      ["Do I need a Nigerian tax identification number (TIN) to buy?",
        "A TIN is not strictly required to buy, but it is required to file the necessary Stamp Duty and to lawfully repatriate proceeds. We recommend all diaspora clients obtain a TIN as part of the acquisition process."],
      ["Should I buy in my own name or via a company?",
        "It depends on your residency, tax position and succession planning. Nigerian purchases via a company can offer liability protection but add complexity. UK, US and French purchases have their own structuring considerations. We coordinate with your tax adviser before exchange."],
      ["What documents do I need to give someone power of attorney in Nigeria?",
        "A Power of Attorney executed abroad must be notarised and authenticated by the Nigerian High Commission in your country of residence, then stamped in Nigeria. Haven provides a template PoA and walks you through the legalisation process."],
      ["Can Haven manage my property after purchase?",
        "Yes. Haven Property Management operates across all three Nigerian cities and offers lettings management, full property management, refurbishment project management, and concierge services. Many diaspora clients hand the keys back to us on completion and never deal with a tenant directly."],
    ],
    "Working with Haven": [
      ["How are Haven's fees structured?",
        "For buyers, Haven's fee is typically paid by the seller as part of the listing agreement, so there is no direct cost to the buyer in most transactions. For renters, fees are typically 5-10% of the annual rent. For sellers and landlords, our fee is a percentage of the sale or rental price, agreed in writing before marketing begins."],
      ["Do you work exclusively or on a multi-agency basis?",
        "We offer both. Our standard mandate is sole agency, which lets us invest in a fully bespoke marketing campaign and typically achieves a better outcome. We will also consider multi-agency instructions where appropriate."],
      ["How quickly can you begin marketing my property?",
        "Once the mandate is signed, we can usually have photography, floorplans, copywriting and a listing live within five working days. For new developments, the launch timeline depends on the show apartment and is typically six to eight weeks from instruction."],
      ["What is included in your marketing campaign?",
        "Every Haven campaign includes professional photography, an immersive floorplan, long-form copywriting, a print-quality brochure, listing on the major portals, our own website and email database, targeted social and paid search, and a private preview event for our buyer register. For significant properties, we add a film and an international PR campaign."],
      ["Can you manage my property after purchase?",
        "Yes. Haven Property Management operates across all our markets and offers lettings management, full property management, refurbishment project management, and concierge services. Fees are transparent and set out in writing."],
      ["Do you handle cross-border transactions?",
        "Routinely. A significant share of our transactions involve a buyer in one jurisdiction and a property in another. We coordinate with your tax adviser, lawyer and currency broker, and our agents are licensed in the relevant market."],
      ["How do you value a property?",
        "Our valuations combine three inputs: comparable transactions in the immediate vicinity over the last 12-24 months, the specific attributes and condition of the property, and current market sentiment (stock levels, days on market, viewings per listing). We share the underlying data with you."],
      ["What is your average time to sell?",
        "In Lagos prime, our average time from instruction to accepted offer is 42 days. In Manhattan, 38 days. In London prime, 45 days. In Dubai, 31 days for ready property. These averages mask significant variation by price band and condition; we give you a realistic estimate for your specific property at valuation."],
    ],
  };
  const faqs: { category: string; question: string; answer: string }[] = [];
  for (const cat of FAQ_CATEGORIES) {
    for (const [q, a] of sets[cat]) {
      faqs.push({ category: cat, question: q, answer: a });
    }
  }
  return faqs;
}

// ---------- Main ----------
async function main() {
  console.log("Clearing existing data...");
  await db.enquiry.deleteMany();
  await db.contactMessage.deleteMany();
  await db.faq.deleteMany();
  await db.blogPost.deleteMany();
  await db.neighbourhood.deleteMany();
  await db.property.deleteMany();
  await db.agent.deleteMany();

  console.log("Seeding agents...");
  const agents: { id: string; slug: string; city: string }[] = [];
  for (const a of AGENTS_SEED) {
    const created = await db.agent.create({
      data: {
        ...a,
        photo: AGENT_PHOTOS[a.slug],
        languages: JSON.stringify(a.languages),
        specialisations: JSON.stringify(a.specialisations),
      },
    });
    agents.push({ id: created.id, slug: created.slug, city: created.city });
  }

  console.log("Seeding neighbourhoods...");
  for (const n of NEIGHBOURHOODS_SEED) {
    await db.neighbourhood.create({
      data: {
        ...n,
        image: NEIGHBOURHOOD_IMAGES[n.slug],
        trendUp: n.trendUp ? 1 : 0,
        transportLinks: JSON.stringify(n.transportLinks),
        localGuide: JSON.stringify(n.localGuide),
      },
    });
  }

  console.log("Seeding properties (international)...");
  const props = genProperties(agents);
  for (const p of props) {
    await db.property.create({ data: p });
  }

  console.log("Seeding blog posts (9)...");
  for (let i = 0; i < BLOG_SEED.length; i++) {
    const b = BLOG_SEED[i];
    await db.blogPost.create({
      data: {
        slug: b.slug,
        title: b.title,
        excerpt: b.excerpt,
        body: genBlogBody(b.title),
        category: b.category,
        thumbnail: BLOG_THUMBS[i % BLOG_THUMBS.length],
        author: b.author,
        authorRole: b.authorRole,
        readTimeMins: b.readTimeMins,
        publishedAt: new Date(Date.now() - i * 4 * 86400000),
        tags: JSON.stringify(b.tags),
      },
    });
  }

  console.log("Seeding FAQs (48)...");
  for (const f of genFaqs()) {
    await db.faq.create({ data: f });
  }

  const counts = {
    agents: await db.agent.count(),
    properties: await db.property.count(),
    neighbourhoods: await db.neighbourhood.count(),
    blogPosts: await db.blogPost.count(),
    faqs: await db.faq.count(),
  };
  console.log("Seed complete:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
