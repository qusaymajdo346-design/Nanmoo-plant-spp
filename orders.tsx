import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { Order } from "@/constants/mockData";

function getStatusLabel(status: string): string {
  switch (status) {
    case "pending": return "قيد الانتظار";
    case "processing": return "جارٍ التجهيز";
    case "shipped": return "في الطريق";
    case "delivered": return "تم التسليم";
    case "cancelled": return "ملغي";
  }
  return status;
}

function getStatusColor(status: string, colors: ReturnType<typeof useColors>): string {
  switch (status) {
    case "pending": return colors.warning;
    case "processing": return colors.info;
    case "shipped": return colors.primary;
    case "delivered": return colors.success;
    case "cancelled": return colors.destructive;
  }
  return colors.mutedForeground;
}

export default function OrdersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [orders, setOrders] = useState<Order[]>([]);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  useEffect(() => {
    AsyncStorage.getItem("@orders")
      .then((v) => v && setOrders(JSON.parse(v)))
      .catch(() => {});
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>طلباتي</Text>
        <View style={{ width: 22 }} />
      </View>

      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 80 + (Platform.OS === "web" ? 34 : insets.bottom) }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const statusColor = getStatusColor(item.status, colors);
          return (
            <View style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.orderHeader}>
                <View style={[styles.statusBadge, { backgroundColor: statusColor + "22" }]}>
                  <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                  <Text style={[styles.statusText, { color: statusColor }]}>{getStatusLabel(item.status)}</Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={[styles.orderId, { color: colors.mutedForeground }]}>#{item.id.slice(-6)}</Text>
                  <Text style={[styles.orderDate, { color: colors.mutedForeground }]}>
                    {new Date(item.date).toLocaleDateString("ar-SA", { day: "numeric", month: "long" })}
                  </Text>
                </View>
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <View style={styles.itemsList}>
                {item.items.map((ci, i) => (
                  <View key={i} style={styles.orderItem}>
                    <Text style={[styles.orderItemQty, { color: colors.mutedForeground }]}>× {ci.quantity}</Text>
                    <Text style={[styles.orderItemName, { color: colors.foreground }]}>{ci.product.name}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.orderFooter}>
                <Text style={[styles.orderTotal, { color: colors.primary }]}>{item.total} ر.س</Text>
                <Text style={[styles.itemCount, { color: colors.mutedForeground }]}>{item.items.length} منتج</Text>
              </View>

              {/* Progress */}
              {item.status !== "cancelled" && (
                <View style={styles.progressSteps}>
                  {["pending", "processing", "shipped", "delivered"].map((s, i, arr) => {
                    const statuses = ["pending", "processing", "shipped", "delivered"];
                    const currentIdx = statuses.indexOf(item.status);
                    const active = i <= currentIdx;
                    return (
                      <React.Fragment key={s}>
                        <View style={[styles.stepDot, { backgroundColor: active ? colors.primary : colors.border }]} />
                        {i < arr.length - 1 && (
                          <View style={[styles.stepLine, { backgroundColor: active && i < currentIdx ? colors.primary : colors.border, flex: 1 }]} />
                        )}
                      </React.Fragment>
                    );
                  })}
                </View>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="package" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>لا توجد طلبات</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>ابدأ التسوق من متجرنا</Text>
            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={() => router.push("/(tabs)/store")}>
              <Text style={styles.btnText}>تصفح المتجر</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 14, borderBottomWidth: 1 },
  title: { fontSize: 18, fontWeight: "700" },
  orderCard: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 12 },
  orderHeader: { flexDirection: "row-reverse", alignItems: "flex-start", justifyContent: "space-between" },
  statusBadge: { flexDirection: "row-reverse", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: "700" },
  orderId: { fontSize: 13, fontWeight: "600" },
  orderDate: { fontSize: 12, marginTop: 2 },
  divider: { height: 1 },
  itemsList: { gap: 6 },
  orderItem: { flexDirection: "row-reverse", gap: 8 },
  orderItemName: { fontSize: 13, flex: 1, textAlign: "right" },
  orderItemQty: { fontSize: 13 },
  orderFooter: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "center" },
  orderTotal: { fontSize: 17, fontWeight: "800" },
  itemCount: { fontSize: 12 },
  progressSteps: { flexDirection: "row-reverse", alignItems: "center", marginTop: 4 },
  stepDot: { width: 10, height: 10, borderRadius: 5 },
  stepLine: { height: 2 },
  empty: { alignItems: "center", paddingTop: 100, gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "700" },
  emptySub: { fontSize: 14, textAlign: "center" },
  btn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14, marginTop: 8 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
