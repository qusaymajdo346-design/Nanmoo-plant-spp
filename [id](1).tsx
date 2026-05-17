import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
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
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { PRODUCTS } from "@/constants/mockData";

function getCategoryEmoji(cat: string): string {
  switch (cat) {
    case "plants": return "🌿";
    case "fertilizers": return "🌱";
    case "pesticides": return "🛡️";
    case "tools": return "🔧";
  }
  return "📦";
}

function getCategoryLabel(cat: string): string {
  switch (cat) {
    case "plants": return "نباتات";
    case "fertilizers": return "أسمدة";
    case "pesticides": return "مبيدات";
    case "tools": return "أدوات";
  }
  return "";
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  const product = PRODUCTS.find((p) => p.id === id);
  const wishlisted = product ? isWishlisted(product.id) : false;

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!product) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }]}>
        <Text style={{ color: colors.mutedForeground }}>المنتج غير موجود</Text>
      </View>
    );
  }

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{getCategoryLabel(product.category)}</Text>
        <TouchableOpacity onPress={() => wishlisted ? removeFromWishlist(product.id) : addToWishlist(product)}>
          <Feather name="heart" size={22} color={wishlisted ? "#FCA5A5" : "rgba(255,255,255,0.7)"} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 100 + (Platform.OS === "web" ? 34 : insets.bottom) }} showsVerticalScrollIndicator={false}>
        {/* Product Hero */}
        <View style={[styles.hero, { backgroundColor: colors.secondary }]}>
          <Text style={styles.heroEmoji}>{getCategoryEmoji(product.category)}</Text>
          {discount > 0 && (
            <View style={[styles.discountBadge, { backgroundColor: colors.destructive }]}>
              <Text style={styles.discountText}>خصم {discount}%</Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          {product.badge && (
            <View style={[styles.badge, { backgroundColor: colors.primary + "22" }]}>
              <Text style={[styles.badgeText, { color: colors.primary }]}>{product.badge}</Text>
            </View>
          )}

          <Text style={[styles.productName, { color: colors.foreground }]}>{product.name}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Feather key={s} name="star" size={14} color={s <= Math.round(product.rating) ? colors.warning : colors.border} />
            ))}
            <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>{product.rating} ({product.reviews} تقييم)</Text>
          </View>

          {/* Price */}
          <View style={styles.priceRow}>
            <View>
              <Text style={[styles.price, { color: colors.primary }]}>{product.price} ر.س</Text>
              {product.originalPrice && (
                <Text style={[styles.originalPrice, { color: colors.mutedForeground }]}>{product.originalPrice} ر.س</Text>
              )}
            </View>
            <View style={[styles.stockBadge, { backgroundColor: product.inStock ? colors.success + "22" : colors.destructive + "22" }]}>
              <View style={[styles.stockDot, { backgroundColor: product.inStock ? colors.success : colors.destructive }]} />
              <Text style={[styles.stockText, { color: product.inStock ? colors.success : colors.destructive }]}>
                {product.inStock ? "متوفر" : "نفذ المخزون"}
              </Text>
            </View>
          </View>

          {/* Description */}
          <View style={[styles.descCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.descTitle, { color: colors.foreground }]}>وصف المنتج</Text>
            <Text style={[styles.desc, { color: colors.foreground }]}>{product.description}</Text>
          </View>

          {/* Features */}
          <View style={[styles.featuresCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {[
              "شحن مجاني للطلبات فوق 200 ر.س",
              "ضمان الجودة أو استرداد كامل",
              "شحن خلال 2-3 أيام عمل",
              "دعم فني متخصص",
            ].map((f, i) => (
              <View key={i} style={[styles.featureRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
                <Feather name="check-circle" size={14} color={colors.success} />
                <Text style={[styles.featureText, { color: colors.foreground }]}>{f}</Text>
              </View>
            ))}
          </View>

          {/* Related */}
          {related.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>منتجات مشابهة</Text>
              {related.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.relatedCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push(`/product/${p.id}`)}
                >
                  <Text style={{ fontSize: 28 }}>{getCategoryEmoji(p.category)}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.relatedName, { color: colors.foreground }]}>{p.name}</Text>
                    <Text style={[styles.relatedPrice, { color: colors.primary }]}>{p.price} ر.س</Text>
                  </View>
                  <Feather name="chevron-left" size={16} color={colors.mutedForeground} />
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomBar, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 8 }]}>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: product.inStock ? colors.primary : colors.muted }]}
          onPress={() => { if (product.inStock) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); addToCart(product); router.push("/cart"); } }}
          disabled={!product.inStock}
        >
          <Feather name="shopping-cart" size={18} color={product.inStock ? "#fff" : colors.mutedForeground} />
          <Text style={[styles.addBtnText, { color: product.inStock ? "#fff" : colors.mutedForeground }]}>
            {product.inStock ? "أضف إلى السلة" : "نفذ المخزون"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 14 },
  headerTitle: { color: "#fff", fontSize: 16, fontWeight: "700" },
  hero: { height: 220, alignItems: "center", justifyContent: "center", position: "relative" },
  heroEmoji: { fontSize: 90 },
  discountBadge: { position: "absolute", top: 12, left: 12, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  discountText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  body: { padding: 20, gap: 14 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, alignSelf: "flex-end" },
  badgeText: { fontSize: 12, fontWeight: "700" },
  productName: { fontSize: 22, fontWeight: "800", textAlign: "right", lineHeight: 30 },
  ratingRow: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 12, marginRight: 4 },
  priceRow: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  price: { fontSize: 26, fontWeight: "800", textAlign: "right" },
  originalPrice: { fontSize: 14, textDecorationLine: "line-through", textAlign: "right" },
  stockBadge: { flexDirection: "row-reverse", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  stockDot: { width: 7, height: 7, borderRadius: 4 },
  stockText: { fontSize: 12, fontWeight: "600" },
  descCard: { borderRadius: 14, borderWidth: 1, padding: 14 },
  descTitle: { fontSize: 14, fontWeight: "700", textAlign: "right", marginBottom: 8 },
  desc: { fontSize: 14, lineHeight: 22, textAlign: "right" },
  featuresCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  featureRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10, padding: 12 },
  featureText: { fontSize: 13, flex: 1, textAlign: "right" },
  sectionTitle: { fontSize: 16, fontWeight: "700", textAlign: "right" },
  relatedCard: { flexDirection: "row-reverse", alignItems: "center", gap: 12, borderRadius: 14, borderWidth: 1, padding: 12 },
  relatedName: { fontSize: 14, fontWeight: "600", textAlign: "right" },
  relatedPrice: { fontSize: 13, fontWeight: "700", textAlign: "right", marginTop: 3 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 16, borderTopWidth: 1 },
  addBtn: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 16, paddingVertical: 14 },
  addBtnText: { fontSize: 16, fontWeight: "700" },
});
