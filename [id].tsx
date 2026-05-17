import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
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

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ar-SA", { day: "numeric", month: "long", year: "numeric" });
}

function daysAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "اليوم";
  if (days === 1) return "أمس";
  return `منذ ${days} أيام`;
}

export default function PlantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { plants, waterPlant, deletePlant, addGrowthLog } = usePlants();
  const plant = plants.find((p) => p.id === id);
  const [showAddLog, setShowAddLog] = useState(false);
  const [logHeight, setLogHeight] = useState("");
  const [logNotes, setLogNotes] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!plant) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>النبتة غير موجودة</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: colors.primary, marginTop: 10 }}>عودة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const daysUntil = Math.ceil((new Date(plant.nextWatering).getTime() - Date.now()) / 86400000);
  const needsWater = daysUntil <= 0;

  const handleDelete = () => {
    Alert.alert("حذف النبتة", `هل تريد حذف ${plant.name}؟`, [
      { text: "إلغاء", style: "cancel" },
      { text: "حذف", style: "destructive", onPress: () => { deletePlant(plant.id); router.back(); } },
    ]);
  };

  const handleAddLog = () => {
    const h = parseFloat(logHeight);
    if (isNaN(h) || h <= 0) { Alert.alert("خطأ", "أدخل ارتفاعاً صحيحاً"); return; }
    addGrowthLog(plant.id, { date: new Date().toISOString(), height: h, notes: logNotes });
    setShowAddLog(false);
    setLogHeight("");
    setLogNotes("");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const getPlantEmoji = (name: string) => {
    if (name.includes("مونستيرا")) return "🌿";
    if (name.includes("بوثوس")) return "🪴";
    if (name.includes("سانسيفيريا")) return "🌵";
    if (name.includes("زنبق")) return "🌸";
    return "🌱";
  };

  const maxH = plant.growthLogs.length > 0 ? Math.max(...plant.growthLogs.map((l) => l.height)) : 10;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-right" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{plant.name}</Text>
          <TouchableOpacity style={[styles.deleteBtn, { backgroundColor: "rgba(255,255,255,0.15)" }]} onPress={handleDelete}>
            <Feather name="trash-2" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.heroEmoji}>
          <Text style={{ fontSize: 60 }}>{getPlantEmoji(plant.name)}</Text>
        </View>
        <Text style={styles.speciesText}>{plant.species}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 80 + (Platform.OS === "web" ? 34 : insets.bottom) }} showsVerticalScrollIndicator={false}>
        {/* Quick Stats */}
        <View style={styles.statsRow}>
          {[
            { label: "الموقع", value: plant.location, icon: "map-pin" },
            { label: "الري", value: `كل ${plant.wateringFrequency} أيام`, icon: "droplet" },
            { label: "آخر ري", value: daysAgo(plant.lastWatered), icon: "clock" },
          ].map((s) => (
            <View key={s.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name={s.icon as any} size={16} color={colors.primary} />
              <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Water Button */}
        {needsWater && (
          <TouchableOpacity
            style={[styles.waterBtn, { backgroundColor: colors.accent }]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); waterPlant(plant.id); }}
          >
            <Feather name="droplet" size={18} color="#fff" />
            <Text style={styles.waterBtnText}>سقيت النبتة الآن</Text>
          </TouchableOpacity>
        )}

        {/* Growth Chart */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>📈 سجل النمو</Text>
        {plant.growthLogs.length > 0 ? (
          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.chartBars}>
              {plant.growthLogs.map((log) => (
                <View key={log.id} style={styles.barColumn}>
                  <Text style={[styles.barHeight, { color: colors.mutedForeground }]}>{log.height}</Text>
                  <View style={[styles.barWrapper, { backgroundColor: colors.border }]}>
                    <View style={[styles.barFill, { height: `${(log.height / maxH) * 100}%`, backgroundColor: colors.primary }]} />
                  </View>
                  <Text style={[styles.barDate, { color: colors.mutedForeground }]}>
                    {new Date(log.date).toLocaleDateString("ar", { month: "short", day: "numeric" })}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={[styles.chartUnit, { color: colors.mutedForeground }]}>الارتفاع بالسنتيمتر</Text>
          </View>
        ) : (
          <View style={[styles.emptyChart, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="bar-chart-2" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>لا توجد سجلات نمو بعد</Text>
          </View>
        )}

        {/* Add Growth Log */}
        {!showAddLog ? (
          <TouchableOpacity
            style={[styles.addLogBtn, { borderColor: colors.primary, backgroundColor: colors.primary + "10" }]}
            onPress={() => setShowAddLog(true)}
          >
            <Feather name="plus" size={16} color={colors.primary} />
            <Text style={[styles.addLogText, { color: colors.primary }]}>أضف قياس نمو</Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.logForm, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.foreground }]}>قياس نمو جديد</Text>
            <TextInput
              style={[styles.formInput, { borderColor: colors.border, backgroundColor: colors.background, color: colors.foreground }]}
              placeholder="الارتفاع (سم)"
              placeholderTextColor={colors.mutedForeground}
              value={logHeight}
              onChangeText={setLogHeight}
              keyboardType="numeric"
              textAlign="right"
            />
            <TextInput
              style={[styles.formInput, { borderColor: colors.border, backgroundColor: colors.background, color: colors.foreground }]}
              placeholder="ملاحظات (اختياري)"
              placeholderTextColor={colors.mutedForeground}
              value={logNotes}
              onChangeText={setLogNotes}
              textAlign="right"
            />
            <View style={styles.formBtns}>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleAddLog}>
                <Text style={styles.saveBtnText}>حفظ</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: colors.secondary }]} onPress={() => setShowAddLog(false)}>
                <Text style={[styles.cancelBtnText, { color: colors.foreground }]}>إلغاء</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Notes */}
        {plant.notes && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>📝 الملاحظات</Text>
            <View style={[styles.notesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.notesText, { color: colors.foreground }]}>{plant.notes}</Text>
            </View>
          </>
        )}

        {/* Info */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>ℹ️ معلومات النبتة</Text>
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            { label: "تاريخ الإضافة", value: formatDate(plant.addedAt) },
            { label: "الضوء المطلوب", value: plant.sunlight === "full" ? "ضوء كامل" : plant.sunlight === "partial" ? "ضوء جزئي" : "ظل" },
            { label: "تكرار التسميد", value: `كل ${plant.fertilizingFrequency} يوم` },
            { label: "الحالة الصحية", value: plant.health === "excellent" ? "ممتازة" : plant.health === "good" ? "جيدة" : plant.health === "fair" ? "مقبولة" : "ضعيفة" },
          ].map((info, i, arr) => (
            <View key={info.label} style={[styles.infoRow, i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>{info.value}</Text>
              <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{info.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { justifyContent: "center", alignItems: "center" },
  notFound: { fontSize: 16 },
  header: { paddingHorizontal: 20, paddingBottom: 20, alignItems: "center", borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerRow: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", width: "100%" },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  deleteBtn: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  heroEmoji: { marginTop: 16 },
  speciesText: { color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 6, fontStyle: "italic" },
  statsRow: { flexDirection: "row-reverse", gap: 8, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 12, alignItems: "center", gap: 6 },
  statValue: { fontSize: 13, fontWeight: "700", textAlign: "center" },
  statLabel: { fontSize: 11, textAlign: "center" },
  waterBtn: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingVertical: 14, marginBottom: 20 },
  waterBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  sectionTitle: { fontSize: 16, fontWeight: "700", textAlign: "right", marginBottom: 12 },
  chartCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  chartBars: { flexDirection: "row-reverse", gap: 8, alignItems: "flex-end", height: 120 },
  barColumn: { flex: 1, alignItems: "center", gap: 4 },
  barHeight: { fontSize: 9 },
  barWrapper: { flex: 1, width: "80%", borderRadius: 4, overflow: "hidden", justifyContent: "flex-end" },
  barFill: { borderRadius: 4 },
  barDate: { fontSize: 9, textAlign: "center" },
  chartUnit: { fontSize: 10, textAlign: "center", marginTop: 8 },
  emptyChart: { borderRadius: 14, borderWidth: 1, padding: 28, alignItems: "center", gap: 8, marginBottom: 12 },
  emptyText: { fontSize: 13 },
  addLogBtn: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, borderWidth: 1, paddingVertical: 12, marginBottom: 20 },
  addLogText: { fontSize: 14, fontWeight: "600" },
  logForm: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 20, gap: 10 },
  formTitle: { fontSize: 15, fontWeight: "700", textAlign: "right" },
  formInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  formBtns: { flexDirection: "row-reverse", gap: 10 },
  saveBtn: { flex: 1, borderRadius: 10, paddingVertical: 11, alignItems: "center" },
  saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  cancelBtn: { flex: 1, borderRadius: 10, paddingVertical: 11, alignItems: "center" },
  cancelBtnText: { fontWeight: "600", fontSize: 14 },
  notesCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 20 },
  notesText: { fontSize: 14, lineHeight: 22, textAlign: "right" },
  infoCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden", marginBottom: 20 },
  infoRow: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", padding: 14 },
  infoLabel: { fontSize: 13 },
  infoValue: { fontSize: 13, fontWeight: "600" },
});
