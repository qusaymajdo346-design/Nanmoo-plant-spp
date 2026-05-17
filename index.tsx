import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { usePlants } from "@/context/PlantContext";
import PlantCard from "@/components/PlantCard";
import { PLANT_TIPS } from "@/constants/mockData";
import { useSettings } from "@/context/SettingsContext";

function getArabicTime(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "صباح الخير";
  if (hour < 17) return "مساء الخير";
  return "مساء النور";
}

function getArabicDate(): string {
  return new Date().toLocaleDateString("ar-SA", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { plants, getPlantsNeedingWater } = usePlants();
  const { announcements } = useSettings();
  const needWater = getPlantsNeedingWater();
  const [tipIndex] = useState(() => Math.floor(Math.random() * PLANT_TIPS.length));
  const tip = PLANT_TIPS[tipIndex];

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 100 + (Platform.OS === "web" ? 34 : insets.bottom) }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.primary }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerTextGroup}>
            <Text style={styles.greeting}>{getArabicTime()}</Text>
            <Text style={styles.userName}>{user?.name ?? "أهلاً"} 👋</Text>
            <Text style={styles.date}>{getArabicDate()}</Text>
          </View>
          <TouchableOpacity
            style={[styles.chatFab, { backgroundColor: "rgba(255,255,255,0.2)" }]}
            onPress={() => router.push("/chat")}
          >
            <Feather name="message-circle" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
            <Text style={styles.statNum}>{plants.length}</Text>
            <Text style={styles.statLabel}>نباتاتي</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
            <Text style={styles.statNum}>{needWater.length}</Text>
            <Text style={styles.statLabel}>تحتاج ري</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
            <Text style={styles.statNum}>{user?.points ?? 0}</Text>
            <Text style={styles.statLabel}>نقاطي</Text>
          </View>
        </View>
      </View>

      {/* Live Announcements from API */}
      {announcements.length > 0 && announcements.map((ann) => (
        <View key={ann.id} style={[styles.announcement, { backgroundColor: colors.primary }]}>
          <Feather name="bell" size={13} color="rgba(255,255,255,0.85)" />
          <Text style={styles.announcementText}>{ann.message}</Text>
        </View>
      ))}

      <View style={styles.body}>
        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>الإجراءات السريعة</Text>
        <View style={styles.quickActions}>
          {[
            { icon: "camera", label: "تشخيص", color: colors.accent, route: "/(tabs)/diagnose" },
            { icon: "message-circle", label: "المساعد", color: "#8B5CF6", route: "/chat" },
            { icon: "shopping-bag", label: "المتجر", color: colors.warning, route: "/(tabs)/store" },
            { icon: "plus-circle", label: "إضافة نبتة", color: colors.success, route: "/add-plant" },
          ].map((a) => (
            <TouchableOpacity
              key={a.label}
              style={[styles.quickBtn, { backgroundColor: a.color + "18" }]}
              onPress={() => {
                Haptics.selectionAsync();
                router.push(a.route as any);
              }}
            >
              <View style={[styles.quickIcon, { backgroundColor: a.color }]}>
                <Feather name={a.icon as any} size={18} color="#fff" />
              </View>
              <Text style={[styles.quickLabel, { color: colors.foreground }]}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Needs Water */}
        {needWater.length > 0 && (
          <>
            <View style={styles.sectionRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🚿 تحتاج ري الآن</Text>
              <View style={[styles.badge, { backgroundColor: colors.warning }]}>
                <Text style={styles.badgeText}>{needWater.length}</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll} contentContainerStyle={{ paddingRight: 4 }}>
              {needWater.map((p) => (
                <PlantCard key={p.id} plant={p} compact />
              ))}
            </ScrollView>
          </>
        )}

        {/* My Plants */}
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🌿 نباتاتي</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/plants")}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>عرض الكل</Text>
          </TouchableOpacity>
        </View>
        {plants.slice(0, 3).map((p) => (
          <PlantCard key={p.id} plant={p} />
        ))}
        {plants.length === 0 && (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="wind" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>لا توجد نباتات بعد</Text>
            <TouchableOpacity
              style={[styles.addFirstBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/add-plant")}
            >
              <Text style={styles.addFirstBtnText}>أضف نبتتك الأولى</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Plant Tip */}
        <View style={[styles.tipCard, { backgroundColor: colors.primary + "12", borderColor: colors.primary + "30" }]}>
          <View style={styles.tipHeader}>
            <Feather name="zap" size={14} color={colors.primary} />
            <Text style={[styles.tipTitle, { color: colors.primary }]}>نصيحة اليوم</Text>
          </View>
          <Text style={[styles.tipText, { color: colors.foreground }]}>{tip.tip}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 24, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerContent: { flexDirection: "row-reverse", alignItems: "flex-start", justifyContent: "space-between" },
  headerTextGroup: { alignItems: "flex-end" },
  greeting: { color: "rgba(255,255,255,0.75)", fontSize: 14 },
  userName: { color: "#fff", fontSize: 22, fontWeight: "800", textAlign: "right" },
  date: { color: "rgba(255,255,255,0.6)", fontSize: 12, marginTop: 2 },
  chatFab: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  statsRow: { flexDirection: "row-reverse", gap: 10, marginTop: 16 },
  statCard: { flex: 1, borderRadius: 14, padding: 12, alignItems: "center" },
  statNum: { color: "#fff", fontSize: 22, fontWeight: "800" },
  statLabel: { color: "rgba(255,255,255,0.75)", fontSize: 11, marginTop: 2 },
  body: { padding: 20, paddingTop: 24 },
  sectionTitle: { fontSize: 17, fontWeight: "700", textAlign: "right", marginBottom: 12 },
  sectionRow: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  seeAll: { fontSize: 13, fontWeight: "600" },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  quickActions: { flexDirection: "row-reverse", gap: 10, marginBottom: 24 },
  quickBtn: { flex: 1, borderRadius: 14, padding: 12, alignItems: "center", gap: 8 },
  quickIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  quickLabel: { fontSize: 11, fontWeight: "600", textAlign: "center" },
  hScroll: { marginBottom: 20, marginLeft: -4 },
  emptyState: { borderRadius: 16, borderWidth: 1, padding: 30, alignItems: "center", gap: 10, marginBottom: 16 },
  emptyText: { fontSize: 14, fontWeight: "500" },
  addFirstBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, marginTop: 4 },
  addFirstBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  tipCard: { borderRadius: 14, padding: 14, borderWidth: 1, marginTop: 4 },
  tipHeader: { flexDirection: "row-reverse", alignItems: "center", gap: 6, marginBottom: 8 },
  tipTitle: { fontSize: 13, fontWeight: "700" },
  tipText: { fontSize: 14, lineHeight: 22, textAlign: "right" },
  announcement: { flexDirection: "row-reverse", alignItems: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 10 },
  announcementText: { color: "#fff", fontSize: 13, fontWeight: "600", flex: 1, textAlign: "right" },
});
