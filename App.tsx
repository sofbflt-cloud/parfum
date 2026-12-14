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
import { INGREDIENTS } from "./src/data";
import { loadAppState, saveAppState } from "./src/storage";
import type { Formula, FormulaPart, Ingredient, IngredientFamily, MaturationEntry, PersistedState } from "./src/types";

const C = {
  paper: "#F2F0E9", paper2: "#E9E5DA", white: "#FFFEFA", ink: "#182D2A",
  ink2: "#24403A", ink3: "#34534B", copper: "#B66E4B", copperSoft: "#E9D4C5",
  sage: "#AAB5A0", sageSoft: "#E2E8DC", sand: "#D8C7A7", muted: "#7D8178",
  line: "#E2DED3", danger: "#A64E45"
};
type Tab = "home" | "discover" | "studio" | "materials" | "journal";
type JournalMode = "formulas" | "maturation";
const INITIAL: PersistedState = { formulas: [], maturation: [], language: "ar" };
const FAMILY: Record<IngredientFamily, { title: string; symbol: string; tint: string }> = {
  citrus: { title: "حمضي", symbol: "◉", tint: "#E7D8A7" },
  floral: { title: "زهري", symbol: "✿", tint: "#E5C9C4" },
  woody: { title: "خشبي", symbol: "⌁", tint: "#CBBDA6" },
  amber: { title: "عنبر", symbol: "◒", tint: "#E8C9A5" },
  musk: { title: "مسكي", symbol: "◌", tint: "#D6D5C9" },
  fixative: { title: "مثبّت", symbol: "◇", tint: "#C5D0C4" },
  solvent: { title: "مذيب", symbol: "〰", tint: "#D2DCE0" }
};
const PRESETS = [
  { id: "daylight", title: "ضوء الصباح", subtitle: "نظيف · مشرق · يومي", season: "ربيع / صيف", weight: "خفيف", mood: "انتعاش", color: "#D9C58F", parts: [{ ingredientId: "bergamot", percentage: 45 }, { ingredientId: "lemon", percentage: 25 }, { ingredientId: "cedar", percentage: 30 }] },
  { id: "velvet", title: "مخمل الورد", subtitle: "زهري · ناعم · أنيق", season: "ربيع / خريف", weight: "متوسط", mood: "أناقة", color: "#B77D7A", parts: [{ ingredientId: "rose", percentage: 45 }, { ingredientId: "jasmine", percentage: 25 }, { ingredientId: "musk", percentage: 30 }] },
  { id: "night", title: "ليل العنبر", subtitle: "دافئ · عميق · غني", season: "خريف / شتاء", weight: "ثقيل", mood: "دفء", color: "#A8754F", parts: [{ ingredientId: "vanilla", percentage: 35 }, { ingredientId: "sandalwood", percentage: 35 }, { ingredientId: "ambroxan", percentage: 30 }] },
  { id: "green", title: "غابة هادئة", subtitle: "أخضر · خشبي · متزن", season: "خريف / ربيع", weight: "متوسط", mood: "هدوء", color: "#74836C", parts: [{ ingredientId: "vetiver", percentage: 40 }, { ingredientId: "lavender", percentage: 25 }, { ingredientId: "cedar", percentage: 35 }] }
];

function makeId(): string { return String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8); }
function amount(value: number): string { return Number.isFinite(value) ? value.toFixed(2).replace(/\.00$/, "") : "0"; }
function daysSince(date: string): number {
  const time = Date.parse(date);
  return Number.isFinite(time) && time < Date.now() ? Math.floor((Date.now() - time) / 86400000) : 0;
}
function ingredientName(item: Ingredient | undefined): string { return item?.nameAr ?? "مادة غير معروفة"; }
function partDescription(parts: FormulaPart[]): string {
  return parts.map((part) => {
    const item = INGREDIENTS.find((entry) => entry.id === part.ingredientId);
    return ingredientName(item) + " " + part.percentage + "%";
  }).join("  ·  ");
}

