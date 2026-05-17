import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { Product } from "@/constants/mockData";

interface ProductCardProps {
  product: Product;
  horizontal?: boolean;
}

function getCategoryEmoji(cat: Product["category"]): string {
  switch (cat) {
    case "plants": return "🌿";
    case "fertilizers": return "🌱";
    case "pesticides": return "🛡️";
    case "tools": return "🔧";
  }
}

export default function ProductCard({ product, horizontal = false }: ProductCardProps) {
  const colors = useColors();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(product.id);
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  const handleAdd = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addToCart(product);
  };

  const handleWishlist = () => {
    Haptics.selectionAsync();
    wishlisted ? removeFromWishlist(product.id) : addToWishlist(product);
  };

  const handlePress = () => router.push(`/product/${product.id}`);

  if (horizontal) {
    return (
      <TouchableOpacity
        style={[styles.hCard, { backgroundColor: colors.card, shadowColor: colors.shadow, borderColor: colors.border }]}
        onPress={handlePress}
        activeOpacity={0.88}
      >
        <View style={[styles.hEmoji, { backgroundColor: colors.secondary }]}>
          <Text style={styles.bigEmoji}>{getCategoryEmoji(product.category)}</Text>
        </View>
        <View style={styles.hInfo}>
          <View style={styles.hTop}>
            <Text style={[styles.productName, { color: colors.foreground }]} numberOfLines={2}>{product.name}</Text>
            {product.badge && (
              <View style={[styles.badge, { backgroundColor: colors.primary + "22" }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>{product.badge}</Text>
              </View>
            )}
          </View>
          <View style={styles.starsRow}>
            <Feather name="star" size={11} color={colors.warning} />
            <Text style={[styles.rating, { color: colors.mutedForeground }]}>{product.rating} ({product.reviews})</Text>
          </View>
          <View style={styles.hBottom}>
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: colors.primary }]}>{product.price} ر.س</Text>
              {product.originalPrice && (
                <Text style={[styles.originalPrice, { color: colors.mutedForeground }]}>{product.originalPrice}</Text>
              )}
            </View>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: product.inStock ? colors.primary : colors.muted }]}
              onPress={handleAdd}
              disabled={!product.inStock}
            >
              <Feather name="plus" size={16} color={product.inStock ? "#fff" : colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow, borderColor: colors.border }]}
      onPress={handlePress}
      activeOpacity={0.88}
    >
      <View style={[styles.emojiBox, { backgroundColor: colors.secondary }]}>
        <Text style={styles.bigEmoji}>{getCategoryEmoji(product.category)}</Text>
        {discount > 0 && (
          <View style={[styles.discountBadge, { backgroundColor: colors.destructive }]}>
            <Text style={styles.discountText}>-{discount}%</Text>
          </View>
        )}
        <TouchableOpacity style={styles.wishBtn} onPress={handleWishlist}>
          <Feather name="heart" size={14} color={wishlisted ? "#EF4444" : colors.mutedForeground} fill={wishlisted ? "#EF4444" : "transparent"} />
        </TouchableOpacity>
      </View>
      {product.badge && (
        <View style={[styles.badge, { backgroundColor: colors.primary + "22", alignSelf: "flex-end", marginTop: 6 }]}>
          <Text style={[styles.badgeText, { color: colors.primary }]}>{product.badge}</Text>
        </View>
      )}
      <Text style={[styles.productName, { color: colors.foreground, textAlign: "right", marginTop: 6 }]} numberOfLines={2}>{product.name}</Text>
      <View style={[styles.starsRow, { justifyContent: "flex-end" }]}>
        <Feather name="star" size={11} color={colors.warning} />
        <Text style={[styles.rating, { color: colors.mutedForeground }]}>{product.rating}</Text>
      </View>
      <View style={styles.cardBottom}>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: product.inStock ? colors.primary : colors.muted }]}
          onPress={handleAdd}
          disabled={!product.inStock}
        >
          <Feather name="shopping-cart" size={14} color={product.inStock ? "#fff" : colors.mutedForeground} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.price, { color: colors.primary }]}>{product.price} ر.س</Text>
          {product.originalPrice && (
            <Text style={[styles.originalPrice, { color: colors.mutedForeground, textAlign: "right" }]}>{product.originalPrice}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    flex: 1,
    margin: 5,
  },
  emojiBox: {
    height: 100,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bigEmoji: { fontSize: 44 },
  discountBadge: {
    position: "absolute",
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  discountText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  wishBtn: { position: "absolute", top: 6, right: 6, padding: 4 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  badgeText: { fontSize: 10, fontWeight: "700" },
  productName: { fontSize: 13, fontWeight: "600", lineHeight: 18 },
  starsRow: { flexDirection: "row-reverse", alignItems: "center", gap: 3, marginTop: 3 },
  rating: { fontSize: 11 },
  cardBottom: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  priceRow: { flexDirection: "row-reverse", alignItems: "center", gap: 5 },
  price: { fontSize: 14, fontWeight: "800" },
  originalPrice: { fontSize: 11, textDecorationLine: "line-through" },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  hCard: {
    flexDirection: "row-reverse",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 10,
    gap: 12,
    alignItems: "center",
  },
  hEmoji: {
    width: 68,
    height: 68,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  hInfo: { flex: 1 },
  hTop: { alignItems: "flex-end" },
  hBottom: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
});
