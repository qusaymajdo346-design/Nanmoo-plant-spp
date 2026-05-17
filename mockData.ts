export interface Plant {
  id: string;
  name: string;
  species: string;
  imageUrl?: string;
  wateringFrequency: number;
  lastWatered: string;
  nextWatering: string;
  location: string;
  notes: string;
  growthLogs: GrowthLog[];
  addedAt: string;
  health: "excellent" | "good" | "fair" | "poor";
  fertilizingFrequency: number;
  sunlight: "full" | "partial" | "shade";
}

export interface GrowthLog {
  id: string;
  date: string;
  height: number;
  notes: string;
}

export interface Product {
  id: string;
  name: string;
  category: "plants" | "fertilizers" | "pesticides" | "tools";
  price: number;
  originalPrice?: number;
  description: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  badge?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
}

export const SAMPLE_PLANTS: Plant[] = [
  {
    id: "p1",
    name: "مونستيرا",
    species: "Monstera deliciosa",
    wateringFrequency: 7,
    lastWatered: new Date(Date.now() - 2 * 86400000).toISOString(),
    nextWatering: new Date(Date.now() + 5 * 86400000).toISOString(),
    location: "غرفة المعيشة",
    notes: "نبتة جميلة تحتاج ضوء غير مباشر",
    health: "excellent",
    fertilizingFrequency: 30,
    sunlight: "partial",
    addedAt: new Date(Date.now() - 90 * 86400000).toISOString(),
    growthLogs: [
      { id: "g1", date: new Date(Date.now() - 60 * 86400000).toISOString(), height: 30, notes: "بدأت النمو" },
      { id: "g2", date: new Date(Date.now() - 30 * 86400000).toISOString(), height: 42, notes: "ورقة جديدة" },
      { id: "g3", date: new Date(Date.now() - 7 * 86400000).toISOString(), height: 55, notes: "نمو ممتاز" },
      { id: "g4", date: new Date().toISOString(), height: 58, notes: "صحية جداً" },
    ],
  },
  {
    id: "p2",
    name: "بوثوس",
    species: "Epipremnum aureum",
    wateringFrequency: 10,
    lastWatered: new Date(Date.now() - 9 * 86400000).toISOString(),
    nextWatering: new Date(Date.now() + 1 * 86400000).toISOString(),
    location: "غرفة النوم",
    notes: "سهلة العناية، تحتاج ري قريباً",
    health: "good",
    fertilizingFrequency: 21,
    sunlight: "partial",
    addedAt: new Date(Date.now() - 120 * 86400000).toISOString(),
    growthLogs: [
      { id: "g5", date: new Date(Date.now() - 90 * 86400000).toISOString(), height: 15, notes: "" },
      { id: "g6", date: new Date(Date.now() - 60 * 86400000).toISOString(), height: 22, notes: "" },
      { id: "g7", date: new Date(Date.now() - 30 * 86400000).toISOString(), height: 35, notes: "" },
      { id: "g8", date: new Date().toISOString(), height: 45, notes: "" },
    ],
  },
  {
    id: "p3",
    name: "سانسيفيريا",
    species: "Sansevieria trifasciata",
    wateringFrequency: 21,
    lastWatered: new Date(Date.now() - 5 * 86400000).toISOString(),
    nextWatering: new Date(Date.now() + 16 * 86400000).toISOString(),
    location: "المكتب",
    notes: "مقاومة للجفاف",
    health: "excellent",
    fertilizingFrequency: 60,
    sunlight: "shade",
    addedAt: new Date(Date.now() - 200 * 86400000).toISOString(),
    growthLogs: [
      { id: "g9", date: new Date(Date.now() - 120 * 86400000).toISOString(), height: 40, notes: "" },
      { id: "g10", date: new Date(Date.now() - 60 * 86400000).toISOString(), height: 45, notes: "" },
      { id: "g11", date: new Date().toISOString(), height: 50, notes: "" },
    ],
  },
  {
    id: "p4",
    name: "زنبق السلام",
    species: "Spathiphyllum wallisii",
    wateringFrequency: 5,
    lastWatered: new Date(Date.now() - 6 * 86400000).toISOString(),
    nextWatering: new Date(Date.now() - 1 * 86400000).toISOString(),
    location: "الحمام",
    notes: "تحتاج ري - متأخرة!",
    health: "fair",
    fertilizingFrequency: 14,
    sunlight: "shade",
    addedAt: new Date(Date.now() - 45 * 86400000).toISOString(),
    growthLogs: [
      { id: "g12", date: new Date(Date.now() - 30 * 86400000).toISOString(), height: 20, notes: "" },
      { id: "g13", date: new Date().toISOString(), height: 24, notes: "" },
    ],
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "pr1",
    name: "مونستيرا ديليشيوسا",
    category: "plants",
    price: 89,
    originalPrice: 120,
    description: "نبتة مونستيرا فاخرة مناسبة للمنازل الداخلية، تنقي الهواء وتضيف لمسة جمالية رائعة.",
    rating: 4.8,
    reviews: 234,
    inStock: true,
    badge: "الأكثر مبيعاً",
  },
  {
    id: "pr2",
    name: "فيكس فيدل ليف",
    category: "plants",
    price: 149,
    description: "شجرة التين ذات الأوراق الكمانية، من أجمل النباتات الداخلية وأكثرها أناقة.",
    rating: 4.6,
    reviews: 178,
    inStock: true,
  },
  {
    id: "pr3",
    name: "بوثوس ذهبي",
    category: "plants",
    price: 35,
    description: "نبتة بوثوس سهلة العناية، تتحمل الإهمال وتنمو بسرعة.",
    rating: 4.9,
    reviews: 456,
    inStock: true,
    badge: "للمبتدئين",
  },
  {
    id: "pr4",
    name: "سانسيفيريا",
    category: "plants",
    price: 55,
    description: "نبتة اللسان الثعبان، مقاومة للجفاف ومثالية للمكاتب.",
    rating: 4.7,
    reviews: 312,
    inStock: true,
  },
  {
    id: "pr5",
    name: "سماد عضوي شامل",
    category: "fertilizers",
    price: 45,
    originalPrice: 60,
    description: "سماد عضوي 100% مناسب لجميع النباتات الداخلية، يعزز النمو الصحي.",
    rating: 4.7,
    reviews: 189,
    inStock: true,
    badge: "عضوي",
  },
  {
    id: "pr6",
    name: "محفز الإزهار",
    category: "fertilizers",
    price: 65,
    description: "تركيبة متخصصة لتحفيز الإزهار وتقوية الجذور.",
    rating: 4.5,
    reviews: 143,
    inStock: true,
  },
  {
    id: "pr7",
    name: "سماد سائل للورقيات",
    category: "fertilizers",
    price: 38,
    description: "سماد سائل متوازن للنباتات الورقية يعطي نتائج سريعة.",
    rating: 4.6,
    reviews: 98,
    inStock: false,
  },
  {
    id: "pr8",
    name: "رذاذ زيت النيم",
    category: "pesticides",
    price: 55,
    originalPrice: 70,
    description: "مبيد حشرات طبيعي من زيت النيم، آمن للنباتات والإنسان.",
    rating: 4.8,
    reviews: 267,
    inStock: true,
    badge: "طبيعي",
  },
  {
    id: "pr9",
    name: "مكافح حشرات النبات",
    category: "pesticides",
    price: 42,
    description: "محلول فعّال ضد الحشرات الدقيقة والعناكب الحمراء.",
    rating: 4.4,
    reviews: 156,
    inStock: true,
  },
  {
    id: "pr10",
    name: "إبرة الري الدقيقة",
    category: "tools",
    price: 89,
    originalPrice: 110,
    description: "إبرة ري احترافية للوصول إلى جذور النباتات بدقة.",
    rating: 4.9,
    reviews: 345,
    inStock: true,
    badge: "احترافي",
  },
  {
    id: "pr11",
    name: "مقص تشذيب احترافي",
    category: "tools",
    price: 75,
    description: "مقص تشذيب من الفولاذ المقاوم للصدأ، حاد وخفيف الوزن.",
    rating: 4.7,
    reviews: 223,
    inStock: true,
  },
  {
    id: "pr12",
    name: "جهاز قياس رطوبة التربة",
    category: "tools",
    price: 99,
    description: "جهاز دقيق يقيس رطوبة التربة، الحموضة، وشدة الضوء.",
    rating: 4.8,
    reviews: 412,
    inStock: true,
    badge: "ذكي",
  },
  {
    id: "pr13",
    name: "مرشة رذاذ نباتية",
    category: "tools",
    price: 35,
    description: "مرشة رذاذ أنيقة للرطوبة وتنظيف الأوراق.",
    rating: 4.5,
    reviews: 178,
    inStock: true,
  },
];