export default function RootApp(): React.JSX.Element {
  const [state, setState] = useState<PersistedState>(INITIAL);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [journalMode, setJournalMode] = useState<JournalMode>("formulas");
  const [formulaName, setFormulaName] = useState("");
  const [volume, setVolume] = useState("50");
  const [concentration, setConcentration] = useState("20");
  const [parts, setParts] = useState<FormulaPart[]>([
    { ingredientId: "bergamot", percentage: 35 },
    { ingredientId: "rose", percentage: 40 },
    { ingredientId: "cedar", percentage: 25 }
  ]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);
  const [pickerSearch, setPickerSearch] = useState("");
  const [familyFilter, setFamilyFilter] = useState<IngredientFamily | "all">("all");
  const [librarySearch, setLibrarySearch] = useState("");
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null);
  const [selectedFormula, setSelectedFormula] = useState<Formula | null>(null);
  const [agingFormula, setAgingFormula] = useState<Formula | null>(null);
  const [agingNote, setAgingNote] = useState("");
  const [batchDays, setBatchDays] = useState("21");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let mounted = true;
    loadAppState()
      .then((saved) => { if (mounted && saved) setState(saved); })
      .catch((error) => console.warn("SCENT LAB state hydration failed", error))
      .finally(() => { if (mounted) setReady(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (ready) saveAppState(state).catch((error) => console.warn("SCENT LAB persistence failed", error));
  }, [state, ready]);

  const volumeValue = Math.max(0, Number.parseFloat(volume) || 0);
  const concentrationValue = Math.min(100, Math.max(0, Number.parseFloat(concentration) || 0));
  const concentrateMl = volumeValue * concentrationValue / 100;
  const solventMl = Math.max(0, volumeValue - concentrateMl);
  const ratioTotal = parts.reduce((sum, part) => sum + part.percentage, 0);
  const activeBatches = state.maturation.filter((entry) => !entry.completed);

  const filteredMaterials = useMemo(() => {
    const query = librarySearch.trim().toLocaleLowerCase();
    return INGREDIENTS.filter((item) =>
      (familyFilter === "all" || item.family === familyFilter) &&
      (!query || (item.nameAr + " " + item.nameEn).toLocaleLowerCase().includes(query))
    );
  }, [familyFilter, librarySearch]);

  const pickerMaterials = useMemo(() => {
    const query = pickerSearch.trim().toLocaleLowerCase();
    return INGREDIENTS.filter((item) => !query || (item.nameAr + " " + item.nameEn).toLocaleLowerCase().includes(query));
  }, [pickerSearch]);

  function updatePartRatio(index: number, delta: number): void {
    const last = parts.length - 1;
    if (index === last) return;
    setParts((current) => {
      const next = current.map((part) => ({ ...part }));
      const occupied = next.reduce((sum, part, i) => i !== index && i !== last ? sum + part.percentage : sum, 0);
      const limit = 100 - occupied;
      const desired = Math.max(0, Math.min(limit, next[index].percentage + delta));
      const change = desired - next[index].percentage;
      if (next[last].percentage - change < 0) return current;
      next[index].percentage = desired;
      next[last].percentage -= change;
      return next;
    });
  }

  function openNewFormula(preset?: typeof PRESETS[number]): void {
    if (preset) {
      setFormulaName(preset.title);
      setParts(preset.parts.map((part) => ({ ...part })));
    } else {
      setFormulaName("");
      setParts([{ ingredientId: "bergamot", percentage: 35 }, { ingredientId: "rose", percentage: 40 }, { ingredientId: "cedar", percentage: 25 }]);
    }
    setVolume("50");
    setConcentration("20");
    setTab("studio");
  }

  function openPicker(index: number | null): void {
    setPickerIndex(index);
    setPickerSearch("");
    setPickerOpen(true);
  }

  function addMaterial(ingredient: Ingredient): void {
    if (parts.length >= 8) {
      Alert.alert("وصلت للحد", "يمكن إضافة 8 مواد كحد أقصى في التركيبة الواحدة.");
      return;
    }
    const last = parts.length - 1;
    if (parts[last].percentage < 5) {
      Alert.alert("النسبة غير كافية", "ارفع نسبة القاعدة قبل إضافة مادة جديدة.");
      return;
    }
    setParts((current) => {
      const next = current.map((part) => ({ ...part }));
      next[next.length - 1].percentage -= 5;
      next.push({ ingredientId: ingredient.id, percentage: 5 });
      return next;
    });
    setPickerOpen(false);
    setPickerIndex(null);
    setPickerSearch("");
  }

  function chooseMaterial(ingredient: Ingredient): void {
    if (pickerIndex === null) return;
    setParts((current) => current.map((part, index) =>
      index === pickerIndex ? { ...part, ingredientId: ingredient.id } : part
    ));
    setPickerOpen(false);
    setPickerIndex(null);
    setPickerSearch("");
  }

  function removeMaterial(index: number): void {
    if (parts.length <= 2) {
      Alert.alert("التركيبة تحتاج مادتين على الأقل", "احتفظ بمادتين على الأقل لبناء التركيبة.");
      return;
    }
    setParts((current) => {
      const next = current.filter((_, i) => i !== index).map((part) => ({ ...part }));
      const restored = current[index]?.percentage ?? 0;
      next[next.length - 1].percentage += restored;
      return next;
    });
  }

  function saveFormula(): void {
    const cleanName = formulaName.trim();
    if (!cleanName) { Alert.alert("اسم التركيبة مطلوب", "اكتب اسمًا يعبّر عن الرائحة التي صنعتها."); return; }
    if (volumeValue < 5 || volumeValue > 500) { Alert.alert("حجم غير مناسب", "استخدم حجمًا بين 5 و500 مل."); return; }
    if (concentrationValue < 1 || concentrationValue > 40) { Alert.alert("تركيز غير مناسب", "للتجارب الأولية اختر تركيزًا بين 1٪ و40٪."); return; }
    if (parts.length < 2 || Math.round(ratioTotal * 100) / 100 !== 100) { Alert.alert("راجع نسب التركيبة", "يجب أن يكون مجموع نسب المواد 100٪ بالضبط."); return; }

    const formula: Formula = {
      id: makeId(),
      name: cleanName,
      volumeMl: volumeValue,
      concentration: concentrationValue,
      parts: parts.map((part) => ({ ...part })),
      createdAt: new Date().toISOString()
    };
    setState((current) => ({ ...current, formulas: [formula, ...current.formulas] }));
    setFormulaName("");
    setTab("journal");
    setJournalMode("formulas");
    setNotice("تم حفظ التركيبة في مختبرك.");
  }

  function startMaturation(formula: Formula): void {
    const target = Math.max(1, Math.min(180, Number.parseInt(batchDays, 10) || 21));
    const entry: MaturationEntry = {
      id: makeId(), formulaId: formula.id, formulaName: formula.name,
      startedAt: new Date().toISOString(), targetDays: target, note: agingNote.trim(), completed: false
    };
    setState((current) => ({ ...current, maturation: [entry, ...current.maturation] }));
    setAgingFormula(null);
    setAgingNote("");
    setBatchDays("21");
    setJournalMode("maturation");
    setTab("journal");
    setNotice("بدأت متابعة تعتيق التركيبة.");
  }

  function completeMaturation(id: string): void {
    setState((current) => ({
      ...current,
      maturation: current.maturation.map((entry) => entry.id === id ? { ...entry, completed: true } : entry)
    }));
    setNotice("تم تحديث حالة دفعة التعتيق.");
  }

  function copyFormula(formula: Formula): void {
    setFormulaName(formula.name + " – نسخة");
    setVolume(String(formula.volumeMl));
    setConcentration(String(formula.concentration));
    setParts(formula.parts.map((part) => ({ ...part })));
    setSelectedFormula(null);
    setTab("studio");
  }

  function renderHeader(): React.JSX.Element {
    return (
      <View style={styles.header}>
        <View style={styles.brand}>
          <View style={styles.brandSeal}><Text style={styles.brandSealText}>S</Text></View>
          <View><Text style={styles.brandName}>SCENT LAB</Text><Text style={styles.brandSub}>ATELIER DE PARFUM</Text></View>
        </View>
        <View style={styles.headerRight}><View style={styles.statusDot} /><Text style={styles.headerStatus}>مساحة العمل</Text></View>
      </View>
    );
  }

  function renderHome(): React.JSX.Element {
    return (
      <View>
        <View style={styles.greetingRow}>
          <View><Text style={styles.eyebrow}>مساحة الإبداع العطري  /  01</Text><Text style={styles.greeting}>مرحبًا بك في مختبرك</Text></View>
          <Text style={styles.dateStamp}>{new Date().toLocaleDateString("ar-DZ", { day: "2-digit", month: "short" })}</Text>
        </View>
        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <View style={styles.heroPill}><Text style={styles.heroPillText}>اصنع شيئًا لا يشبه غيره</Text></View>
            <Text style={styles.heroTitle}>الرائحة تبدأ{"\n"}من <Text style={styles.heroTitleAccent}>خيالك.</Text></Text>
            <Text style={styles.heroBody}>امزج النوتات، وازن التركيبة، وسجّل عطرك خطوة بخطوة.</Text>
            <Pressable style={styles.heroButton} onPress={() => openNewFormula()}><Text style={styles.heroButtonText}>ابدأ تركيبة جديدة</Text><Text style={styles.heroButtonArrow}>←</Text></Pressable>
          </View>
          <BottleArt />
          <View style={styles.heroIndex}><Text style={styles.heroIndexText}>S / 01</Text></View>
        </View>
        <View style={styles.statsRow}>
          <Stat value={String(state.formulas.length).padStart(2, "0")} label="تركيبة محفوظة" />
          <View style={styles.statDivider} />
          <Stat value={String(INGREDIENTS.length).padStart(2, "0")} label="مادة عطرية" />
          <View style={styles.statDivider} />
          <Stat value={String(activeBatches.length).padStart(2, "0")} label="دفعة تعتيق" />
        </View>
        <SectionTitle title="من أين تبدأ؟" subtitle="اختر اتجاهًا عطريًا ثم اصنع نسختك." />
        <View style={styles.quickGrid}>
          <QuickTile symbol="◉" title="انتعاش حمضي" subtitle="للنهار والأجواء الدافئة" tint="#E9DCAF" onPress={() => openNewFormula(PRESETS[0])} />
          <QuickTile symbol="✿" title="أناقة زهرية" subtitle="ناعمة ومتوازنة" tint="#E6CECA" onPress={() => openNewFormula(PRESETS[1])} />
          <QuickTile symbol="◒" title="دفء عنبري" subtitle="للمساء والشتاء" tint="#E7CFB2" onPress={() => openNewFormula(PRESETS[2])} />
          <QuickTile symbol="⌁" title="عمق خشبي" subtitle="هادئ وثابت الطابع" tint="#D0D8C9" onPress={() => openNewFormula(PRESETS[3])} />
        </View>
        <SectionTitle title="آخر ما صنعت" subtitle="تركيباتك تبقى محفوظة على جهازك." action="مكتبتي" onAction={() => { setTab("journal"); setJournalMode("formulas"); }} />
        {state.formulas.length === 0 ? (
          <EmptyState title="لم تصنع عطرك الأول بعد" body="ابدأ بمادتين أو ثلاث، ثم جرّب تعديل النسب حتى تصل إلى شخصيتك العطرية." action="افتح المختبر" onPress={() => openNewFormula()} />
        ) : state.formulas.slice(0, 2).map((formula) => <FormulaTile key={formula.id} formula={formula} onPress={() => setSelectedFormula(formula)} />)}
        <View style={styles.noteCard}><Text style={styles.noteLabel}>ملاحظة من المختبر</Text><Text style={styles.noteText}>النسب هنا أداة تصميم أولية. قبل الاستخدام على الجلد، راجع حدود السلامة ووثائق المورد واختبر الثبات والتوافق.</Text></View>
      </View>
    );
  }

  function renderDiscover(): React.JSX.Element {
    return (
      <View>
        <PageHeading eyebrow="EXPLORE / 02" title="اكتشف شخصيتك العطرية" body="لا تبحث عن عطر جاهز فقط؛ اكتشف العائلة والمزاج والموسم الذي تريد التعبير عنه." />
        <View style={styles.discoverFeature}>
          <Text style={styles.discoverFeatureKicker}>THE SCENT MAP</Text>
          <Text style={styles.discoverFeatureTitle}>كل عطر له{"\n"}حكاية ونوتة أولى.</Text>
          <Text style={styles.discoverFeatureBody}>ابدأ من العائلة التي تحبها، ثم انتقل إلى بناء أكوردك الخاص.</Text>
          <Pressable style={styles.lightButton} onPress={() => setTab("materials")}><Text style={styles.lightButtonText}>تصفّح المواد</Text><Text style={styles.lightButtonArrow}>←</Text></Pressable>
          <View style={styles.discoverOrbit}><Text style={styles.discoverOrbitSymbol}>✳</Text></View>
        </View>
        <SectionTitle title="حسب الموسم" subtitle="اختر الإحساس قبل اختيار المادة." />
        <View style={styles.seasonGrid}>
          <SeasonTile title="الربيع" caption="زهري · أخضر" symbol="✿" tint="#E1E7D9" onPress={() => openNewFormula(PRESETS[1])} />
          <SeasonTile title="الصيف" caption="حمضي · منعش" symbol="☼" tint="#E8DFC2" onPress={() => openNewFormula(PRESETS[0])} />
          <SeasonTile title="الخريف" caption="خشبي · دافئ" symbol="⌁" tint="#E6D4C1" onPress={() => openNewFormula(PRESETS[3])} />
          <SeasonTile title="الشتاء" caption="عنبر · فانيليا" symbol="◒" tint="#D5D9D4" onPress={() => openNewFormula(PRESETS[2])} />
        </View>
        <SectionTitle title="مسارات عطرية مقترحة" subtitle="اتجاهات إبداعية وليست وصفات تجارية منسوخة." />
        {PRESETS.map((preset, index) => (
          <Pressable key={preset.id} style={styles.scentDirection} onPress={() => openNewFormula(preset)}>
            <View style={[styles.directionMark, { backgroundColor: preset.color }]}><Text style={styles.directionIndex}>0{index + 1}</Text></View>
            <View style={styles.directionText}>
              <Text style={styles.directionTitle}>{preset.title}</Text><Text style={styles.directionSub}>{preset.subtitle}</Text>
              <View style={styles.directionTags}><TinyTag text={preset.season} /><TinyTag text={preset.weight} /><TinyTag text={preset.mood} /></View>
            </View>
            <Text style={styles.directionArrow}>↗</Text>
          </Pressable>
        ))}
        <View style={styles.qrCard}>
          <View style={styles.qrSymbol}><Text style={styles.qrSymbolText}>▦</Text></View>
          <View style={styles.qrCopy}>
            <Text style={styles.qrTitle}>التحقق من أصالة العبوات</Text>
            <Text style={styles.qrText}>يتطلب التحقق ربطًا بقاعدة بيانات العلامات التجارية وأرقام التشغيلات. لن نعرض نتيجة أصالة دون مصدر موثوق.</Text>
            <Text style={styles.qrStatus}>مخطط للمرحلة التالية</Text>
          </View>
        </View>
      </View>
    );
  }

  function renderStudio(): React.JSX.Element {
    return (
      <View>
        <PageHeading eyebrow="FORMULA LAB / 03" title="ابنِ عطرك بنفسك" body="ابدأ بالاتجاه العام، ثم كوّن الهرم العطري وراقب الكميات الفعلية لكل مادة." />
        <View style={styles.batchCard}>
          <View style={styles.batchTop}><View><Text style={styles.cardEyebrow}>BATCH CALCULATOR</Text><Text style={styles.batchTitle}>حجم التركيبة</Text></View><View style={styles.batchBadge}><Text style={styles.batchBadgeText}>LIVE</Text></View></View>
          <View style={styles.batchInputs}>
            <View style={styles.batchField}><Text style={styles.inputLabel}>الحجم النهائي (مل)</Text><TextInput value={volume} onChangeText={setVolume} keyboardType="decimal-pad" style={styles.numberInput} selectTextOnFocus /></View>
            <View style={styles.batchField}><Text style={styles.inputLabel}>تركيز المركز (%)</Text><TextInput value={concentration} onChangeText={setConcentration} keyboardType="decimal-pad" style={styles.numberInput} selectTextOnFocus /></View>
          </View>
          <View style={styles.calculatorResult}>
            <View style={styles.resultCell}><Text style={styles.resultLabel}>المركز العطري</Text><Text style={styles.resultValue}>{amount(concentrateMl)} <Text style={styles.resultUnit}>مل</Text></Text></View>
            <View style={styles.resultLine} />
            <View style={styles.resultCell}><Text style={styles.resultLabel}>المذيب</Text><Text style={styles.resultValue}>{amount(solventMl)} <Text style={styles.resultUnit}>مل</Text></Text></View>
          </View>
        </View>

        <View style={styles.nameBlock}>
          <Text style={styles.inputLabelDark}>اسم عطرك</Text>
          <TextInput value={formulaName} onChangeText={setFormulaName} placeholder="مثلاً: أثر المطر على الخشب" placeholderTextColor="#9A9B91" style={styles.nameInput} textAlign="right" returnKeyType="done" />
        </View>

        <View style={styles.compositionHeading}>
          <View><Text style={styles.sectionTitle}>التركيب العطري</Text><Text style={styles.sectionSubtitle}>حرّك النسب حتى تكتمل 100٪.</Text></View>
          <View style={styles.ratioPill}><Text style={styles.ratioPillText}>{Math.round(ratioTotal)}%</Text></View>
        </View>

        <View style={styles.ratioTrack}>
          {parts.map((part, index) => <View key={index} style={[styles.ratioSegment, { flex: part.percentage, backgroundColor: [C.copper, C.sage, C.sand, C.ink3, "#C78E75", "#82918A", "#B9A27F", "#8B7668"][index % 8] }]} />)}
        </View>

        {parts.map((part, index) => {
          const item = INGREDIENTS.find((entry) => entry.id === part.ingredientId);
          const ml = concentrateMl * part.percentage / 100;
          const isAuto = index === parts.length - 1;
          return (
            <View key={index} style={styles.partEditor}>
              <View style={styles.partEditorMain}>
                <View style={[styles.partIndex, { backgroundColor: FAMILY[item?.family ?? "woody"].tint }]}><Text style={styles.partIndexText}>0{index + 1}</Text></View>
                <View style={styles.partMaterialText}>
                  <Text style={styles.partRole}>{index === 0 ? "مقدمة" : index === 1 ? "قلب" : index === 2 ? "قاعدة" : "أكورد داعم"}</Text>
                  <Pressable onPress={() => openPicker(index)}><Text style={styles.partMaterial}>{ingredientName(item)}  <Text style={styles.changeText}>تغيير</Text></Text></Pressable>
                </View>
                <View style={styles.partMeasure}><Text style={styles.partMeasureValue}>{amount(ml)}</Text><Text style={styles.partMeasureUnit}>مل</Text></View>
              </View>
              <View style={styles.partControls}>
                <View style={styles.partPercentage}><Text style={styles.partPercentageValue}>{part.percentage}%</Text><Text style={styles.partPercentageCaption}>{isAuto ? "المتبقي تلقائيًا" : "من المركز"}</Text></View>
                {isAuto ? <Text style={styles.autoLabel}>متوازن تلقائيًا</Text> : <View style={styles.stepper}><Pressable style={styles.stepButton} onPress={() => updatePartRatio(index, -5)}><Text style={styles.stepButtonText}>−</Text></Pressable><Pressable style={styles.stepButtonPlus} onPress={() => updatePartRatio(index, 5)}><Text style={styles.stepButtonPlusText}>＋</Text></Pressable></View>}
                {parts.length > 2 ? <Pressable onPress={() => removeMaterial(index)} style={styles.removePart}><Text style={styles.removePartText}>حذف</Text></Pressable> : null}
              </View>
            </View>
          );
        })}

        <Pressable style={styles.addMaterialButton} onPress={() => openPicker(null)}><Text style={styles.addMaterialPlus}>＋</Text><Text style={styles.addMaterialText}>أضف مادة إلى تركيبتك</Text><Text style={styles.addMaterialHint}>5%</Text></Pressable>
        <View style={styles.builderFooter}>
          <View style={styles.builderFooterText}><Text style={styles.builderFooterTitle}>هل اكتمل التوازن؟</Text><Text style={styles.builderFooterSub}>المجموع الحالي {amount(ratioTotal)}٪ من المركز العطري.</Text></View>
          <Pressable style={[styles.saveButton, (Math.round(ratioTotal * 100) / 100 !== 100 || volumeValue <= 0) && styles.saveButtonDisabled]} onPress={saveFormula}><Text style={styles.saveButtonText}>احفظ التركيبة  ↗</Text></Pressable>
        </View>
        <Text style={styles.safetyCaption}>تنبيه مهني: هذه أداة حساب وتركيب أولي. ليست توصية بجرعة آمنة؛ تحقق من وثائق كل مادة وحدود IFRA المناسبة لنوع المنتج قبل أي استخدام جلدي.</Text>
      </View>
    );
  }

  function renderMaterials(): React.JSX.Element {
    const families: Array<IngredientFamily | "all"> = ["all", "citrus", "floral", "woody", "amber", "musk", "fixative", "solvent"];
    return (
      <View>
        <PageHeading eyebrow="RAW MATERIALS / 04" title="مكتبة المواد" body="تعرف على شخصية كل مادة ودورها في البناء العطري قبل إضافتها إلى تركيبتك." />
        <View style={styles.searchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput value={librarySearch} onChangeText={setLibrarySearch} placeholder="ابحث عن مادة أو اسمها الإنجليزي" placeholderTextColor="#9A9B91" style={styles.searchInput} textAlign="right" /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {families.map((family) => {
            const selected = familyFilter === family;
            const title = family === "all" ? "الكل" : FAMILY[family].title;
            return <Pressable key={family} onPress={() => setFamilyFilter(family)} style={[styles.filterChip, selected && styles.filterChipSelected]}><Text style={[styles.filterChipText, selected && styles.filterChipTextSelected]}>{title}</Text></Pressable>;
          })}
        </ScrollView>
        <View style={styles.librarySummary}><Text style={styles.librarySummaryText}>{filteredMaterials.length} مادة متاحة في المكتبة</Text><Text style={styles.librarySummaryCode}>LIBRARY / 01</Text></View>
        {filteredMaterials.length === 0 ? <EmptyState title="لم نجد هذه المادة" body="جرّب اسمًا آخر أو اختر عائلة عطرية مختلفة." /> : filteredMaterials.map((item) => (
          <Pressable key={item.id} style={styles.materialCard} onPress={() => setSelectedIngredient(item)}>
            <View style={[styles.materialGlyph, { backgroundColor: FAMILY[item.family].tint }]}><Text style={styles.materialGlyphText}>{FAMILY[item.family].symbol}</Text></View>
            <View style={styles.materialCardBody}><Text style={styles.materialCardName}>{item.nameAr}</Text><Text style={styles.materialCardEnglish}>{item.nameEn}</Text><Text style={styles.materialCardDescription} numberOfLines={2}>{item.descriptionAr}</Text></View>
            <View style={styles.materialCardMeta}><Text style={styles.materialFamily}>{FAMILY[item.family].title}</Text><Text style={styles.materialChevron}>↗</Text></View>
          </Pressable>
        ))}
      </View>
    );
  }

  function renderJournal(): React.JSX.Element {
    const formulas = state.formulas;
    const batches = state.maturation;
    return (
      <View>
        <PageHeading eyebrow="YOUR ATELIER / 05" title="دفترك العطري" body="كل تجربة تحفظها هنا؛ قارن بين التركيبات وتابع تطورها مع الوقت." />
        <View style={styles.journalSwitch}>
          <Pressable onPress={() => setJournalMode("formulas")} style={[styles.journalSwitchItem, journalMode === "formulas" && styles.journalSwitchActive]}><Text style={[styles.journalSwitchText, journalMode === "formulas" && styles.journalSwitchTextActive]}>تركيباتي ({formulas.length})</Text></Pressable>
          <Pressable onPress={() => setJournalMode("maturation")} style={[styles.journalSwitchItem, journalMode === "maturation" && styles.journalSwitchActive]}><Text style={[styles.journalSwitchText, journalMode === "maturation" && styles.journalSwitchTextActive]}>التعتيق ({batches.length})</Text></Pressable>
        </View>
        {journalMode === "formulas" ? (
          formulas.length === 0 ? <EmptyState title="دفترك ما زال فارغًا" body="التركيبة التي تحفظها من المختبر ستظهر هنا ويمكنك فتحها أو نسخها أو بدء تعتيقها." action="اصنع أول تركيبة" onPress={() => openNewFormula()} /> :
          formulas.map((formula, index) => (
            <View key={formula.id} style={styles.journalFormula}>
              <View style={styles.journalFormulaTop}><Text style={styles.journalFormulaNumber}>FORMULA / {String(index + 1).padStart(2, "0")}</Text><Text style={styles.journalFormulaDate}>{new Date(formula.createdAt).toLocaleDateString("ar-DZ")}</Text></View>
              <Text style={styles.journalFormulaName}>{formula.name}</Text>
              <Text style={styles.journalFormulaParts} numberOfLines={2}>{partDescription(formula.parts)}</Text>
              <View style={styles.journalFormulaBottom}><Text style={styles.journalFormulaMeta}>{formula.volumeMl} مل  ·  تركيز {formula.concentration}%</Text><Pressable onPress={() => setSelectedFormula(formula)} style={styles.openFormula}><Text style={styles.openFormulaText}>التفاصيل ↗</Text></Pressable></View>
            </View>
          ))
        ) : (
          batches.length === 0 ? <EmptyState title="لا توجد دفعات تحت التعتيق" body="افتح إحدى تركيباتك وابدأ تسجيل دفعة جديدة لتتابع تطورها." action="عرض التركيبات" onPress={() => setJournalMode("formulas")} /> :
          batches.map((entry) => {
            const elapsed = daysSince(entry.startedAt);
            const progress = entry.completed ? 100 : Math.min(100, Math.round(elapsed / entry.targetDays * 100));
            return (
              <View key={entry.id} style={styles.batchEntry}>
                <View style={styles.batchEntryTop}><View><Text style={styles.batchEntryLabel}>MATURATION LOG</Text><Text style={styles.batchEntryName}>{entry.formulaName}</Text></View><View style={[styles.batchStatus, entry.completed ? styles.batchStatusDone : styles.batchStatusActive]}><Text style={[styles.batchStatusText, entry.completed && styles.batchStatusTextDone]}>{entry.completed ? "مكتمل" : "قيد التعتيق"}</Text></View></View>
                <View style={styles.progressTrack}><View style={[styles.progressFill, { width: String(progress) + "%" }]} /></View>
                <View style={styles.progressMeta}><Text style={styles.progressText}>{elapsed} من {entry.targetDays} يوم</Text><Text style={styles.progressText}>{progress}%</Text></View>
                {entry.note ? <Text style={styles.batchNote}>{entry.note}</Text> : null}
                {!entry.completed ? <Pressable style={styles.completeBatchButton} onPress={() => completeMaturation(entry.id)}><Text style={styles.completeBatchText}>وضع علامة مكتمل</Text></Pressable> : null}
              </View>
            );
          })
        )}
      </View>
    );
  }

  function renderActiveScreen(): React.JSX.Element {
    switch (tab) {
      case "home": return renderHome();
      case "discover": return renderDiscover();
      case "studio": return renderStudio();
      case "materials": return renderMaterials();
      case "journal": return renderJournal();
    }
  }

  const tabs: Array<{ id: Tab; label: string; symbol: string }> = [
    { id: "home", label: "الرئيسية", symbol: "⌂" },
    { id: "discover", label: "اكتشف", symbol: "✳" },
    { id: "studio", label: "المختبر", symbol: "＋" },
    { id: "materials", label: "المواد", symbol: "◈" },
    { id: "journal", label: "دفتري", symbol: "▤" }
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.app}>
        {renderHeader()}
        {notice ? <Pressable style={styles.noticeBar} onPress={() => setNotice("")}><Text style={styles.noticeText}>{notice}  ×</Text></Pressable> : null}
        {!ready ? (
          <View style={styles.loading}><View style={styles.loadingMark}><Text style={styles.loadingMarkText}>S</Text></View><Text style={styles.loadingText}>نجهّز مختبرك...</Text></View>
        ) : (
          <ScrollView key={tab} style={styles.content} contentContainerStyle={styles.contentInner} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {renderActiveScreen()}
          </ScrollView>
        )}
        <View style={styles.tabBar}>
          {tabs.map((item) => {
            const active = tab === item.id;
            return <Pressable key={item.id} onPress={() => setTab(item.id)} style={styles.tabButton}><View style={[styles.tabIconBox, active && styles.tabIconBoxActive]}><Text style={[styles.tabIcon, active && styles.tabIconActive]}>{item.symbol}</Text></View><Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{item.label}</Text></Pressable>;
          })}
        </View>
      </View>

      <Modal visible={pickerOpen} transparent animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <View style={styles.modalShade}>
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeading}><View><Text style={styles.sheetTitle}>اختر مادة عطرية</Text><Text style={styles.sheetSubtitle}>اضغط على المادة لاختيارها أو إضافتها.</Text></View><Pressable onPress={() => setPickerOpen(false)} style={styles.sheetClose}><Text style={styles.sheetCloseText}>×</Text></Pressable></View>
            <TextInput value={pickerSearch} onChangeText={setPickerSearch} placeholder="ابحث في المواد..." placeholderTextColor="#99998E" style={styles.sheetSearch} textAlign="right" />
            <ScrollView style={{ maxHeight: 390 }} showsVerticalScrollIndicator={false}>
              {pickerMaterials.map((item) => (
                <Pressable key={item.id} style={styles.pickerRow} onPress={() => pickerIndex === null ? addMaterial(item) : chooseMaterial(item)}>
                  <View style={[styles.pickerGlyph, { backgroundColor: FAMILY[item.family].tint }]}><Text style={styles.pickerGlyphText}>{FAMILY[item.family].symbol}</Text></View>
                  <View style={styles.pickerInfo}><Text style={styles.pickerName}>{item.nameAr}</Text><Text style={styles.pickerSub}>{item.nameEn} · {FAMILY[item.family].title}</Text></View>
                  <Text style={styles.pickerAdd}>＋</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={!!selectedIngredient} transparent animationType="fade" onRequestClose={() => setSelectedIngredient(null)}>
        <View style={styles.modalShade}><View style={styles.detailSheet}>
          {selectedIngredient ? (
            <>
              <View style={styles.detailTop}><View style={[styles.detailGlyph, { backgroundColor: FAMILY[selectedIngredient.family].tint }]}><Text style={styles.detailGlyphText}>{FAMILY[selectedIngredient.family].symbol}</Text></View><Pressable onPress={() => setSelectedIngredient(null)} style={styles.sheetClose}><Text style={styles.sheetCloseText}>×</Text></Pressable></View>
              <Text style={styles.detailName}>{selectedIngredient.nameAr}</Text><Text style={styles.detailEnglish}>{selectedIngredient.nameEn}  ·  {FAMILY[selectedIngredient.family].title}</Text>
              <Text style={styles.detailDescription}>{selectedIngredient.descriptionAr}</Text>
              <View style={styles.detailMeta}><Text style={styles.detailMetaLabel}>الدور في الهرم العطري</Text><Text style={styles.detailMetaValue}>{selectedIngredient.roleAr}</Text></View>
              <View style={styles.detailMeta}><Text style={styles.detailMetaLabel}>التطاير التقريبي</Text><Text style={styles.detailMetaValue}>{selectedIngredient.volatilityAr}</Text></View>
              <Pressable style={styles.sheetPrimary} onPress={() => { const item = selectedIngredient; setSelectedIngredient(null); setTab("studio"); addMaterial(item); }}><Text style={styles.sheetPrimaryText}>أضف إلى تركيبة جديدة</Text></Pressable>
            </>
          ) : null}
        </View></View>
      </Modal>

      <Modal visible={!!selectedFormula} transparent animationType="slide" onRequestClose={() => setSelectedFormula(null)}>
        <View style={styles.modalShade}><View style={styles.detailSheet}>
          {selectedFormula ? (
            <>
              <View style={styles.detailTop}><Text style={styles.formulaModalCode}>YOUR FORMULA / LAB NOTE</Text><Pressable onPress={() => setSelectedFormula(null)} style={styles.sheetClose}><Text style={styles.sheetCloseText}>×</Text></Pressable></View>
              <Text style={styles.detailName}>{selectedFormula.name}</Text><Text style={styles.detailEnglish}>{new Date(selectedFormula.createdAt).toLocaleDateString("ar-DZ")}</Text>
              <View style={styles.formulaStats}><View><Text style={styles.formulaStatValue}>{selectedFormula.volumeMl} مل</Text><Text style={styles.formulaStatLabel}>حجم الدفعة</Text></View><View><Text style={styles.formulaStatValue}>{selectedFormula.concentration}%</Text><Text style={styles.formulaStatLabel}>تركيز المركز</Text></View></View>
              <Text style={styles.detailDescription}>{partDescription(selectedFormula.parts)}</Text>
              <Pressable style={styles.sheetPrimary} onPress={() => copyFormula(selectedFormula)}><Text style={styles.sheetPrimaryText}>انسخها وابدأ التعديل</Text></Pressable>
              <Pressable style={styles.sheetSecondary} onPress={() => { setAgingFormula(selectedFormula); setSelectedFormula(null); }}><Text style={styles.sheetSecondaryText}>ابدأ تعتيق هذه التركيبة</Text></Pressable>
            </>
          ) : null}
        </View></View>
      </Modal>

      <Modal visible={!!agingFormula} transparent animationType="slide" onRequestClose={() => setAgingFormula(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.modalShade}>
          <View style={styles.detailSheet}>
            {agingFormula ? (
              <>
                <View style={styles.detailTop}><Text style={styles.formulaModalCode}>MATURATION / NEW BATCH</Text><Pressable onPress={() => setAgingFormula(null)} style={styles.sheetClose}><Text style={styles.sheetCloseText}>×</Text></Pressable></View>
                <Text style={styles.detailName}>بدء التعتيق</Text><Text style={styles.detailEnglish}>{agingFormula.name}</Text>
                <Text style={styles.inputLabelDark}>المدة المستهدفة (يوم)</Text><TextInput value={batchDays} onChangeText={setBatchDays} keyboardType="number-pad" style={styles.sheetSearch} />
                <Text style={styles.inputLabelDark}>ملاحظات الدفعة</Text><TextInput value={agingNote} onChangeText={setAgingNote} multiline placeholder="اللون، الرائحة، الملاحظات الأولى..." placeholderTextColor="#9A9B91" style={[styles.sheetSearch, { minHeight: 84, textAlignVertical: "top" }]} />
                <Pressable style={styles.sheetPrimary} onPress={() => startMaturation(agingFormula)}><Text style={styles.sheetPrimaryText}>سجّل الدفعة</Text></Pressable>
              </>
            ) : null}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function BottleArt(): React.JSX.Element {
  return (
    <View style={styles.bottleArt}>
      <View style={styles.bottleGlow} /><View style={styles.bottleCap} /><View style={styles.bottleNeck} />
      <View style={styles.bottleBody}><View style={styles.bottleShine} /><View style={styles.bottleLiquid} /><View style={styles.bottleLabel}><Text style={styles.bottleLabelSmall}>ATELIER</Text><Text style={styles.bottleLabelMain}>S / 01</Text></View></View>
      <View style={styles.bottleShadow} />
    </View>
  );
}
function Stat({ value, label }: { value: string; label: string }): React.JSX.Element {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}
function SectionTitle({ title, subtitle, action, onAction }: { title: string; subtitle?: string; action?: string; onAction?: () => void }): React.JSX.Element {
  return <View style={styles.sectionHeading}><View><Text style={styles.sectionTitle}>{title}</Text>{subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}</View>{action && onAction ? <Pressable onPress={onAction}><Text style={styles.sectionAction}>{action} ↗</Text></Pressable> : null}</View>;
}
function PageHeading({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }): React.JSX.Element {
  return <View style={styles.pageHeading}><Text style={styles.eyebrow}>{eyebrow}</Text><Text style={styles.pageTitle}>{title}</Text><Text style={styles.pageBody}>{body}</Text></View>;
}
function QuickTile({ symbol, title, subtitle, tint, onPress }: { symbol: string; title: string; subtitle: string; tint: string; onPress: () => void }): React.JSX.Element {
  return <Pressable onPress={onPress} style={styles.quickTile}><View style={[styles.quickSymbol, { backgroundColor: tint }]}><Text style={styles.quickSymbolText}>{symbol}</Text></View><Text style={styles.quickTitle}>{title}</Text><Text style={styles.quickSubtitle}>{subtitle}</Text><Text style={styles.quickArrow}>↗</Text></Pressable>;
}
function SeasonTile({ title, caption, symbol, tint, onPress }: { title: string; caption: string; symbol: string; tint: string; onPress: () => void }): React.JSX.Element {
  return <Pressable onPress={onPress} style={[styles.seasonTile, { backgroundColor: tint }]}><Text style={styles.seasonSymbol}>{symbol}</Text><Text style={styles.seasonTitle}>{title}</Text><Text style={styles.seasonCaption}>{caption}</Text></Pressable>;
}
function TinyTag({ text }: { text: string }): React.JSX.Element {
  return <View style={styles.tinyTag}><Text style={styles.tinyTagText}>{text}</Text></View>;
}
function FormulaTile({ formula, onPress }: { formula: Formula; onPress: () => void }): React.JSX.Element {
  return <Pressable onPress={onPress} style={styles.formulaTile}><View style={styles.formulaTileTop}><Text style={styles.formulaTileCode}>SAVED FORMULA</Text><Text style={styles.formulaTileDate}>{new Date(formula.createdAt).toLocaleDateString("ar-DZ")}</Text></View><Text style={styles.formulaTileName}>{formula.name}</Text><Text style={styles.formulaTileParts} numberOfLines={1}>{partDescription(formula.parts)}</Text><View style={styles.formulaTileBottom}><Text style={styles.formulaTileMeta}>{formula.volumeMl} مل · {formula.concentration}%</Text><Text style={styles.formulaTileArrow}>↗</Text></View></Pressable>;
}
function EmptyState({ title, body, action, onPress }: { title: string; body: string; action?: string; onPress?: () => void }): React.JSX.Element {
  return <View style={styles.emptyState}><View style={styles.emptyMark}><Text style={styles.emptyMarkText}>S</Text></View><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyBody}>{body}</Text>{action && onPress ? <Pressable style={styles.emptyButton} onPress={onPress}><Text style={styles.emptyButtonText}>{action} ↗</Text></Pressable> : null}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.paper }, app: { flex: 1, backgroundColor: C.paper },
  header: { height: 68, paddingHorizontal: 21, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: C.paper },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 }, brandSeal: { width: 38, height: 38, borderRadius: 13, backgroundColor: C.ink, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.copper },
  brandSealText: { color: "#E8C7A5", fontSize: 23, fontWeight: "700", fontStyle: "italic" }, brandName: { color: C.ink, fontSize: 14, fontWeight: "900", letterSpacing: 2.2 }, brandSub: { color: C.muted, fontSize: 8, letterSpacing: 2.1, marginTop: 3, fontWeight: "700" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 6 }, statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#7C9579" }, headerStatus: { color: C.muted, fontSize: 10, fontWeight: "700" },
  content: { flex: 1 }, contentInner: { paddingHorizontal: 19, paddingTop: 19, paddingBottom: 30 },
  greetingRow: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16 }, eyebrow: { color: C.copper, fontSize: 9, fontWeight: "900", letterSpacing: 1.4, textAlign: "right" }, greeting: { color: C.ink, fontSize: 23, fontWeight: "900", marginTop: 7, textAlign: "right" }, dateStamp: { color: C.muted, fontSize: 10, marginBottom: 3 },
  hero: { minHeight: 236, backgroundColor: C.ink, borderRadius: 25, overflow: "hidden", flexDirection: "row-reverse", padding: 21, position: "relative" }, heroCopy: { flex: 1, alignItems: "flex-start", justifyContent: "center", zIndex: 2 },
  heroPill: { borderWidth: 1, borderColor: "#65776E", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 13 }, heroPillText: { color: "#D9D6C9", fontSize: 9, fontWeight: "700" },
  heroTitle: { color: "#F8F3E8", fontSize: 27, fontWeight: "900", lineHeight: 37, textAlign: "right" }, heroTitleAccent: { color: "#D7A17E" }, heroBody: { maxWidth: 190, color: "#B9C2B8", fontSize: 11, lineHeight: 19, textAlign: "right", marginTop: 9 },
  heroButton: { flexDirection: "row-reverse", alignItems: "center", gap: 13, backgroundColor: C.copper, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, marginTop: 15 }, heroButtonText: { color: C.white, fontSize: 10, fontWeight: "900" }, heroButtonArrow: { color: C.white, fontSize: 15 },
  heroIndex: { position: "absolute", left: 15, bottom: 13 }, heroIndexText: { color: "#708078", fontSize: 8, letterSpacing: 2, fontWeight: "800" },
  bottleArt: { width: 112, alignItems: "center", justifyContent: "center", marginRight: 6, position: "relative" }, bottleGlow: { position: "absolute", width: 112, height: 142, borderRadius: 60, backgroundColor: "#C78A60", opacity: 0.13 },
  bottleCap: { width: 35, height: 22, borderRadius: 6, backgroundColor: "#D5B98B", marginBottom: 2, borderWidth: 1, borderColor: "#F1DBB9" }, bottleNeck: { width: 31, height: 18, backgroundColor: "#9F9A7A", borderWidth: 1, borderColor: "#D5C49A" },
  bottleBody: { width: 82, height: 119, borderRadius: 15, borderWidth: 2, borderColor: "#D4BD95", backgroundColor: "rgba(230,219,190,0.16)", overflow: "hidden", alignItems: "center", justifyContent: "center" },
  bottleShine: { position: "absolute", top: 8, left: 8, width: 7, height: 65, borderRadius: 5, backgroundColor: "rgba(255,255,255,0.24)" }, bottleLiquid: { position: "absolute", bottom: 0, width: "100%", height: "48%", backgroundColor: "rgba(183,111,69,0.54)" },
  bottleLabel: { backgroundColor: "#E4D8BD", width: 59, height: 43, alignItems: "center", justifyContent: "center", borderRadius: 3 }, bottleLabelSmall: { color: C.ink, fontSize: 6, letterSpacing: 1.2, fontWeight: "900" }, bottleLabelMain: { color: C.ink, fontSize: 16, fontWeight: "900", marginTop: 2 }, bottleShadow: { width: 100, height: 10, borderRadius: 20, backgroundColor: "#080F0D", opacity: 0.4, marginTop: 6 },
  statsRow: { flexDirection: "row-reverse", alignItems: "center", backgroundColor: C.white, borderRadius: 18, paddingVertical: 14, marginTop: 13, borderWidth: 1, borderColor: C.line }, stat: { flex: 1, alignItems: "center", gap: 4 }, statValue: { color: C.ink, fontSize: 20, fontWeight: "900" }, statLabel: { color: C.muted, fontSize: 9, fontWeight: "700" }, statDivider: { width: 1, height: 30, backgroundColor: C.line },
  sectionHeading: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-end", marginTop: 27, marginBottom: 13 }, sectionTitle: { color: C.ink, fontSize: 17, fontWeight: "900", textAlign: "right" }, sectionSubtitle: { color: C.muted, fontSize: 10, marginTop: 4, textAlign: "right", lineHeight: 16 }, sectionAction: { color: C.copper, fontSize: 10, fontWeight: "900" },
  quickGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 }, quickTile: { width: "48%", minHeight: 131, backgroundColor: C.white, borderRadius: 18, padding: 13, borderWidth: 1, borderColor: C.line, position: "relative" }, quickSymbol: { width: 35, height: 35, borderRadius: 12, alignItems: "center", justifyContent: "center" }, quickSymbolText: { color: C.ink, fontSize: 20, fontWeight: "700" }, quickTitle: { color: C.ink, fontSize: 12, fontWeight: "900", marginTop: 10, textAlign: "right" }, quickSubtitle: { color: C.muted, fontSize: 9, marginTop: 4, textAlign: "right" }, quickArrow: { position: "absolute", left: 13, bottom: 11, color: C.copper, fontSize: 15 },
  noteCard: { marginTop: 24, borderRadius: 16, padding: 15, backgroundColor: C.paper2, borderRightWidth: 3, borderRightColor: C.copper }, noteLabel: { color: C.copper, fontSize: 9, fontWeight: "900", textAlign: "right" }, noteText: { color: C.ink2, fontSize: 10, lineHeight: 18, textAlign: "right", marginTop: 6 },
  pageHeading: { marginBottom: 20 }, pageTitle: { color: C.ink, fontSize: 27, fontWeight: "900", lineHeight: 37, textAlign: "right", marginTop: 8 }, pageBody: { color: C.muted, fontSize: 11, lineHeight: 20, textAlign: "right", marginTop: 8 },
  discoverFeature: { backgroundColor: C.ink2, minHeight: 213, padding: 21, borderRadius: 23, overflow: "hidden", position: "relative" }, discoverFeatureKicker: { color: "#D4A37A", fontSize: 9, fontWeight: "900", letterSpacing: 2 }, discoverFeatureTitle: { color: C.white, fontSize: 26, fontWeight: "900", lineHeight: 35, marginTop: 14, textAlign: "right" }, discoverFeatureBody: { color: "#D2D9D0", fontSize: 10, lineHeight: 18, maxWidth: 235, marginTop: 7, textAlign: "right" }, lightButton: { flexDirection: "row-reverse", gap: 10, alignItems: "center", alignSelf: "flex-start", backgroundColor: "#E5D9C2", borderRadius: 11, paddingHorizontal: 13, paddingVertical: 9, marginTop: 15 }, lightButtonText: { color: C.ink, fontSize: 10, fontWeight: "900" }, lightButtonArrow: { color: C.copper, fontSize: 14 }, discoverOrbit: { position: "absolute", width: 145, height: 145, borderRadius: 80, borderWidth: 1, borderColor: "rgba(221,198,159,0.28)", left: -44, top: 25, alignItems: "center", justifyContent: "center" }, discoverOrbitSymbol: { color: "rgba(221,198,159,0.62)", fontSize: 82 },
  seasonGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 10 }, seasonTile: { width: "48%", height: 106, borderRadius: 16, padding: 12, justifyContent: "space-between" }, seasonSymbol: { color: C.ink, fontSize: 19, textAlign: "right" }, seasonTitle: { color: C.ink, fontSize: 14, fontWeight: "900", textAlign: "right" }, seasonCaption: { color: "#62675D", fontSize: 9, textAlign: "right" },
  scentDirection: { flexDirection: "row-reverse", gap: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 12, marginBottom: 9, alignItems: "center" }, directionMark: { width: 51, height: 62, borderRadius: 12, alignItems: "center", justifyContent: "center" }, directionIndex: { color: C.ink, fontSize: 12, fontWeight: "900" }, directionText: { flex: 1, alignItems: "flex-start" }, directionTitle: { color: C.ink, fontSize: 13, fontWeight: "900", textAlign: "right" }, directionSub: { color: C.muted, fontSize: 10, marginTop: 4, textAlign: "right" }, directionTags: { flexDirection: "row-reverse", gap: 5, marginTop: 8, flexWrap: "wrap" }, tinyTag: { borderRadius: 9, backgroundColor: C.paper2, paddingHorizontal: 7, paddingVertical: 4 }, tinyTagText: { color: C.ink2, fontSize: 8, fontWeight: "700" }, directionArrow: { color: C.copper, fontSize: 17 },
  qrCard: { flexDirection: "row-reverse", gap: 13, backgroundColor: "#E7E8DF", borderRadius: 17, padding: 15, marginTop: 17 }, qrSymbol: { width: 43, height: 43, borderRadius: 13, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }, qrSymbolText: { color: "#F0D8BB", fontSize: 24 }, qrCopy: { flex: 1, alignItems: "flex-start" }, qrTitle: { color: C.ink, fontSize: 12, fontWeight: "900", textAlign: "right" }, qrText: { color: C.muted, fontSize: 9, lineHeight: 16, textAlign: "right", marginTop: 5 }, qrStatus: { color: C.copper, fontSize: 9, fontWeight: "900", marginTop: 7 },
  batchCard: { backgroundColor: C.ink, borderRadius: 21, padding: 17, marginBottom: 18 }, batchTop: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" }, cardEyebrow: { color: "#CBA17F", fontSize: 8, letterSpacing: 1.8, fontWeight: "900" }, batchTitle: { color: C.white, fontSize: 17, fontWeight: "900", textAlign: "right", marginTop: 5 }, batchBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: "#355148" }, batchBadgeText: { color: "#DBD8C9", fontSize: 8, fontWeight: "900", letterSpacing: 1 },
  batchInputs: { flexDirection: "row-reverse", gap: 10, marginTop: 17 }, batchField: { flex: 1 }, inputLabel: { color: "#D8D9D0", fontSize: 9, fontWeight: "700", textAlign: "right", marginBottom: 7 }, inputLabelDark: { color: C.ink2, fontSize: 10, fontWeight: "800", textAlign: "right", marginBottom: 7 }, numberInput: { height: 43, borderRadius: 11, backgroundColor: "#F4F1E8", color: C.ink, fontSize: 17, fontWeight: "900", textAlign: "center" },
  calculatorResult: { flexDirection: "row-reverse", alignItems: "center", paddingTop: 16, marginTop: 16, borderTopWidth: 1, borderTopColor: "#486158" }, resultCell: { flex: 1, alignItems: "center" }, resultLabel: { color: "#B7C2B7", fontSize: 9 }, resultValue: { color: "#E9C9A8", fontSize: 22, fontWeight: "900", marginTop: 4 }, resultUnit: { color: "#B7C2B7", fontSize: 10, fontWeight: "600" }, resultLine: { width: 1, height: 37, backgroundColor: "#486158" },
  nameBlock: { backgroundColor: C.white, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.line, marginBottom: 21 }, nameInput: { backgroundColor: C.paper, borderRadius: 10, minHeight: 44, paddingHorizontal: 12, color: C.ink, fontSize: 13, fontWeight: "800" }, compositionHeading: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 11 }, ratioPill: { backgroundColor: C.sageSoft, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 6 }, ratioPillText: { color: C.ink2, fontSize: 11, fontWeight: "900" },
  ratioTrack: { flexDirection: "row-reverse", height: 10, borderRadius: 10, overflow: "hidden", backgroundColor: C.paper2, marginBottom: 13 }, ratioSegment: { height: 10 }, partEditor: { backgroundColor: C.white, borderRadius: 16, padding: 13, marginBottom: 9, borderWidth: 1, borderColor: C.line }, partEditorMain: { flexDirection: "row-reverse", alignItems: "center", gap: 10 }, partIndex: { width: 34, height: 40, borderRadius: 11, alignItems: "center", justifyContent: "center" }, partIndexText: { color: C.ink, fontSize: 10, fontWeight: "900" }, partMaterialText: { flex: 1, alignItems: "flex-start" }, partRole: { color: C.copper, fontSize: 9, fontWeight: "900", marginBottom: 4, textAlign: "right" }, partMaterial: { color: C.ink, fontSize: 13, fontWeight: "900", textAlign: "right" }, changeText: { color: C.copper, fontSize: 9, fontWeight: "700" }, partMeasure: { alignItems: "flex-end", minWidth: 47 }, partMeasureValue: { color: C.ink, fontSize: 16, fontWeight: "900" }, partMeasureUnit: { color: C.muted, fontSize: 8 },
  partControls: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: C.line, marginTop: 11, paddingTop: 10 }, partPercentage: { flexDirection: "row-reverse", alignItems: "baseline", gap: 6 }, partPercentageValue: { color: C.ink2, fontSize: 13, fontWeight: "900" }, partPercentageCaption: { color: C.muted, fontSize: 8 }, stepper: { flexDirection: "row-reverse", gap: 7 }, stepButton: { width: 30, height: 29, borderRadius: 9, backgroundColor: C.paper2, alignItems: "center", justifyContent: "center" }, stepButtonText: { color: C.ink, fontSize: 18, fontWeight: "700", lineHeight: 22 }, stepButtonPlus: { width: 30, height: 29, borderRadius: 9, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }, stepButtonPlusText: { color: C.white, fontSize: 13, fontWeight: "900" }, autoLabel: { color: "#667A65", fontSize: 9, fontWeight: "900", backgroundColor: C.sageSoft, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 6 }, removePart: { paddingHorizontal: 7, paddingVertical: 5 }, removePartText: { color: C.danger, fontSize: 9, fontWeight: "800" },
  addMaterialButton: { flexDirection: "row-reverse", alignItems: "center", gap: 10, borderRadius: 14, borderWidth: 1, borderStyle: "dashed", borderColor: "#A8AA9E", padding: 13, marginTop: 4 }, addMaterialPlus: { color: C.copper, fontSize: 21 }, addMaterialText: { color: C.ink, fontSize: 11, fontWeight: "900", flex: 1, textAlign: "right" }, addMaterialHint: { color: C.muted, fontSize: 9, fontWeight: "800" },
  builderFooter: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", backgroundColor: C.paper2, padding: 13, borderRadius: 16, marginTop: 18 }, builderFooterText: { flex: 1, alignItems: "flex-start" }, builderFooterTitle: { color: C.ink, fontSize: 11, fontWeight: "900" }, builderFooterSub: { color: C.muted, fontSize: 8, marginTop: 4, textAlign: "right" }, saveButton: { backgroundColor: C.copper, borderRadius: 11, paddingVertical: 12, paddingHorizontal: 14 }, saveButtonDisabled: { opacity: 0.6 }, saveButtonText: { color: C.white, fontSize: 10, fontWeight: "900" }, safetyCaption: { color: C.muted, fontSize: 9, lineHeight: 16, textAlign: "right", marginTop: 14 },
  searchBox: { flexDirection: "row-reverse", alignItems: "center", gap: 9, height: 48, paddingHorizontal: 13, borderRadius: 13, backgroundColor: C.white, borderWidth: 1, borderColor: C.line }, searchIcon: { color: C.copper, fontSize: 22 }, searchInput: { flex: 1, color: C.ink, fontSize: 11, textAlign: "right" }, chipsRow: { flexDirection: "row-reverse", gap: 7, paddingVertical: 14 }, filterChip: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8 }, filterChipSelected: { backgroundColor: C.ink, borderColor: C.ink }, filterChipText: { color: C.muted, fontSize: 9, fontWeight: "800" }, filterChipTextSelected: { color: C.white },
  librarySummary: { flexDirection: "row-reverse", justifyContent: "space-between", marginBottom: 10 }, librarySummaryText: { color: C.ink2, fontSize: 10, fontWeight: "800" }, librarySummaryCode: { color: C.muted, fontSize: 8, letterSpacing: 1 }, materialCard: { flexDirection: "row-reverse", alignItems: "center", gap: 11, padding: 12, backgroundColor: C.white, borderRadius: 15, borderWidth: 1, borderColor: C.line, marginBottom: 9 }, materialGlyph: { width: 45, height: 51, borderRadius: 12, alignItems: "center", justifyContent: "center" }, materialGlyphText: { color: C.ink, fontSize: 22 }, materialCardBody: { flex: 1, alignItems: "flex-start" }, materialCardName: { color: C.ink, fontSize: 13, fontWeight: "900", textAlign: "right" }, materialCardEnglish: { color: C.copper, fontSize: 8, fontWeight: "800", marginTop: 2 }, materialCardDescription: { color: C.muted, fontSize: 9, lineHeight: 15, textAlign: "right", marginTop: 4 }, materialCardMeta: { alignItems: "center", gap: 10 }, materialFamily: { color: C.muted, fontSize: 8 }, materialChevron: { color: C.copper, fontSize: 17 },
  journalSwitch: { flexDirection: "row-reverse", padding: 4, borderRadius: 14, backgroundColor: C.paper2, marginBottom: 15 }, journalSwitchItem: { flex: 1, alignItems: "center", borderRadius: 11, paddingVertical: 10 }, journalSwitchActive: { backgroundColor: C.white }, journalSwitchText: { color: C.muted, fontSize: 10, fontWeight: "800" }, journalSwitchTextActive: { color: C.ink },
  journalFormula: { backgroundColor: C.white, borderRadius: 17, padding: 15, marginBottom: 10, borderWidth: 1, borderColor: C.line }, journalFormulaTop: { flexDirection: "row-reverse", justifyContent: "space-between" }, journalFormulaNumber: { color: C.copper, fontSize: 8, fontWeight: "900", letterSpacing: 1 }, journalFormulaDate: { color: C.muted, fontSize: 8 }, journalFormulaName: { color: C.ink, fontSize: 17, fontWeight: "900", textAlign: "right", marginTop: 12 }, journalFormulaParts: { color: C.muted, fontSize: 9, textAlign: "right", marginTop: 6, lineHeight: 16 }, journalFormulaBottom: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", marginTop: 13, paddingTop: 11, borderTopWidth: 1, borderTopColor: C.line }, journalFormulaMeta: { color: C.ink2, fontSize: 9, fontWeight: "800" }, openFormula: { backgroundColor: C.sageSoft, borderRadius: 9, paddingHorizontal: 9, paddingVertical: 6 }, openFormulaText: { color: C.ink2, fontSize: 9, fontWeight: "900" },
  batchEntry: { backgroundColor: C.white, padding: 15, borderRadius: 17, marginBottom: 10, borderWidth: 1, borderColor: C.line }, batchEntryTop: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }, batchEntryLabel: { color: C.copper, fontSize: 8, fontWeight: "900", letterSpacing: 1 }, batchEntryName: { color: C.ink, fontSize: 14, fontWeight: "900", textAlign: "right", marginTop: 4 }, batchStatus: { borderRadius: 9, paddingHorizontal: 9, paddingVertical: 6, backgroundColor: "#F0E5D8" }, batchStatusActive: { backgroundColor: "#F0E5D8" }, batchStatusDone: { backgroundColor: C.sageSoft }, batchStatusText: { color: "#966441", fontSize: 8, fontWeight: "900" }, batchStatusTextDone: { color: C.ink2 }, progressTrack: { height: 7, borderRadius: 5, backgroundColor: C.paper2, overflow: "hidden", marginTop: 16 }, progressFill: { height: 7, borderRadius: 5, backgroundColor: C.copper }, progressMeta: { flexDirection: "row-reverse", justifyContent: "space-between", marginTop: 7 }, progressText: { color: C.muted, fontSize: 8 }, batchNote: { color: C.muted, fontSize: 10, lineHeight: 16, textAlign: "right", marginTop: 10 }, completeBatchButton: { alignSelf: "flex-start", backgroundColor: C.sageSoft, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 9, marginTop: 12 }, completeBatchText: { color: C.ink2, fontSize: 9, fontWeight: "900" },
  formulaTile: { backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.line, marginBottom: 9, padding: 14 }, formulaTileTop: { flexDirection: "row-reverse", justifyContent: "space-between" }, formulaTileCode: { color: C.copper, fontSize: 8, letterSpacing: 1, fontWeight: "900" }, formulaTileDate: { color: C.muted, fontSize: 8 }, formulaTileName: { color: C.ink, fontSize: 15, fontWeight: "900", textAlign: "right", marginTop: 11 }, formulaTileParts: { color: C.muted, fontSize: 9, textAlign: "right", marginTop: 5 }, formulaTileBottom: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10, marginTop: 11 }, formulaTileMeta: { color: C.ink2, fontSize: 9, fontWeight: "800" }, formulaTileArrow: { color: C.copper, fontSize: 16 },
  emptyState: { alignItems: "center", backgroundColor: C.white, borderRadius: 19, borderWidth: 1, borderColor: C.line, padding: 22 }, emptyMark: { width: 45, height: 45, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: C.ink }, emptyMarkText: { color: "#E6C9A5", fontSize: 22, fontWeight: "800", fontStyle: "italic" }, emptyTitle: { color: C.ink, fontSize: 14, fontWeight: "900", marginTop: 12, textAlign: "center" }, emptyBody: { color: C.muted, fontSize: 10, lineHeight: 18, marginTop: 6, textAlign: "center" }, emptyButton: { backgroundColor: C.copper, borderRadius: 10, paddingHorizontal: 15, paddingVertical: 10, marginTop: 14 }, emptyButtonText: { color: C.white, fontSize: 10, fontWeight: "900" },
  tabBar: { height: 67, flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-around", backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 5 }, tabButton: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3, height: 60 }, tabIconBox: { width: 33, height: 29, borderRadius: 10, alignItems: "center", justifyContent: "center" }, tabIconBoxActive: { backgroundColor: C.sageSoft }, tabIcon: { color: "#96988D", fontSize: 18 }, tabIconActive: { color: C.ink, fontWeight: "900" }, tabLabel: { color: C.muted, fontSize: 8, fontWeight: "700" }, tabLabelActive: { color: C.ink, fontWeight: "900" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 }, loadingMark: { width: 54, height: 54, borderRadius: 18, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }, loadingMarkText: { color: "#E6C9A5", fontSize: 27, fontWeight: "800", fontStyle: "italic" }, loadingText: { color: C.muted, fontSize: 11 }, noticeBar: { backgroundColor: C.sageSoft, paddingVertical: 8, paddingHorizontal: 14 }, noticeText: { color: C.ink2, fontSize: 10, textAlign: "right", fontWeight: "800" },
  modalShade: { flex: 1, backgroundColor: "rgba(17,31,28,0.47)", justifyContent: "flex-end" }, bottomSheet: { backgroundColor: C.paper, borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 18, paddingBottom: 25 }, detailSheet: { backgroundColor: C.paper, borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 21, paddingBottom: 29 }, sheetHandle: { width: 42, height: 4, borderRadius: 3, backgroundColor: "#C8C6BC", alignSelf: "center", marginBottom: 17 }, sheetHeading: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }, sheetTitle: { color: C.ink, fontSize: 18, fontWeight: "900", textAlign: "right" }, sheetSubtitle: { color: C.muted, fontSize: 10, textAlign: "right", marginTop: 4 }, sheetClose: { width: 33, height: 33, borderRadius: 11, backgroundColor: C.paper2, alignItems: "center", justifyContent: "center" }, sheetCloseText: { color: C.ink, fontSize: 22, lineHeight: 25 }, sheetSearch: { minHeight: 43, borderRadius: 11, paddingHorizontal: 12, backgroundColor: C.white, color: C.ink, marginTop: 15, marginBottom: 9, fontSize: 11 },
  pickerRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10, backgroundColor: C.white, borderRadius: 12, padding: 10, marginBottom: 7 }, pickerGlyph: { width: 38, height: 39, borderRadius: 11, alignItems: "center", justifyContent: "center" }, pickerGlyphText: { color: C.ink, fontSize: 19 }, pickerInfo: { flex: 1, alignItems: "flex-start" }, pickerName: { color: C.ink, fontSize: 12, fontWeight: "900" }, pickerSub: { color: C.muted, fontSize: 9, marginTop: 3 }, pickerAdd: { color: C.copper, fontSize: 18, fontWeight: "900" },
  detailTop: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }, detailGlyph: { width: 58, height: 58, borderRadius: 17, alignItems: "center", justifyContent: "center" }, detailGlyphText: { color: C.ink, fontSize: 28 }, detailName: { color: C.ink, fontSize: 23, fontWeight: "900", textAlign: "right", marginTop: 13 }, detailEnglish: { color: C.copper, fontSize: 10, fontWeight: "800", textAlign: "right", marginTop: 4 }, detailDescription: { color: C.ink2, fontSize: 11, lineHeight: 21, textAlign: "right", marginTop: 18 }, detailMeta: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 12, marginTop: 9 }, detailMetaLabel: { color: C.muted, fontSize: 10 }, detailMetaValue: { color: C.ink, fontSize: 10, fontWeight: "900" }, sheetPrimary: { backgroundColor: C.ink, borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 17 }, sheetPrimaryText: { color: C.white, fontSize: 11, fontWeight: "900" }, sheetSecondary: { borderWidth: 1, borderColor: C.copper, borderRadius: 12, paddingVertical: 13, alignItems: "center", marginTop: 9 }, sheetSecondaryText: { color: C.ink, fontSize: 10, fontWeight: "900" }, formulaModalCode: { color: C.copper, fontSize: 8, letterSpacing: 1.2, fontWeight: "900" }, formulaStats: { flexDirection: "row-reverse", justifyContent: "space-around", backgroundColor: C.paper2, borderRadius: 13, paddingVertical: 13, marginTop: 17 }, formulaStatValue: { color: C.ink, fontSize: 15, fontWeight: "900", textAlign: "center" }, formulaStatLabel: { color: C.muted, fontSize: 8, textAlign: "center", marginTop: 3 }
});
