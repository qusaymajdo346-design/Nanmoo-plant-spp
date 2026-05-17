import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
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
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";

function getCategoryEmoji(cat: string): string {
  switch (cat) {
    case "plants": return "🌿";
    case "fertilizers": return "🌱";
    case "pesticides": return "🛡️";
    case "tools": return "🔧";
  }
  return "📦";
}

export default function CartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, removeFromCart, updateQuantity, total, clearCart, placeOrder } = useCart();
  const { settings } = useSettings();
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [address] = useState("الرياض، حي النرجس، شارع الأمير محمد");
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const freeShippingThreshold = 200;
  const deliveryFee = settings.storeDeliveryFee ?? 15;
  const discount = couponApplied ? Math.floor(total * 0.15) : 0;
  const shipping = total >= freeShippingThreshold ? 0 : deliveryFee;
  const finalTotal = total - discount + shipping;

  const applyCoupon = () => {
    if (coupon.toUpperCase() === "GROW2025") {
      setCouponApplied(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("تم تطبيق الكود!", "خصم 15% تم تطبيقه على طلبك");
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("كود خاطئ", "الكود المدخل غير صحيح. جرب: GROW2025");
    }
  };

  const handleOrder = () => {
    Alert.alert("تأكيد الطلب", `إجمالي الطلب: ${finalTotal} ر.س\nالعنوان: ${address}`, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "تأكيد",
        onPress: async () => {
          await placeOrder(address);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("تم الطلب!", "شكراً لطلبك! سيتم التوصيل خلال 2-3 أيام عمل.", [
            { text: "متابعة الطلبات", onPress: () => router.push("/orders") },
          ]);
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>سلة التسوق ({items.length})</Text>
        {items.length > 0 && (
          <TouchableOpacity onPress={() => { Haptics.selectionAsync(); clearCart(); }}>
            <Text style={[styles.clearText, { color: colors.destructive }]}>مسح الكل</Text>
          </TouchableOpacity>
        )}
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="shopping-cart" size={56} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>السلة فارغة</Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>أضف منتجات من المتجر</Text>
          <TouchableOpacity style={[styles.shopBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/(tabs)/store")}>
            <Text style={styles.shopBtnText}>تصفح المتجر</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(i) => i.product.id}
            contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={[styles.cartItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <TouchableOpacity onPress={() => { Haptics.selectionAsync(); removeFromCart(item.product.id); }}>
                  <Feather name="x" size={16} color={colors.destructive} />
                </TouchableOpacity>
                <View style={styles.qtyRow}>
                  <TouchableOpacity style={[styles.qtyBtn, { borderColor: colors.border }]} onPress={() => updateQuantity(item.product.id, item.quantity + 1)}>
                    <Feather name="plus" size={14} color={colors.foreground} />
                  </TouchableOpacity>
                  <Text style={[styles.qty, { color: colors.foreground }]}>{item.quantity}</Text>
                  <TouchableOpacity style={[styles.qtyBtn, { borderColor: colors.border }]} onPress={() => updateQuantity(item.product.id, item.quantity - 1)}>
                    <Feather name="minus" size={14} color={colors.foreground} />
                  </TouchableOpacity>
                </View>
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemName, { color: colors.foreground }]}>{item.product.name}</Text>
                  <Text style={[styles.itemPrice, { color: colors.primary }]}>{item.product.price * item.quantity} ر.س</Text>
                  <Text style={[styles.itemUnit, { color: colors.mutedForeground }]}>{item.product.price} ر.س / الوحدة</Text>
                </View>
                <View style={[styles.itemEmoji, { backgroundColor: colors.secondary }]}>
                  <Text style={{ fontSize: 28 }}>{getCategoryEmoji(item.product.category)}</Text>
                </View>
              </View>
            )}
          />

          {/* Summary */}
          <View style={[styles.summary, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 12 }]}>
            {/* Coupon */}
            <View style={[styles.couponRow, { borderColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.applyBtn, { backgroundColor: couponApplied ? colors.success : colors.primary }]}
                onPress={applyCoupon}
                disabled={couponApplied}
              >
                <Text style={styles.applyText}>{couponApplied ? "مطبق ✓" : "تطبيق"}</Text>
              </TouchableOpacity>
              <TextInput
                style={[styles.couponInput, { color: colors.foreground, backgroundColor: colors.background, borderColor: colors.border }]}
                placeholder="كود الخصم"
                placeholderTextColor={colors.mutedForeground}
                value={coupon}
                onChangeText={setCoupon}
                textAlign="right"
                autoCapitalize="characters"
                editable={!couponApplied}
              />
            </View>

            {/* Breakdown */}
            {[
              { label: "المجموع الفرعي", value: `${total} ر.س` },
              ...(discount > 0 ? [{ label: `خصم (15%)`, value: `-${discount} ر.س` }] : []),
              { label: "الشحن", value: shipping === 0 ? "مجاني" : `${shipping} ر.س` },
            ].map((row) => (
              <View key={row.label} style={styles.summaryRow}>
                <Text style={[styles.summaryValue, { color: row.label.includes("خصم") ? colors.success : colors.foreground }]}>{row.value}</Text>
                <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{row.label}</Text>
              </View>
            ))}

            <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.totalValue, { color: colors.primary }]}>{finalTotal} ر.س</Text>
              <Text style={[styles.totalLabel, { color: colors.foreground }]}>الإجمالي</Text>
            </View>

            <TouchableOpacity style={[styles.orderBtn, { backgroundColor: colors.primary }]} onPress={handleOrder}>
              <Text style={styles.orderBtnText}>تأكيد الطلب</Text>
              <Feather name="arrow-left" size={16} color="#fff" />
            </TouchableOpacity>

            {shipping > 0 && total < freeShippingThreshold && (
              <Text style={[styles.shippingHint, { color: colors.mutedForeground }]}>
                أضف {freeShippingThreshold - total} ر.س للحصول على شحن مجاني
              </Text>
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 14, borderBottomWidth: 1 },
  title: { fontSize: 18, fontWeight: "700" },
  clearText: { fontSize: 13, fontWeight: "600" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: "700" },
  emptySub: { fontSize: 14 },
  shopBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14, marginTop: 8 },
  shopBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  cartItem: { flexDirection: "row-reverse", alignItems: "center", gap: 12, borderRadius: 14, borderWidth: 1, padding: 12 },
  itemEmoji: { width: 56, height: 56, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  itemInfo: { flex: 1, alignItems: "flex-end" },
  itemName: { fontSize: 14, fontWeight: "600", textAlign: "right" },
  itemPrice: { fontSize: 15, fontWeight: "800", marginTop: 3 },
  itemUnit: { fontSize: 11, marginTop: 1 },
  qtyRow: { alignItems: "center", gap: 8 },
  qtyBtn: { width: 28, height: 28, borderRadius: 8, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  qty: { fontSize: 16, fontWeight: "700", minWidth: 24, textAlign: "center" },
  summary: { paddingHorizontal: 20, paddingTop: 16, borderTopWidth: 1, gap: 10 },
  couponRow: { flexDirection: "row-reverse", gap: 10, borderRadius: 12, overflow: "hidden", marginBottom: 4 },
  couponInput: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  applyBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  applyText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  summaryRow: { flexDirection: "row-reverse", justifyContent: "space-between" },
  summaryLabel: { fontSize: 13 },
  summaryValue: { fontSize: 13, fontWeight: "600" },
  totalRow: { flexDirection: "row-reverse", justifyContent: "space-between", paddingTop: 10, borderTopWidth: 1, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: "700" },
  totalValue: { fontSize: 20, fontWeight: "800" },
  orderBtn: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 16, paddingVertical: 14, marginTop: 4 },
  orderBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  shippingHint: { fontSize: 12, textAlign: "center" },
});
