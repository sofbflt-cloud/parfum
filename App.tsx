import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { INGREDIENTS, FAMILY_CONTENT } from "./src/data";
import { loadAppState, saveAppState } from "./src/storage";
import type {
  Formula,
  Ingredient,
  IngredientFamily,
  Language,
  MaturationEntry,
  PersistedState
} from "./src/types";


const COLORS = {
  ink: "#29232D",
  plum: "#352A3A",
  plumSoft: "#49384D",
  gold: "#B78D54",
  goldLight: "#E8D8BD",
  paper: "#F6F3EE",
  white: "#FFFFFF",
  muted: "#817983",
  line: "#E9E2D9",
  green: "#657A68",
  greenLight: "#EAF0E9",
  amberLight: "#F5ECDD",
  roseLight: "#F4E9E8"
};

const INITIAL_STATE: PersistedState = {
  formulas: [],
  maturation: [],
  language: "ar"
};

const WORDS = {
  ar: {
    home: "الرئيسية",
    studio: "المختبر",
    library: "المواد",
    aging: "التعتيق",
    knowledge: "الموسوعة",
    tagline: "مختبر صناعة العطور",
    language: "EN",
    heroKicker: "THE ART OF PERFUMERY",
    heroTitle: "اصنع عطرك،\\nبصمتك الخاصة.",
    heroBody: "مساحة عمل منظمة لتجربة المواد، حساب التركيز، وتوثيق كل تركيبة.",
    startNow: "ابدأ التركيب",
    savedFormulas: "تركيبات محفوظة",
    materials: "مواد عطرية",
    agingBatches: "دفعات تعتيق",
    recent: "أحدث التركيبات",
    viewAll: "عرض الكل",
    noFormulas: "لم تحفظ أي تركيبة بعد.",
    createFirst: "أنشئ تركيبتك الأولى",
    studioTitle: "مختبر التركيب",
    studioBody: "اضبط الحجم والتركيز، ثم وزّع النسب بين المواد العطرية.",
    formulaName: "اسم التركيبة",
    formulaPlaceholder: "مثال: مسك الغروب",
    volume: "الحجم النهائي",
    concentration: "تركيز الزيت",
    concentrate: "المركز العطري",
    solvent: "المذيب",
    formulaParts: "توزيع المركز العطري",
    ratio: "النسبة",
    quantity: "الكمية",
    selectMaterial: "اختر مادة",
    saveFormula: "حفظ التركيبة",
    sum: "مجموع النسب",
    sumHint: "يجب أن يساوي مجموع النسب 100٪.",
    nameRequired: "أدخل اسمًا للتركيبة.",
    volumeInvalid: "أدخل حجمًا أكبر من صفر.",
    concentrationInvalid: "يجب أن يكون التركيز بين 1 و100٪.",
    formulaSaved: "تم حفظ التركيبة بنجاح.",
    libraryTitle: "مكتبة المواد",
    libraryBody: "مرجع أولي للمواد العطرية وأدوارها في الهرم العطري.",
    search: "ابحث عن مادة...",
    all: "الكل",
    citrus: "حمضيات",
    floral: "زهري",
    woody: "خشبي",
    amber: "عنبرى",
    musk: "مسكي",
    fixative: "مثبت",
    solventFamily: "مذيب",
    top: "مقدمة",
    heart: "قلب",
    base: "قاعدة",
    role: "الدور العطري",
    volatility: "التطاير التقريبي",
    agingTitle: "دفتر التعتيق",
    agingBody: "سجّل تاريخ بدء كل دفعة، وحدد المدة المستهدفة وأضف ملاحظاتك.",
    startAging: "بدء تعتيق أحدث تركيبة",
    noFormulaForAging: "احفظ تركيبة أولًا حتى تبدأ متابعة تعتيقها.",
    noAging: "لا توجد دفعات تعتيق مسجلة.",
    active: "قيد التعتيق",
    completed: "مكتمل",
    days: "يوم",
    target: "الهدف",
    finish: "إنهاء الدفعة",
    started: "بدأت",
    agingStarted: "تمت إضافة الدفعة إلى دفتر التعتيق.",
    agingFinished: "تم تحديث حالة الدفعة إلى مكتملة.",
    note: "ملاحظة",
    notePlaceholder: "مثال: اللون صافٍ والرائحة بدأت تتجانس...",
    knowledgeTitle: "موسوعة الروائح",
    knowledgeBody: "مدخل مبسط لفهم العائلات العطرية وبناء شخصية متوازنة.",
    families: "العائلات العطرية",
    formulas: "تركيباتك",
    details: "تفاصيل التركيبة",
    emptySearch: "لا توجد نتائج مطابقة.",
    ml: "مل",
    percent: "٪",
    loading: "جارٍ تجهيز المختبر...",
    formulaCount: "تركيبة",
    ingredientCount: "مادة",
    dayCount: "يومًا",
    confirm: "حسنًا",
    ratioAuto: "النسبة الثالثة تتغير تلقائيًا لإكمال 100٪.",
    noteSafety: "تنبيه: الحسابات تقديرية للحجم فقط؛ لا تستبدل مراجعة حدود الاستخدام الآمن ووثائق الموردين أو اختبار الثبات والتوافق."
  },
  en: {
    home: "Home",
    studio: "Studio",
    library: "Materials",
    aging: "Maturation",
    knowledge: "Knowledge",
    tagline: "PERFUMERY WORKSPACE",
    language: "ع",
    heroKicker: "THE ART OF PERFUMERY",
    heroTitle: "Create a scent.\\nMake it yours.",
    heroBody: "A focused workspace to explore materials, calculate concentration and document every formula.",
    startNow: "Open the studio",
    savedFormulas: "Saved formulas",
    materials: "Materials",
    agingBatches: "Maturation batches",
    recent: "Recent formulas",
    viewAll: "View all",
    noFormulas: "No saved formulas yet.",
    createFirst: "Create your first formula",
    studioTitle: "Formula studio",
    studioBody: "Set the batch size and concentration, then distribute the aromatic concentrate.",
    formulaName: "Formula name",
    formulaPlaceholder: "e.g. Sunset Musk",
    volume: "Final volume",
    concentration: "Oil concentration",
    concentrate: "Aromatic concentrate",
    solvent: "Solvent",
    formulaParts: "Concentrate composition",
    ratio: "Ratio",
    quantity: "Amount",
    selectMaterial: "Choose material",
    saveFormula: "Save formula",
    sum: "Ratio total",
    sumHint: "The percentages must add up to 100%.",
    nameRequired: "Enter a formula name.",
    volumeInvalid: "Enter a volume greater than zero.",
    concentrationInvalid: "Concentration must be between 1 and 100%.",
    formulaSaved: "Formula saved successfully.",
    libraryTitle: "Material library",
    libraryBody: "A starter reference for aromatic materials and their roles in a fragrance structure.",
    search: "Search materials...",
    all: "All",
    citrus: "Citrus",
    floral: "Floral",
    woody: "Woody",
    amber: "Amber",
    musk: "Musk",
    fixative: "Fixative",
    solventFamily: "Solvent",
    top: "Top",
    heart: "Heart",
    base: "Base",
    role: "Olfactive role",
    volatility: "Approx. volatility",
    agingTitle: "Maturation journal",
    agingBody: "Record the start date of each batch, set a target duration and add observations.",
    startAging: "Start maturation for latest formula",
    noFormulaForAging: "Save a formula first to start tracking its maturation.",
    noAging: "No maturation batches have been recorded.",
    active: "In progress",
    completed: "Completed",
    days: "days",
    target: "Target",
    finish: "Complete batch",
    started: "Started",
    agingStarted: "Batch added to the maturation journal.",
    agingFinished: "Batch marked as completed.",
    note: "Note",
    notePlaceholder: "e.g. The liquid is clear and the scent is becoming more integrated...",
    knowledgeTitle: "Scent encyclopedia",
    knowledgeBody: "A practical introduction to fragrance families and balanced composition.",
    families: "Fragrance families",
    formulas: "Your formulas",
    details: "Formula details",
    emptySearch: "No matching materials found.",
    ml: "ml",
    percent: "%",
    loading: "Preparing your studio...",
    formulaCount: "formulas",
    ingredientCount: "materials",
    dayCount: "days",
    confirm: "OK",
    ratioAuto: "The third ratio adjusts automatically to complete 100%.",
    noteSafety: "Note: volume calculations are estimates only. Always check safe-use limits and supplier documentation, and perform stability and compatibility testing."
  }
} as const;

