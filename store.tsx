import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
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
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, Product } from "@/constants/mockData";

type Category = "all" | "plants" | "fertilizers" | "pesticides" | "tools";

const CATEGORIES: { key: Category; label: string; emoji: string }[] = [
  { key: "all", label: "الكل", emoji: "🛍️" },
  { key: "plants", label: "نباتات", emoji: "🌿" },
  { key: "fertilizers", label: "أسمدة", emoji: "🌱" },
  { key: "pesticides", label: "مبيدات", emoji: "🛡️" },
  { key: "tools", label: "أدوات", emoji: "🔧" },
];

export default function StoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { itemCount } = useCart();
  const [category, setCategory] = useState<Category>("all");
  const [query, setQuery] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = PRODUCTS.filter((p) => {
    const matchCat = category === "all" || p.category === category;
    const matchQ = !query || p.name.includes(query) || p.description.includes(query);
    return matchCat && matchQ;
  });

  const featured = PRODUCTS.filter((p) => p.badge);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>المتجر 🛍️</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[styles.cartBtn, { backgroundColor: colors.primary }]}
              onPress={() => { Haptics.selectionAsync(); router.push("/cart"); }}
            >
              <Feather name="shopping-cart" size={18} color="#fff" />
              {itemCount > 0 && (
                <View style={[styles.cartBadge, { backgroundColor: colors.warning }]}>
                  <Text style={styles.cartBadgeText}>{itemCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.wishBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              onPress={() => router.push("/wishlist")}
            >
              <Feather name="heart" size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="ابحث في المتجر..."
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
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 + (Platform.OS === "web" ? 34 : insets.bottom) }}>
        {/* Categories */}
        <FlatList
          horizontal
          data={CATEGORIES}
          keyExtractor={(c) => c.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingVertical: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.catChip, { backgroundColor: category === item.key ? colors.primary : colors.card, borderColor: category === item.key ? colors.primary : colors.border }]}
              onPress={() => { Haptics.selectionAsync(); setCategory(item.key); }}
            >
              <Text style={styles.catEmoji}>{item.emoji}</Text>
              <Text style={[styles.catLabel, { color: category === item.key ? "#fff" : colors.mutedForeground }]}>{item.label}</Text>
            </TouchableOpacity>
          )}
          inverted
        />

        {/* Featured (only when no filter) */}
        {category === "all" && !query && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🔥 الأكثر مبيعاً</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row-reverse", gap: 10 }}>
                {featured.slice(0, 4).map((p) => (
                  <View key={p.id} style={{ width: 150 }}>
                    <ProductCard product={p} />
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Coupon Banner */}
        {!query && category === "all" && (
          <TouchableOpacity style={[styles.couponBanner, { backgroundColor: colors.primary }]} activeOpacity={0.9}>
            <View>
              <Text style={styles.couponTitle}>كود خصم 15%</Text>
              <Text style={styles.couponSub}>استخدم كود: GROW2025</Text>
            </View>
            <View style={[styles.couponCode, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <Text style={styles.couponCodeText}>GROW2025</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Products Grid */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {category === "all" ? "جميع المنتجات" : CATEGORIES.find((c) => c.key === category)?.label}
            {" "}({filtered.length})
          </Text>
          <View style={styles.grid}>
            {filtered.map((p, i) => (
              <View key={p.id} style={styles.gridItem}>
                <ProductCard product={p} />
              </View>
            ))}
          </View>
          {filtered.length === 0 && (
            <View style={styles.empty}>
              <Feather name="package" size={36} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>لا توجد منتجات</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 4, borderBottomWidth: 1 },
  headerRow: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  title: { fontSize: 24, fontWeight: "800" },
  headerActions: { flexDirection: "row-reverse", gap: 8 },
  cartBtn: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", position: "relative" },
  cartBadge: { position: "absolute", top: -4, right: -4, width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  cartBadgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  wishBtn: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  searchBox: { flexDirection: "row-reverse", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8, marginBottom: 4 },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  catChip: { flexDirection: "row-reverse", alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  catEmoji: { fontSize: 14 },
  catLabel: { fontSize: 13, fontWeight: "600" },
  section: { paddingHorizontal: 20, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "700", textAlign: "right", marginBottom: 12 },
  grid: { flexDirection: "row-reverse", flexWrap: "wrap" },
  gridItem: { width: "50%", padding: 4 },
  couponBanner: { marginHorizontal: 20, borderRadius: 16, padding: 16, flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  couponTitle: { color: "#fff", fontSize: 15, fontWeight: "800" },
  couponSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 3 },
  couponCode: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  couponCodeText: { color: "#fff", fontWeight: "700", fontSize: 13, letterSpacing: 1 },
  empty: { alignItems: "center", paddingVertical: 40, gap: 10 },
  emptyText: { fontSize: 14, fontWeight: "500" },
});
