import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { usePlants } from "@/context/PlantContext";

const PLANT_EMOJIS = ["🌿", "🪴", "🌵", "🌸", "🌳", "🌱", "🍀", "🌺", "🌻", "🎋"];

const LOCATIONS = ["غرفة المعيشة", "غرفة النوم", "المطبخ", "الحمام", "المكتب", "الشرفة", "الممر"];

type Sunlight = "full" | "partial" | "shade";

export default function AddPlantScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addPlant } = usePlants();

  const [name, setName] = useState("");
  const [species, setSpecies] = useState("");
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [wateringFreq, setWateringFreq] = useState("7");
  const [fertilizingFreq, setFertilizingFreq] = useState("30");
  const [sunlight, setSunlight] = useState<Sunlight>("partial");
  const [notes, setNotes] = useState("");
  const [emoji, setEmoji] = useState("🌿");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleSave = () => {
    if (!name.trim()) { Alert.alert("خطأ", "الرجاء إدخال اسم النبتة"); return; }
    const freq = parseInt(wateringFreq);
    const fertFreq = parseInt(fertilizingFreq);
    if (isNaN(freq) || freq < 1) { Alert.alert("خطأ", "أدخل تكرار ري صحيح"); return; }

    const nextWatering = new Date();
    nextWatering.setDate(nextWatering.getDate() + freq);

    addPlant({
      name: name.trim(),
      species: species.trim() || "غير محدد",
      location,
      wateringFrequency: freq,
      fertilizingFrequency: isNaN(fertFreq) ? 30 : fertFreq,
      sunlight,
      notes: notes.trim(),
      health: "good",
      lastWatered: new Date().toISOString(),
      nextWatering: nextWatering.toISOString(),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="x" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إضافة نبتة جديدة</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveText}>حفظ</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 + (Platform.OS === "web" ? 34 : insets.bottom) }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Emoji Picker */}
        <Text style={[styles.label, { color: colors.foreground }]}>اختر رمزاً</Text>
        <View style={styles.emojiRow}>
          {PLANT_EMOJIS.map((e) => (
            <TouchableOpacity
              key={e}
              style={[styles.emojiBtn, { borderColor: emoji === e ? colors.primary : colors.border, backgroundColor: emoji === e ? colors.primary + "18" : colors.card }]}
              onPress={() => { Haptics.selectionAsync(); setEmoji(e); }}
            >
              <Text style={{ fontSize: 24 }}>{e}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Name */}
        <Text style={[styles.label, { color: colors.foreground }]}>اسم النبتة *</Text>
        <TextInput
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
          placeholder="مثال: مونستيرا الكبيرة"
          placeholderTextColor={colors.mutedForeground}
          value={name}
          onChangeText={setName}
          textAlign="right"
        />

        {/* Species */}
        <Text style={[styles.label, { color: colors.foreground }]}>النوع العلمي</Text>
        <TextInput
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
          placeholder="مثال: Monstera deliciosa"
          placeholderTextColor={colors.mutedForeground}
          value={species}
          onChangeText={setSpecies}
          textAlign="right"
        />

        {/* Location */}
        <Text style={[styles.label, { color: colors.foreground }]}>الموقع</Text>
        <View style={styles.locationGrid}>
          {LOCATIONS.map((loc) => (
            <TouchableOpacity
              key={loc}
              style={[styles.locationChip, { borderColor: location === loc ? colors.primary : colors.border, backgroundColor: location === loc ? colors.primary : colors.card }]}
              onPress={() => { Haptics.selectionAsync(); setLocation(loc); }}
            >
              <Text style={[styles.locationText, { color: location === loc ? "#fff" : colors.foreground }]}>{loc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sunlight */}
        <Text style={[styles.label, { color: colors.foreground }]}>احتياج الضوء</Text>
        <View style={styles.sunRow}>
          {([["full", "ضوء كامل", "sun"], ["partial", "ضوء جزئي", "cloud"], ["shade", "ظل", "moon"]] as const).map(([val, lbl, icon]) => (
            <TouchableOpacity
              key={val}
              style={[styles.sunChip, { borderColor: sunlight === val ? colors.primary : colors.border, backgroundColor: sunlight === val ? colors.primary + "18" : colors.card }]}
              onPress={() => setSunlight(val)}
            >
              <Feather name={icon} size={14} color={sunlight === val ? colors.primary : colors.mutedForeground} />
              <Text style={[styles.sunText, { color: sunlight === val ? colors.primary : colors.foreground }]}>{lbl}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Watering */}
        <Text style={[styles.label, { color: colors.foreground }]}>تكرار الري (بالأيام)</Text>
        <TextInput
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
          placeholder="7"
          placeholderTextColor={colors.mutedForeground}
          value={wateringFreq}
          onChangeText={setWateringFreq}
          keyboardType="number-pad"
          textAlign="right"
        />

        {/* Fertilizing */}
        <Text style={[styles.label, { color: colors.foreground }]}>تكرار التسميد (بالأيام)</Text>
        <TextInput
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
          placeholder="30"
          placeholderTextColor={colors.mutedForeground}
          value={fertilizingFreq}
          onChangeText={setFertilizingFreq}
          keyboardType="number-pad"
          textAlign="right"
        />

        {/* Notes */}
        <Text style={[styles.label, { color: colors.foreground }]}>ملاحظات</Text>
        <TextInput
          style={[styles.textArea, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
          placeholder="أي ملاحظات خاصة بالنبتة..."
          placeholderTextColor={colors.mutedForeground}
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          textAlign="right"
          textAlignVertical="top"
        />

        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
          <Feather name="check" size={18} color="#fff" />
          <Text style={styles.saveBtnText}>حفظ النبتة</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 14 },
  headerTitle: { color: "#fff", fontSize: 16, fontWeight: "700" },
  saveText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  label: { fontSize: 14, fontWeight: "600", textAlign: "right", marginBottom: 8, marginTop: 16 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  textArea: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, minHeight: 80 },
  emojiRow: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  emojiBtn: { width: 50, height: 50, borderRadius: 12, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  locationGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  locationChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  locationText: { fontSize: 13, fontWeight: "500" },
  sunRow: { flexDirection: "row-reverse", gap: 10 },
  sunChip: { flex: 1, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, borderWidth: 1, paddingVertical: 12 },
  sunText: { fontSize: 13, fontWeight: "500" },
  saveBtn: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 16, paddingVertical: 14, marginTop: 24 },
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