type WordKey = keyof typeof WORDS.ar;
type TabKey = "home" | "studio" | "library" | "aging" | "knowledge";

const TAB_KEYS: TabKey[] = ["home", "studio", "library", "aging", "knowledge"];

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function displayName(item: Ingredient, language: Language): string {
  return language === "ar" ? item.nameAr : item.nameEn;
}

function displayFamily(family: IngredientFamily, language: Language): string {
  const key: Record<IngredientFamily, WordKey> = {
    citrus: "citrus",
    floral: "floral",
    woody: "woody",
    amber: "amber",
    musk: "musk",
    fixative: "fixative",
    solvent: "solventFamily"
  };
  return WORDS[language][key[family]];
}

function formatAmount(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2).replace(/\.00$/, "") : "0";
}

function daysSince(date: string): number {
  const elapsed = Date.now() - new Date(date).getTime();
  return Number.isFinite(elapsed) && elapsed > 0 ? Math.floor(elapsed / 86400000) : 0;
}

function App(): React.JSX.Element {
  const [data, setData] = useState<PersistedState>(INITIAL_STATE);
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [formulaName, setFormulaName] = useState("");
  const [volume, setVolume] = useState("50");
  const [concentration, setConcentration] = useState("20");
  const [parts, setParts] = useState([
    { ingredientId: "bergamot", percentage: 45 },
    { ingredientId: "rose", percentage: 35 },
    { ingredientId: "cedar", percentage: 20 }
  ]);
  const [pickerRow, setPickerRow] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [familyFilter, setFamilyFilter] = useState<IngredientFamily | "all">("all");
  const [agingNote, setAgingNote] = useState("");
  const [showAgingNote, setShowAgingNote] = useState(false);

  const language = data.language;
  const isArabic = language === "ar";
  const t = (key: WordKey): string => WORDS[language][key];

  useEffect(() => {
    let active = true;
    loadAppState()
      .then((saved) => {
        if (active && saved) setData(saved);
      })
      .catch((error) => console.warn("SCENT LAB startup error", error))
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveAppState(data).catch((error) => {
      console.warn("SCENT LAB save error", error);
    });
  }, [data, ready]);

  const volumeValue = Math.max(0, Number.parseFloat(volume) || 0);
  const concentrationValue = Math.max(0, Number.parseFloat(concentration) || 0);
  const concentrateMl = volumeValue * concentrationValue / 100;
  const solventMl = Math.max(0, volumeValue - concentrateMl);
  const ratioTotal = parts.reduce((sum, part) => sum + part.percentage, 0);

  const filteredIngredients = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return INGREDIENTS.filter((item) => {
      const matchesFamily = familyFilter === "all" || item.family === familyFilter;
      const name = `${item.nameAr} ${item.nameEn}`.toLocaleLowerCase();
      return matchesFamily && (!query || name.includes(query));
    });
  }, [familyFilter, search]);

  const activeBatches = data.maturation.filter((entry) => !entry.completed);
  const latestFormula = data.formulas[0];

  function updateRatio(index: number, delta: number): void {
    setParts((current) => {
      const next = current.map((part) => ({ ...part }));
      const otherIndex = index === 0 ? 1 : 0;
      const maximum = 100 - next[otherIndex].percentage;
      next[index].percentage = Math.max(0, Math.min(maximum, next[index].percentage + delta));
      next[2].percentage = 100 - next[0].percentage - next[1].percentage;
      return next;
    });
  }

  function saveFormula(): void {
    if (!formulaName.trim()) {
      Alert.alert(t("formulaName"), t("nameRequired"));
      return;
    }
    if (volumeValue <= 0) {
      Alert.alert(t("volume"), t("volumeInvalid"));
      return;
    }
    if (concentrationValue <= 0 || concentrationValue > 100) {
      Alert.alert(t("concentration"), t("concentrationInvalid"));
      return;
    }
    if (ratioTotal !== 100) {
      Alert.alert(t("sum"), t("sumHint"));
      return;
    }

    const formula: Formula = {
      id: makeId(),
      name: formulaName.trim(),
      volumeMl: volumeValue,
      concentration: concentrationValue,
      parts: parts.map((part) => ({ ...part })),
      createdAt: new Date().toISOString()
    };

    setData((current) => ({
      ...current,
      formulas: [formula, ...current.formulas]
    }));
    setFormulaName("");
    setActiveTab("home");
    Alert.alert("SCENT LAB", t("formulaSaved"));
  }

  function startMaturation(): void {
    if (!latestFormula) {
      Alert.alert("SCENT LAB", t("noFormulaForAging"));
      return;
    }
    const entry: MaturationEntry = {
      id: makeId(),
      formulaId: latestFormula.id,
      formulaName: latestFormula.name,
      startedAt: new Date().toISOString(),
      targetDays: 21,
      note: agingNote.trim(),
      completed: false
    };
    setData((current) => ({
      ...current,
      maturation: [entry, ...current.maturation]
    }));
    setAgingNote("");
    setShowAgingNote(false);
    Alert.alert("SCENT LAB", t("agingStarted"));
  }

  function completeMaturation(id: string): void {
    setData((current) => ({
      ...current,
      maturation: current.maturation.map((entry) =>
        entry.id === id ? { ...entry, completed: true } : entry
      )
    }));
    Alert.alert("SCENT LAB", t("agingFinished"));
  }

  function formulaPartsText(formula: Formula): string {
    return formula.parts.map((part) => {
      const ingredient = INGREDIENTS.find((item) => item.id === part.ingredientId);
      return `${ingredient ? displayName(ingredient, language) : part.ingredientId} ${part.percentage}%`;
    }).join(" · ");
  }

  function renderHeader(): React.JSX.Element {
    return (
      <View style={styles.header}>
        <View style={[styles.brandBlock, isArabic ? styles.rowRtl : styles.rowLtr]}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>S</Text>
          </View>
          <View>
            <Text style={styles.brandName}>SCENT LAB</Text>
            <Text style={styles.brandTagline}>{t("tagline")}</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change language"
          onPress={() => setData((current) => ({
            ...current,
            language: current.language === "ar" ? "en" : "ar"
          }))}
          style={styles.languageButton}
        >
          <Text style={styles.languageButtonText}>{t("language")}</Text>
        </Pressable>
      </View>
    );
  }

  function renderHome(): React.JSX.Element {
    return (
      <View>
        <View style={styles.hero}>
          <Text style={styles.heroKicker}>{t("heroKicker")}</Text>
          <Text style={[styles.heroTitle, isArabic ? styles.textRtl : styles.textLtr]}>{t("heroTitle")}</Text>
          <Text style={[styles.heroBody, isArabic ? styles.textRtl : styles.textLtr]}>{t("heroBody")}</Text>
          <Pressable style={[styles.heroButton, isArabic ? styles.rowRtl : styles.rowLtr]} onPress={() => setActiveTab("studio")}>
            <Text style={styles.heroButtonText}>{t("startNow")}</Text>
            <Text style={styles.heroButtonArrow}>{isArabic ? "←" : "→"}</Text>
          </Pressable>
          <View style={styles.heroOrb} />
        </View>

        <View style={[styles.metricsRow, isArabic ? styles.rowRtl : styles.rowLtr]}>
          <Metric value={String(data.formulas.length)} label={t("savedFormulas")} />
          <Metric value={String(INGREDIENTS.length)} label={t("materials")} />
          <Metric value={String(activeBatches.length)} label={t("agingBatches")} />
        </View>

        <SectionHeading title={t("recent")} action={t("viewAll")} onAction={() => setActiveTab("home")} />
        {data.formulas.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}><Text style={styles.emptyIconText}>✳</Text></View>
            <Text style={styles.emptyTitle}>{t("noFormulas")}</Text>
            <Pressable onPress={() => setActiveTab("studio")} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>{t("createFirst")}</Text>
            </Pressable>
          </View>
        ) : (
          data.formulas.slice(0, 3).map((formula) => (
            <FormulaCard
              key={formula.id}
              formula={formula}
              language={language}
              detail={formulaPartsText(formula)}
              labelVolume={t("volume")}
              mlLabel={t("ml")}
              labelConcentration={t("concentration")}
              percentLabel={t("percent")}
            />
          ))
        )}

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>{isArabic ? "ملاحظة المختبر" : "LAB NOTE"}</Text>
          <Text style={[styles.tipText, isArabic ? styles.textRtl : styles.textLtr]}>{t("noteSafety")}</Text>
        </View>
      </View>
    );
  }

  function renderStudio(): React.JSX.Element {
    return (
      <View>
        <ScreenIntro title={t("studioTitle")} body={t("studioBody")} />
        <View style={styles.card}>
          <FieldLabel text={t("formulaName")} />
          <TextInput
            value={formulaName}
            onChangeText={setFormulaName}
            placeholder={t("formulaPlaceholder")}
            placeholderTextColor="#AAA2A9"
            style={[styles.input, isArabic ? styles.textRtl : styles.textLtr]}
            returnKeyType="done"
          />
          <View style={[styles.twoFields, isArabic ? styles.rowRtl : styles.rowLtr]}>
            <View style={styles.fieldHalf}>
              <FieldLabel text={`${t("volume")} (${t("ml")})`} />
              <TextInput
                value={volume}
                onChangeText={setVolume}
                keyboardType="decimal-pad"
                style={styles.inputNumeric}
              />
            </View>
            <View style={styles.fieldHalf}>
              <FieldLabel text={`${t("concentration")} (${t("percent")})`} />
              <TextInput
                value={concentration}
                onChangeText={setConcentration}
                keyboardType="decimal-pad"
                style={styles.inputNumeric}
              />
            </View>
          </View>
          <View style={[styles.calculationBox, isArabic ? styles.rowRtl : styles.rowLtr]}>
            <View style={styles.calculationCell}>
              <Text style={styles.calculationLabel}>{t("concentrate")}</Text>
              <Text style={styles.calculationValue}>{formatAmount(concentrateMl)} {t("ml")}</Text>
            </View>
            <View style={styles.calculationDivider} />
            <View style={styles.calculationCell}>
              <Text style={styles.calculationLabel}>{t("solvent")}</Text>
              <Text style={styles.calculationValue}>{formatAmount(solventMl)} {t("ml")}</Text>
            </View>
          </View>
        </View>

        <SectionHeading title={t("formulaParts")} />
        {parts.map((part, index) => {
          const ingredient = INGREDIENTS.find((item) => item.id === part.ingredientId);
          const amount = concentrateMl * part.percentage / 100;
          return (
            <View key={index} style={styles.partCard}>
              <View style={[styles.partTop, isArabic ? styles.rowRtl : styles.rowLtr]}>
                <View style={styles.partNumber}><Text style={styles.partNumberText}>0{index + 1}</Text></View>
                <View style={styles.partMain}>
                  <Text style={styles.partRole}>{index === 0 ? t("top") : index === 1 ? t("heart") : t("base")}</Text>
                  <Pressable style={styles.materialSelect} onPress={() => setPickerRow(index)}>
                    <Text style={styles.materialSelectText}>{ingredient ? displayName(ingredient, language) : t("selectMaterial")}</Text>
                    <Text style={styles.materialSelectChevron}>⌄</Text>
                  </Pressable>
                </View>
                <View style={styles.partAmount}>
                  <Text style={styles.partAmountValue}>{formatAmount(amount)}</Text>
                  <Text style={styles.partAmountUnit}>{t("ml")}</Text>
                </View>
              </View>
              <View style={[styles.partBottom, isArabic ? styles.rowRtl : styles.rowLtr]}>
                <Text style={styles.partRatioLabel}>{t("ratio")}</Text>
                <View style={[styles.stepper, isArabic ? styles.rowRtl : styles.rowLtr]}>
                  <Pressable onPress={() => updateRatio(index, -5)} disabled={index === 2 || part.percentage <= 0} style={styles.stepperButton}>
                    <Text style={styles.stepperText}>−</Text>
                  </Pressable>
                  <Text style={styles.ratioValue}>{part.percentage}{t("percent")}</Text>
                  <Pressable onPress={() => updateRatio(index, 5)} disabled={index === 2 || part.percentage >= 100} style={styles.stepperButton}>
                    <Text style={styles.stepperText}>+</Text>
                  </Pressable>
                </View>
              </View>
              {index === 2 ? <Text style={[styles.helperText, isArabic ? styles.textRtl : styles.textLtr]}>{t("ratioAuto")}</Text> : null}
            </View>
          );
        })}

        <View style={[styles.ratioSummary, isArabic ? styles.rowRtl : styles.rowLtr]}>
          <Text style={styles.ratioSummaryLabel}>{t("sum")}</Text>
          <Text style={styles.ratioSummaryValue}>{ratioTotal}{t("percent")}</Text>
        </View>
        <Pressable onPress={saveFormula} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>{t("saveFormula")}</Text>
        </Pressable>
        <Text style={[styles.safetyText, isArabic ? styles.textRtl : styles.textLtr]}>{t("noteSafety")}</Text>
      </View>
    );
  }

  function renderLibrary(): React.JSX.Element {
    const families: Array<IngredientFamily | "all"> = ["all", "citrus", "floral", "woody", "amber", "musk", "solvent"];
    return (
      <View>
        <ScreenIntro title={t("libraryTitle")} body={t("libraryBody")} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t("search")}
          placeholderTextColor="#AAA2A9"
          style={[styles.input, isArabic ? styles.textRtl : styles.textLtr]}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {families.map((family) => (
            <Pressable
              key={family}
              onPress={() => setFamilyFilter(family)}
              style={[styles.filterChip, familyFilter === family && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, familyFilter === family && styles.filterChipTextActive]}>
                {family === "all" ? t("all") : displayFamily(family, language)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        {filteredIngredients.length === 0 ? (
          <View style={styles.emptyCard}><Text style={styles.emptyTitle}>{t("emptySearch")}</Text></View>
        ) : filteredIngredients.map((item) => (
          <IngredientCard key={item.id} ingredient={item} language={language} roleLabel={t("role")} volatilityLabel={t("volatility")} />
        ))}
      </View>
    );
  }

  function renderAging(): React.JSX.Element {
    return (
      <View>
        <ScreenIntro title={t("agingTitle")} body={t("agingBody")} />
        {latestFormula ? (
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>{t("recent")}</Text>
            <Text style={styles.agingFormulaName}>{latestFormula.name}</Text>
            <Pressable onPress={() => setShowAgingNote((value) => !value)} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>{t("startAging")}</Text>
            </Pressable>
            {showAgingNote ? (
              <View style={styles.noteArea}>
                <TextInput
                  value={agingNote}
                  onChangeText={setAgingNote}
                  placeholder={t("notePlaceholder")}
                  placeholderTextColor="#AAA2A9"
                  multiline
                  style={[styles.input, styles.noteInput, isArabic ? styles.textRtl : styles.textLtr]}
                />
                <Pressable onPress={startMaturation} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>{t("confirm")}</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={styles.emptyCard}><Text style={styles.emptyTitle}>{t("noFormulaForAging")}</Text></View>
        )}

        <SectionHeading title={t("agingTitle")} />
        {data.maturation.length === 0 ? (
          <View style={styles.emptyCard}><Text style={styles.emptyTitle}>{t("noAging")}</Text></View>
        ) : data.maturation.map((entry) => {
          const elapsedDays = daysSince(entry.startedAt);
          const progress = entry.completed ? 100 : Math.min(100, Math.round(elapsedDays / entry.targetDays * 100));
          return (
            <View key={entry.id} style={styles.card}>
              <View style={[styles.agingHeader, isArabic ? styles.rowRtl : styles.rowLtr]}>
                <View style={styles.agingTitleBlock}>
                  <Text style={styles.agingFormulaName}>{entry.formulaName}</Text>
                  <Text style={styles.mutedSmall}>{t("started")}: {new Date(entry.startedAt).toLocaleDateString(isArabic ? "ar" : "en")}</Text>
                </View>
                <View style={[styles.statusPill, entry.completed ? styles.statusComplete : styles.statusActive]}>
                  <Text style={[styles.statusText, entry.completed ? styles.statusTextComplete : styles.statusTextActive]}>{entry.completed ? t("completed") : t("active")}</Text>
                </View>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <View style={[styles.progressMeta, isArabic ? styles.rowRtl : styles.rowLtr]}>
                <Text style={styles.mutedSmall}>{elapsedDays} {t("days")}</Text>
                <Text style={styles.mutedSmall}>{t("target")}: {entry.targetDays} {t("days")}</Text>
              </View>
              {entry.note ? <Text style={[styles.agingNote, isArabic ? styles.textRtl : styles.textLtr]}>{entry.note}</Text> : null}
              {!entry.completed ? (
                <Pressable onPress={() => completeMaturation(entry.id)} style={styles.completeButton}>
                  <Text style={styles.completeButtonText}>{t("finish")}</Text>
                </Pressable>
              ) : null}
            </View>
          );
        })}
      </View>
    );
  }

  function renderKnowledge(): React.JSX.Element {
    return (
      <View>
        <ScreenIntro title={t("knowledgeTitle")} body={t("knowledgeBody")} />
        <SectionHeading title={t("families")} />
        {FAMILY_CONTENT.map((family) => (
          <View key={family.id} style={styles.familyCard}>
            <View style={styles.familyIcon}><Text style={styles.familyIconText}>{family.id === "citrus" ? "◌" : family.id === "floral" ? "✿" : family.id === "woody" ? "⌁" : family.id === "amber" ? "◇" : "〰"}</Text></View>
            <Text style={styles.familyTitle}>{language === "ar" ? family.titleAr : family.titleEn}</Text>
            <Text style={[styles.familyDescription, isArabic ? styles.textRtl : styles.textLtr]}>{language === "ar" ? family.descriptionAr : family.descriptionEn}</Text>
            <Text style={[styles.familyExamples, isArabic ? styles.textRtl : styles.textLtr]}>{language === "ar" ? family.examplesAr : family.examplesEn}</Text>
          </View>
        ))}
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>{isArabic ? "قاعدة بناء الهرم" : "PYRAMID PRINCIPLE"}</Text>
          <Text style={[styles.tipText, isArabic ? styles.textRtl : styles.textLtr]}>
            {isArabic
              ? "المقدمة تمنح الانطباع الأول، والقلب يحمل شخصية العطر، أما القاعدة فتمنح العمق والأثر المتبقي. هذه أدوار إرشادية وليست حدودًا ثابتة."
              : "The top creates the first impression, the heart carries the perfume's character, and the base adds depth and lasting presence. These are guidelines, not rigid rules."}
          </Text>
        </View>
      </View>
    );
  }

  function renderScreen(): React.JSX.Element {
    switch (activeTab) {
      case "studio": return renderStudio();
      case "library": return renderLibrary();
      case "aging": return renderAging();
      case "knowledge": return renderKnowledge();
      default: return renderHome();
    }
  }

  if (!ready) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.loading}><Text style={styles.brandName}>SCENT LAB</Text><Text style={styles.mutedSmall}>{t("loading")}</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {renderHeader()}
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentInner}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {renderScreen()}
        </ScrollView>
        <View style={[styles.tabBar, isArabic ? styles.rowRtl : styles.rowLtr]}>
          {TAB_KEYS.map((key) => (
            <Pressable key={key} onPress={() => setActiveTab(key)} style={[styles.tabItem, activeTab === key && styles.tabItemActive]}>
              <Text style={[styles.tabIcon, activeTab === key && styles.tabIconActive]}>
                {key === "home" ? "⌂" : key === "studio" ? "✳" : key === "library" ? "◈" : key === "aging" ? "◷" : "⌘"}
              </Text>
              <Text style={[styles.tabLabel, activeTab === key && styles.tabLabelActive]}>{t(key)}</Text>
            </Pressable>
          ))}
        </View>
      </KeyboardAvoidingView>

      <Modal visible={pickerRow !== null} transparent animationType="slide" onRequestClose={() => setPickerRow(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.pickerSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{t("selectMaterial")}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {INGREDIENTS.filter((item) => item.family !== "solvent").map((item) => (
                <Pressable
                  key={item.id}
                  style={[styles.pickerItem, isArabic ? styles.rowRtl : styles.rowLtr]}
                  onPress={() => {
                    if (pickerRow !== null) {
                      setParts((current) => current.map((part, index) =>
                        index === pickerRow ? { ...part, ingredientId: item.id } : part
                      ));
                    }
                    setPickerRow(null);
                  }}
                >
                  <Text style={styles.pickerItemName}>{displayName(item, language)}</Text>
                  <Text style={styles.pickerItemFamily}>{displayFamily(item.family, language)}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => setPickerRow(null)} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>{t("confirm")}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Metric({ value, label }: { value: string; label: string }): React.JSX.Element {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function SectionHeading({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }): React.JSX.Element {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && onAction ? <Pressable onPress={onAction}><Text style={styles.sectionAction}>{action}</Text></Pressable> : null}
    </View>
  );
}

function ScreenIntro({ title, body }: { title: string; body: string }): React.JSX.Element {
  return (
    <View style={styles.screenIntro}>
      <Text style={styles.screenTitle}>{title}</Text>
      <Text style={styles.screenBody}>{body}</Text>
    </View>
  );
}

function FieldLabel({ text }: { text: string }): React.JSX.Element {
  return <Text style={styles.fieldLabel}>{text}</Text>;
}

function FormulaCard({
  formula,
  language,
  detail,
  labelVolume,
  mlLabel,
  labelConcentration,
  percentLabel
}: {
  formula: Formula;
  language: Language;
  detail: string;
  labelVolume: string;
  mlLabel: string;
  labelConcentration: string;
  percentLabel: string;
}): React.JSX.Element {
  return (
    <View style={styles.card}>
      <View style={styles.formulaCardHeader}>
        <View style={styles.formulaSymbol}><Text style={styles.formulaSymbolText}>✳</Text></View>
        <View style={styles.formulaTitleBlock}>
          <Text style={styles.formulaName}>{formula.name}</Text>
          <Text style={styles.mutedSmall}>{new Date(formula.createdAt).toLocaleDateString(language === "ar" ? "ar" : "en")}</Text>
        </View>
      </View>
      <Text style={styles.formulaDetail}>{detail}</Text>
      <View style={[styles.formulaMeta, language === "ar" ? styles.rowRtl : styles.rowLtr]}>
        <Text style={styles.formulaMetaText}>{labelVolume}: {formatAmount(formula.volumeMl)} {mlLabel}</Text>
        <Text style={styles.formulaMetaText}>{labelConcentration}: {formula.concentration}{percentLabel}</Text>
      </View>
    </View>
  );
}

function IngredientCard({
  ingredient,
  language,
  roleLabel,
  volatilityLabel
}: {
  ingredient: Ingredient;
  language: Language;
  roleLabel: string;
  volatilityLabel: string;
}): React.JSX.Element {
  const isArabic = language === "ar";
  return (
    <View style={styles.ingredientCard}>
      <View style={[styles.ingredientHeader, isArabic ? styles.rowRtl : styles.rowLtr]}>
        <View style={styles.ingredientGlyph}><Text style={styles.ingredientGlyphText}>✧</Text></View>
        <View style={styles.ingredientNameBlock}>
          <Text style={styles.ingredientName}>{displayName(ingredient, language)}</Text>
          <Text style={styles.ingredientFamily}>{displayFamily(ingredient.family, language)}</Text>
        </View>
        <View style={styles.ingredientRole}><Text style={styles.ingredientRoleText}>{isArabic ? ingredient.roleAr : ingredient.roleEn}</Text></View>
      </View>
      <Text style={[styles.ingredientDescription, isArabic ? styles.textRtl : styles.textLtr]}>{isArabic ? ingredient.descriptionAr : ingredient.descriptionEn}</Text>
      <View style={[styles.ingredientFooter, isArabic ? styles.rowRtl : styles.rowLtr]}>
        <Text style={styles.ingredientFooterText}>{roleLabel}: {isArabic ? ingredient.roleAr : ingredient.roleEn}</Text>
        <Text style={styles.ingredientFooterText}>{isArabic ? ingredient.volatilityAr : ingredient.volatilityEn}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  shell: { flex: 1, backgroundColor: COLORS.paper },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    backgroundColor: COLORS.paper
  },
  brandBlock: { alignItems: "center", gap: 10 },
  rowRtl: { flexDirection: "row-reverse" },
  rowLtr: { flexDirection: "row" },
  textRtl: { textAlign: "right", writingDirection: "rtl" },
  textLtr: { textAlign: "left", writingDirection: "ltr" },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: COLORS.plum,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.gold
  },
  brandMarkText: { color: COLORS.goldLight, fontSize: 21, fontWeight: "700", fontStyle: "italic" },
  brandName: { fontSize: 15, fontWeight: "800", letterSpacing: 2.2, color: COLORS.ink },
  brandTagline: { fontSize: 10, color: COLORS.muted, marginTop: 2 },
  languageButton: {
    minWidth: 42,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white
  },
  languageButtonText: { color: COLORS.plum, fontSize: 12, fontWeight: "800" },
  content: { flex: 1 },
  contentInner: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 26 },
  hero: {
    backgroundColor: COLORS.plum,
    borderRadius: 25,
    padding: 23,
    minHeight: 240,
    overflow: "hidden",
    justifyContent: "center"
  },
  heroKicker: { color: COLORS.goldLight, fontSize: 9, letterSpacing: 2.4, fontWeight: "800", marginBottom: 13 },
  heroTitle: { color: COLORS.white, fontSize: 29, lineHeight: 39, fontWeight: "800", maxWidth: "88%" },
  heroBody: { color: "#D7CFD8", fontSize: 12, lineHeight: 21, marginTop: 12, maxWidth: "88%" },
  heroButton: {
    alignSelf: "flex-start",
    marginTop: 18,
    backgroundColor: COLORS.gold,
    borderRadius: 13,
    paddingHorizontal: 15,
    paddingVertical: 11,
    gap: 12,
    alignItems: "center"
  },
  heroButtonText: { color: COLORS.plum, fontSize: 12, fontWeight: "800" },
  heroButtonArrow: { color: COLORS.plum, fontSize: 15, fontWeight: "800" },
  heroOrb: {
    width: 125,
    height: 125,
    borderRadius: 65,
    borderWidth: 1,
    borderColor: "rgba(232,216,189,0.22)",
    position: "absolute",
    right: -43,
    top: -38
  },
  metricsRow: { gap: 9, marginTop: 13 },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 9,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.line
  },
  metricValue: { fontSize: 21, fontWeight: "800", color: COLORS.plum },
  metricLabel: { fontSize: 9, color: COLORS.muted, textAlign: "center", marginTop: 5 },
  sectionHeading: { marginTop: 25, marginBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.ink },
  sectionAction: { fontSize: 11, color: COLORS.gold, fontWeight: "700" },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: COLORS.line
  },
  formulaCardHeader: { flexDirection: "row", alignItems: "center", gap: 11 },
  formulaSymbol: { width: 38, height: 38, borderRadius: 13, backgroundColor: COLORS.amberLight, alignItems: "center", justifyContent: "center" },
  formulaSymbolText: { color: COLORS.gold, fontSize: 19 },
  formulaTitleBlock: { flex: 1 },
  formulaName: { fontSize: 14, fontWeight: "800", color: COLORS.ink, textAlign: "left" },
  mutedSmall: { fontSize: 10, color: COLORS.muted, marginTop: 4 },
  formulaDetail: { color: COLORS.muted, fontSize: 11, lineHeight: 19, marginTop: 13, textAlign: "left" },
  formulaMeta: { justifyContent: "space-between", borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: 10, marginTop: 11 },
  formulaMetaText: { color: COLORS.plumSoft, fontSize: 10, fontWeight: "700" },
  emptyCard: { borderRadius: 18, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.white, padding: 22, alignItems: "center", marginBottom: 12 },
  emptyIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: COLORS.amberLight, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  emptyIconText: { color: COLORS.gold, fontSize: 22 },
  emptyTitle: { fontSize: 12, color: COLORS.muted, textAlign: "center", lineHeight: 20, marginBottom: 12 },
  primaryButton: { borderRadius: 13, paddingVertical: 14, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.plum, marginTop: 14 },
  primaryButtonText: { color: COLORS.white, fontSize: 12, fontWeight: "800" },
  secondaryButton: { borderWidth: 1, borderColor: COLORS.gold, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, alignItems: "center", marginTop: 13 },
  secondaryButtonText: { color: COLORS.plum, fontSize: 11, fontWeight: "800" },
  tipCard: { marginTop: 17, backgroundColor: "#EEE8E0", borderRadius: 17, padding: 16 },
  tipTitle: { fontSize: 9, color: COLORS.gold, fontWeight: "900", letterSpacing: 1.8, marginBottom: 8 },
  tipText: { color: COLORS.plumSoft, fontSize: 11, lineHeight: 19 },
  screenIntro: { marginBottom: 18 },
  screenTitle: { color: COLORS.ink, fontSize: 24, fontWeight: "900", textAlign: "left" },
  screenBody: { color: COLORS.muted, fontSize: 12, lineHeight: 20, marginTop: 7, textAlign: "left" },
  fieldLabel: { color: COLORS.plumSoft, fontSize: 11, fontWeight: "800", marginBottom: 8, textAlign: "left" },
  input: { minHeight: 47, borderWidth: 1, borderColor: COLORS.line, borderRadius: 12, paddingHorizontal: 13, color: COLORS.ink, fontSize: 12, backgroundColor: "#FCFBF9", marginBottom: 13 },
  inputNumeric: { minHeight: 47, borderWidth: 1, borderColor: COLORS.line, borderRadius: 12, paddingHorizontal: 13, color: COLORS.ink, fontSize: 14, fontWeight: "700", backgroundColor: "#FCFBF9", textAlign: "center" },
  twoFields: { gap: 11, marginTop: 3 },
  fieldHalf: { flex: 1 },
  calculationBox: { backgroundColor: COLORS.plum, borderRadius: 14, padding: 14, marginTop: 16, justifyContent: "space-around", alignItems: "center" },
  calculationCell: { flex: 1, alignItems: "center" },
  calculationLabel: { color: "#D2C8D4", fontSize: 10 },
  calculationValue: { color: COLORS.goldLight, fontSize: 18, fontWeight: "800", marginTop: 5 },
  calculationDivider: { width: 1, height: 36, backgroundColor: "#66596A" },
  partCard: { backgroundColor: COLORS.white, borderRadius: 17, padding: 14, borderWidth: 1, borderColor: COLORS.line, marginBottom: 9 },
  partTop: { alignItems: "center", gap: 10 },
  partNumber: { width: 34, height: 34, borderRadius: 11, backgroundColor: COLORS.plum, alignItems: "center", justifyContent: "center" },
  partNumberText: { color: COLORS.goldLight, fontSize: 10, fontWeight: "800" },
  partMain: { flex: 1 },
  partRole: { color: COLORS.muted, fontSize: 9, marginBottom: 5 },
  materialSelect: { flexDirection: "row", alignItems: "center", gap: 9 },
  materialSelectText: { color: COLORS.ink, fontSize: 13, fontWeight: "800" },
  materialSelectChevron: { color: COLORS.gold, fontSize: 17 },
  partAmount: { alignItems: "flex-end", minWidth: 52 },
  partAmountValue: { color: COLORS.plum, fontSize: 16, fontWeight: "900" },
  partAmountUnit: { color: COLORS.muted, fontSize: 9 },
  partBottom: { borderTopWidth: 1, borderTopColor: COLORS.line, marginTop: 12, paddingTop: 10, alignItems: "center", justifyContent: "space-between" },
  partRatioLabel: { color: COLORS.muted, fontSize: 10 },
  stepper: { alignItems: "center", gap: 12 },
  stepperButton: { width: 28, height: 28, borderRadius: 9, backgroundColor: COLORS.paper, alignItems: "center", justifyContent: "center" },
  stepperText: { color: COLORS.plum, fontSize: 16, fontWeight: "800" },
  ratioValue: { color: COLORS.ink, fontSize: 12, fontWeight: "800", minWidth: 38, textAlign: "center" },
  helperText: { color: COLORS.muted, fontSize: 9, marginTop: 8 },
  ratioSummary: { justifyContent: "space-between", paddingVertical: 13, paddingHorizontal: 15, borderRadius: 13, backgroundColor: COLORS.greenLight, marginTop: 5 },
  ratioSummaryLabel: { color: COLORS.green, fontSize: 11, fontWeight: "700" },
  ratioSummaryValue: { color: COLORS.green, fontSize: 14, fontWeight: "900" },
  safetyText: { color: COLORS.muted, fontSize: 10, lineHeight: 17, marginTop: 13 },
  filterRow: { gap: 7, paddingVertical: 11, paddingBottom: 15 },
  filterChip: { borderRadius: 20, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line, paddingHorizontal: 13, paddingVertical: 8 },
  filterChipActive: { backgroundColor: COLORS.plum, borderColor: COLORS.plum },
  filterChipText: { color: COLORS.muted, fontSize: 10, fontWeight: "700" },
  filterChipTextActive: { color: COLORS.white },
  ingredientCard: { backgroundColor: COLORS.white, borderRadius: 17, borderWidth: 1, borderColor: COLORS.line, padding: 15, marginBottom: 10 },
  ingredientHeader: { alignItems: "center", gap: 10 },
  ingredientGlyph: { width: 38, height: 38, borderRadius: 13, backgroundColor: COLORS.amberLight, alignItems: "center", justifyContent: "center" },
  ingredientGlyphText: { color: COLORS.gold, fontSize: 19 },
  ingredientNameBlock: { flex: 1 },
  ingredientName: { color: COLORS.ink, fontSize: 13, fontWeight: "800", textAlign: "left" },
  ingredientFamily: { color: COLORS.muted, fontSize: 10, marginTop: 4, textAlign: "left" },
  ingredientRole: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 10, backgroundColor: COLORS.greenLight },
  ingredientRoleText: { color: COLORS.green, fontSize: 9, fontWeight: "800" },
  ingredientDescription: { color: COLORS.muted, fontSize: 11, lineHeight: 19, marginTop: 12 },
  ingredientFooter: { borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: 10, marginTop: 10, justifyContent: "space-between", flexWrap: "wrap", gap: 5 },
  ingredientFooterText: { color: COLORS.plumSoft, fontSize: 9 },
  agingFormulaName: { color: COLORS.ink, fontSize: 14, fontWeight: "800", textAlign: "left", marginBottom: 5 },
  noteArea: { marginTop: 7 },
  noteInput: { minHeight: 80, textAlignVertical: "top", paddingTop: 12 },
  agingHeader: { alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
  agingTitleBlock: { flex: 1 },
  statusPill: { borderRadius: 10, paddingHorizontal: 9, paddingVertical: 6 },
  statusActive: { backgroundColor: COLORS.amberLight },
  statusComplete: { backgroundColor: COLORS.greenLight },
  statusText: { fontSize: 9, fontWeight: "800" },
  statusTextActive: { color: "#96703E" },
  statusTextComplete: { color: COLORS.green },
  progressTrack: { height: 7, borderRadius: 5, backgroundColor: COLORS.line, overflow: "hidden", marginTop: 15 },
  progressFill: { height: 7, borderRadius: 5, backgroundColor: COLORS.gold },
  progressMeta: { justifyContent: "space-between", marginTop: 7 },
  agingNote: { color: COLORS.muted, fontSize: 11, lineHeight: 18, marginTop: 12 },
  completeButton: { borderRadius: 11, backgroundColor: COLORS.greenLight, paddingVertical: 10, alignItems: "center", marginTop: 13 },
  completeButtonText: { color: COLORS.green, fontSize: 10, fontWeight: "800" },
  familyCard: { backgroundColor: COLORS.white, borderRadius: 17, borderWidth: 1, borderColor: COLORS.line, padding: 16, marginBottom: 10 },
  familyIcon: { width: 37, height: 37, borderRadius: 13, backgroundColor: COLORS.amberLight, alignItems: "center", justifyContent: "center", marginBottom: 11 },
  familyIconText: { color: COLORS.gold, fontSize: 20 },
  familyTitle: { color: COLORS.ink, fontSize: 14, fontWeight: "900", textAlign: "left" },
  familyDescription: { color: COLORS.muted, fontSize: 11, lineHeight: 19, marginTop: 7 },
  familyExamples: { color: COLORS.gold, fontSize: 10, fontWeight: "800", marginTop: 10 },
  tabBar: { backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.line, paddingHorizontal: 5, paddingTop: 8, paddingBottom: Platform.OS === "ios" ? 13 : 9, justifyContent: "space-around" },
  tabItem: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 5, borderRadius: 12, gap: 3 },
  tabItemActive: { backgroundColor: "#F3EEE7" },
  tabIcon: { fontSize: 17, color: "#A49BA5" },
  tabIconActive: { color: COLORS.gold },
  tabLabel: { fontSize: 9, color: COLORS.muted, fontWeight: "600" },
  tabLabelActive: { color: COLORS.plum, fontWeight: "900" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(25,19,28,0.48)", justifyContent: "flex-end" },
  pickerSheet: { maxHeight: "78%", backgroundColor: COLORS.paper, borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 20, paddingBottom: 28 },
  modalHandle: { width: 42, height: 4, backgroundColor: "#D5CDD4", borderRadius: 3, alignSelf: "center", marginBottom: 17 },
  modalTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "900", marginBottom: 12, textAlign: "left" },
  pickerItem: { backgroundColor: COLORS.white, borderRadius: 12, borderWidth: 1, borderColor: COLORS.line, padding: 14, marginBottom: 7, justifyContent: "space-between", alignItems: "center" },
  pickerItemName: { color: COLORS.ink, fontSize: 12, fontWeight: "800" },
  pickerItemFamily: { color: COLORS.muted, fontSize: 10 }
});

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { message: string | null }
> {
  state: { message: string | null } = { message: null };

  static getDerivedStateFromError(error: unknown): { message: string } {
    return {
      message: error instanceof Error ? error.message : String(error)
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error("SCENT LAB render failure", error, info.componentStack);
  }

  render(): React.ReactNode {
    if (this.state.message) {
      return (
        <SafeAreaView style={styles.safe}>
          <StatusBar barStyle="dark-content" />
          <View style={{ flex: 1, justifyContent: "center", padding: 24 }}>
            <Text style={{ color: COLORS.plum, fontSize: 22, fontWeight: "900", marginBottom: 12 }}>
              SCENT LAB
            </Text>
            <Text style={{ color: COLORS.ink, fontSize: 16, fontWeight: "800", marginBottom: 8 }}>
              حدث خطأ أثناء تشغيل التطبيق
            </Text>
            <Text style={{ color: COLORS.muted, fontSize: 12, lineHeight: 20 }}>
              {this.state.message}
            </Text>
            <Text style={{ color: COLORS.muted, fontSize: 11, lineHeight: 18, marginTop: 16 }}>
              أغلق التطبيق وافتحه مجددًا. إذا استمر الخطأ، أرسل هذه الرسالة للدعم.
            </Text>
          </View>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

export default function RootApp(): React.JSX.Element {
  return (
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  );
}