export const DIAGNOSIS_RESPONSES = [
  {
    disease: "ذبول الجذور (عفن الجذور)",
    confidence: 87,
    description: "يبدو أن النبتة تعاني من عفن الجذور نتيجة الإفراط في الري. الأوراق تتحول للأصفر من الأسفل.",
    treatment: [
      "أوقف الري فوراً لمدة أسبوع",
      "تأكد من وجود صرف جيد في الأصيص",
      "أزل الجذور المتعفنة بمقص معقم",
      "استبدل التربة بتربة جديدة جيدة الصرف",
      "استخدم مبيد فطري طبيعي"
    ],
    productIds: ["pr8", "pr10"],
  },
  {
    disease: "نقص النيتروجين",
    confidence: 92,
    description: "النبتة تظهر علامات نقص واضح في النيتروجين. الأوراق القديمة تصفر بينما تبقى الجديدة خضراء.",
    treatment: [
      "أضف سماداً غنياً بالنيتروجين",
      "قلل من التبليل الزائد",
      "تأكد من تعرض النبتة لضوء كافٍ",
      "تسميد منتظم كل أسبوعين"
    ],
    productIds: ["pr5", "pr6"],
  },
  {
    disease: "إصابة بالحشرات الدقيقة",
    confidence: 79,
    description: "تظهر علامات تغذية حشرات دقيقة على الأوراق. بقع صغيرة وخطوط شاحبة على السطح.",
    treatment: [
      "افحص الجانب السفلي من الأوراق بعدسة مكبرة",
      "اغسل الأوراق بماء صابوني فاتر",
      "استخدم رذاذ زيت النيم أسبوعياً",
      "عزل النبتة عن باقي النباتات مؤقتاً"
    ],
    productIds: ["pr8", "pr9"],
  },
];

export const PLANT_TIPS = [
  { id: "t1", tip: "اسقِ نباتاتك في الصباح الباكر لتجنب تبخر الماء", icon: "droplet" },
  { id: "t2", tip: "نظف أوراق نباتاتك بقطعة قماش مبللة كل أسبوعين", icon: "sun" },
  { id: "t3", tip: "معظم النباتات الداخلية تحتاج تسميداً مرة في الشهر فقط", icon: "feather" },
  { id: "t4", tip: "تحول التربة للأبيض علامة على الجفاف الشديد", icon: "alert-circle" },
  { id: "t5", tip: "لا تضع نباتاتك قريبة من مكيف الهواء مباشرة", icon: "wind" },
];
