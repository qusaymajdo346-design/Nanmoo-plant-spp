import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { usePlants } from "@/context/PlantContext";
import PlantCard from "@/components/PlantCard";
import { Plant } from "@/constants/mockData";

type Filter = "all" | "needWater" | "excellent" | "fair";

export default function PlantsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { plants } = usePlants();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = plants.filter((p) => {
    const matchQ = !query || p.name.includes(query) || p.species.toLowerCase().includes(query.toLowerCase()) || p.location.includes(query);
    const now = new Date();
    const matchF =
      filter === "all" ||
      (filter === "needWater" && new Date(p.nextWatering) <= now) ||
      (filter === "excellent" && p.health === "excellent") ||
      (filter === "fair" && (p.health === "fair" || p.health === "poor"));
    return matchQ && matchF;
  });

  const FILTERS: { key: Filter; label: string }[] = [
    { key: "all", label: "الكل" },
    { key: "needWater", label: "تحتاج ري" },
    { key: "excellent", label: "صحة ممتازة" },
    { key: "fair", label: "تحتاج عناية" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>نباتاتي 🌿</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{plants.length} نبتة</Text>

        {/* Search */}
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="ابحث عن نبتة..."
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
            textAlign="right"
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Feather name="x" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filters */}
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(i) => i.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 0 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterChip, { backgroundColor: filter === item.key ? colors.primary : colors.card, borderColor: filter === item.key ? colors.primary : colors.border }]}
              onPress={() => { Haptics.selectionAsync(); setFilter(item.key); }}
            >
              <Text style={[styles.filterText, { color: filter === item.key ? "#fff" : colors.mutedForeground }]}>{item.label}</Text>
            </TouchableOpacity>
          )}
          style={styles.filtersScroll}
          inverted
        />
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <PlantCard plant={item} />}
        contentContainerStyle={[styles.list, { paddingBottom: 100 + (Platform.OS === "web" ? 34 : insets.bottom) }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="wind" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>لا توجد نباتات</Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              {query ? "جرب بحثاً مختلفاً" : "أضف أول نبتة لتبدأ رحلتك"}
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, bottom: 90 + (Platform.OS === "web" ? 34 : insets.bottom) }]}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push("/add-plant"); }}
      >
        <Feather name="plus" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 24, fontWeight: "800", textAlign: "right" },
  subtitle: { fontSize: 13, textAlign: "right", marginTop: 2, marginBottom: 12 },
  searchBox: { flexDirection: "row-reverse", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8, marginBottom: 12 },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  filtersScroll: { marginHorizontal: 0 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 13, fontWeight: "600" },
  list: { padding: 20, paddingTop: 16 },
  empty: { alignItems: "center", paddingTop: 80, gap: 10 },
  emptyTitle: { fontSize: 17, fontWeight: "700" },
  emptySubtitle: { fontSize: 14, textAlign: "center" },
  fab: { position: "absolute", right: 20, width: 56, height: 56, borderRadius: 18, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6 },
});
