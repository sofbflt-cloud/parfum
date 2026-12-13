import type { Ingredient } from "./types";

export const INGREDIENTS: Ingredient[] = [
  {
    id: "bergamot",
    nameAr: "برغموت",
    nameEn: "Bergamot",
    family: "citrus",
    roleAr: "مقدمة",
    roleEn: "Top note",
    descriptionAr: "انتعاش حمضي مشرق بلمسة خضراء أنيقة. مناسب لافتتاح التركيبات النظيفة والمنعشة.",
    descriptionEn: "Bright citrus freshness with an elegant green facet. Useful for clean, sparkling openings.",
    volatilityAr: "متطاير — 1 إلى 3 ساعات",
    volatilityEn: "Volatile — 1 to 3 hours"
  },
  {
    id: "lemon",
    nameAr: "ليمون",
    nameEn: "Lemon",
    family: "citrus",
    roleAr: "مقدمة",
    roleEn: "Top note",
    descriptionAr: "رائحة حمضية حادة ونظيفة تمنح التركيبة طاقة وانتعاشًا.",
    descriptionEn: "Crisp, clean citrus that brings energy and freshness to a composition.",
    volatilityAr: "متطاير — 1 إلى 2 ساعة",
    volatilityEn: "Volatile — 1 to 2 hours"
  },
  {
    id: "lavender",
    nameAr: "لافندر",
    nameEn: "Lavender",
    family: "floral",
    roleAr: "قلب",
    roleEn: "Heart note",
    descriptionAr: "عشبي زهري متوازن، يصلح لربط الحمضيات بالأخشاب والروائح العطرية.",
    descriptionEn: "Balanced aromatic floral character that bridges citrus, woods and aromatic accords.",
    volatilityAr: "متوسط — 3 إلى 6 ساعات",
    volatilityEn: "Moderate — 3 to 6 hours"
  },
  {
    id: "rose",
    nameAr: "ورد",
    nameEn: "Rose",
    family: "floral",
    roleAr: "قلب",
    roleEn: "Heart note",
    descriptionAr: "نفحة زهرية غنية تضيف نعومة وعمقًا وأناقة إلى قلب العطر.",
    descriptionEn: "A rich floral note that adds softness, depth and elegance to the heart.",
    volatilityAr: "متوسط — 4 إلى 8 ساعات",
    volatilityEn: "Moderate — 4 to 8 hours"
  },
  {
    id: "jasmine",
    nameAr: "ياسمين",
    nameEn: "Jasmine",
    family: "floral",
    roleAr: "قلب",
    roleEn: "Heart note",
    descriptionAr: "زهري أبيض دافئ ومشرق، يستخدم لإثراء قلب التركيبات.",
    descriptionEn: "Warm, luminous white floral character used to enrich perfume hearts.",
    volatilityAr: "متوسط — 4 إلى 8 ساعات",
    volatilityEn: "Moderate — 4 to 8 hours"
  },
  {
    id: "cedar",
    nameAr: "خشب الأرز",
    nameEn: "Cedarwood",
    family: "woody",
    roleAr: "قاعدة",
    roleEn: "Base note",
    descriptionAr: "خشبي جاف ونظيف يمنح الهيكل والثبات والاتزان.",
    descriptionEn: "Dry, clean woody character that gives structure, stability and balance.",
    volatilityAr: "بطيء — 6 إلى 12 ساعة",
    volatilityEn: "Slow — 6 to 12 hours"
  },
  {
    id: "sandalwood",
    nameAr: "صندل",
    nameEn: "Sandalwood",
    family: "woody",
    roleAr: "قاعدة",
    roleEn: "Base note",
    descriptionAr: "خشبي كريمي ناعم يضيف إحساسًا دافئًا ومخمليًا.",
    descriptionEn: "Soft creamy wood that adds a warm, velvety character.",
    volatilityAr: "بطيء — 6 إلى 12 ساعة",
    volatilityEn: "Slow — 6 to 12 hours"
  },
  {
    id: "vetiver",
    nameAr: "فيتيفر",
    nameEn: "Vetiver",
    family: "woody",
    roleAr: "قاعدة",
    roleEn: "Base note",
    descriptionAr: "ترابي وخشبي مع جوانب دخانية وخضراء تمنح عمقًا مميزًا.",
    descriptionEn: "Earthy and woody with smoky-green facets for distinctive depth.",
    volatilityAr: "بطيء — 6 إلى 12 ساعة",
    volatilityEn: "Slow — 6 to 12 hours"
  },
  {
    id: "vanilla",
    nameAr: "فانيليا",
    nameEn: "Vanilla",
    family: "amber",
    roleAr: "قاعدة",
    roleEn: "Base note",
    descriptionAr: "حلاوة دافئة ومريحة تساعد على تدوير الحواف الحادة في التركيبة.",
    descriptionEn: "Comforting warm sweetness that rounds sharper edges in a composition.",
    volatilityAr: "بطيء — 6 إلى 12 ساعة",
    volatilityEn: "Slow — 6 to 12 hours"
  },
  {
    id: "ambroxan",
    nameAr: "أمبروكسان",
    nameEn: "Ambroxan",
    family: "amber",
    roleAr: "قاعدة / داعم",
    roleEn: "Base / booster",
    descriptionAr: "طابع عنبري خشبي حديث يساعد على تعزيز الانتشار والأثر المتبقي.",
    descriptionEn: "Modern amber-woody material used to support diffusion and lasting character.",
    volatilityAr: "بطيء — يعتمد على الجرعة والتركيبة",
    volatilityEn: "Slow — depends on dosage and formula"
  },
  {
    id: "iso-e",
    nameAr: "آيزو إي سوبر",
    nameEn: "Iso E Super",
    family: "woody",
    roleAr: "قاعدة / داعم",
    roleEn: "Base / booster",
    descriptionAr: "خشبي شفاف ومخملي، يضيف هالة ناعمة حول التركيبة.",
    descriptionEn: "Transparent, velvety woody character that creates a soft aura around a formula.",
    volatilityAr: "بطيء — يعتمد على الجرعة والتركيبة",
    volatilityEn: "Slow — depends on dosage and formula"
  },
  {
    id: "ethanol",
    nameAr: "كحول عطري",
    nameEn: "Perfumers Alcohol",
    family: "solvent",
    roleAr: "مذيب",
    roleEn: "Solvent",
    descriptionAr: "مذيب شائع لتحضير العطور الكحولية. تختلف المواصفات المناسبة حسب الاستخدام والأنظمة المحلية.",
    descriptionEn: "A common solvent for alcohol-based fragrances. Appropriate specifications depend on use and local regulations.",
    volatilityAr: "متطاير",
    volatilityEn: "Volatile"
  },
  {
    id: "musk",
    nameAr: "مسك أبيض",
    nameEn: "White Musk Accord",
    family: "musk",
    roleAr: "قاعدة",
    roleEn: "Base note",
    descriptionAr: "طابع ناعم ونظيف يساعد على بناء قاعدة مريحة ومتوازنة.",
    descriptionEn: "A soft, clean accord for building a comfortable and balanced base.",
    volatilityAr: "بطيء — يعتمد على التركيبة",
    volatilityEn: "Slow — depends on composition"
  }
];

export const FAMILY_CONTENT = [
  {
    id: "citrus",
    titleAr: "الحمضيات",
    titleEn: "Citrus",
    descriptionAr: "افتتاح مشرق ومنعش يعتمد على روائح الليمون والبرغموت والبرتقال.",
    descriptionEn: "Bright, refreshing openings built around lemon, bergamot and orange-like facets.",
    examplesAr: "برغموت · ليمون",
    examplesEn: "Bergamot · Lemon"
  },
  {
    id: "floral",
    titleAr: "الزهري",
    titleEn: "Floral",
    descriptionAr: "عائلة واسعة تمتد من الزهور البيضاء الشفافة إلى الورود الغنية.",
    descriptionEn: "A broad family spanning airy white florals through rich rose profiles.",
    examplesAr: "ورد · ياسمين · لافندر",
    examplesEn: "Rose · Jasmine · Lavender"
  },
  {
    id: "woody",
    titleAr: "الخشبي",
    titleEn: "Woody",
    descriptionAr: "يمنح العطر البنية والعمق، من الأخشاب الجافة إلى الأخشاب الكريمية.",
    descriptionEn: "Provides structure and depth, from dry woods to creamy woods.",
    examplesAr: "أرز · صندل · فيتيفر",
    examplesEn: "Cedar · Sandalwood · Vetiver"
  },
  {
    id: "amber",
    titleAr: "العنبري",
    titleEn: "Amber",
    descriptionAr: "دفء وامتلاء مع إحساس راتنجي أو حلو أو خشبي بحسب المواد المستخدمة.",
    descriptionEn: "Warmth and fullness, often resinous, sweet or woody depending on materials.",
    examplesAr: "فانيليا · أمبروكسان",
    examplesEn: "Vanilla · Ambroxan"
  },
  {
    id: "musk",
    titleAr: "المسكي",
    titleEn: "Musk",
    descriptionAr: "قاعدة ناعمة ونظيفة تضيف استدارة وملمسًا إلى البناء العطري.",
    descriptionEn: "A soft, clean base that adds roundness and texture to a fragrance structure.",
    examplesAr: "مسك أبيض",
    examplesEn: "White musk accord"
  }
] as const;