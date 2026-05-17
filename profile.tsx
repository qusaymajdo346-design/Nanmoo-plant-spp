import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { usePlants } from "@/context/PlantContext";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";

interface MenuItem {
  icon: string;
  label: string;
  onPress?: () => void;
  toggle?: boolean;
  value?: boolean | string;
  badge?: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { plants } = usePlants();
  const { itemCount } = useCart();
  const colorScheme = useColorScheme();
  const { settings } = useSettings();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const initials =
    user?.name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2) ?? "أح";

  const handleLogout = () => {
    Alert.alert("تسجيل الخروج", "هل تريد تسجيل الخروج؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "خروج", style: "destructive", onPress: logout },
    ]);
  };

  const menuSections: MenuSection[] = [
    {
      title: "حسابي",
      items: [
        { icon: "package", label: "طلباتي", onPress: () => router.push("/orders") },
        { icon: "heart", label: "المفضلة", onPress: () => router.push("/wishlist") },
        {
          icon: "shopping-cart",
          label: "سلة التسوق",
          badge: itemCount > 0 ? String(itemCount) : undefined,
          onPress: () => router.push("/cart"),
        },
      ],
    },
    {
      title: "الإعدادات",
      items: [
        { icon: "bell", label: "إشعارات الري", toggle: true, value: true },
        { icon: "moon", label: "الوضع الداكن", toggle: true, value: colorScheme === "dark" },
        { icon: "globe", label: "اللغة", value: "العربية" },
      ],
    },
    {
      title: "المساعدة",
      items: [
        { icon: "message-circle", label: "المساعد الذكي", onPress: () => router.push("/chat") },
        { icon: "info", label: "عن التطبيق", value: settings.storeName },
        { icon: "phone", label: "تواصل معنا", value: settings.contactPhone },
      ],
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 100 + (Platform.OS === "web" ? 34 : insets.bottom) }}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Header */}
      <View style={[styles.profileHeader, { paddingTop: topPad + 20, backgroundColor: colors.primary }]}>
        <View style={[styles.avatar, { backgroundColor: "rgba(255,255,255,0.25)" }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.profileName}>{user?.name}</Text>
        <Text style={styles.profileEmail}>{user?.email}</Text>

        {/* Points */}
        <View style={[styles.pointsCard, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
          <View style={styles.pointsItem}>
            <Text style={styles.pointsNum}>{plants.length}</Text>
            <Text style={styles.pointsLabel}>نباتاتي</Text>
          </View>
          <View style={[styles.pointsDivider, { backgroundColor: "rgba(255,255,255,0.3)" }]} />
          <View style={styles.pointsItem}>
            <Text style={styles.pointsNum}>{user?.points ?? 0}</Text>
            <Text style={styles.pointsLabel}>نقاطي</Text>
          </View>
          <View style={[styles.pointsDivider, { backgroundColor: "rgba(255,255,255,0.3)" }]} />
          <View style={styles.pointsItem}>
            <Text style={styles.pointsNum}>VIP</Text>
            <Text style={styles.pointsLabel}>مستواي</Text>
          </View>
        </View>
      </View>

      {/* Menu Sections */}
      <View style={styles.body}>
        {menuSections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{section.title}</Text>
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {section.items.map((item, idx) => (
                <TouchableOpacity
                  key={item.label}
                  style={[
                    styles.menuItem,
                    idx < section.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    item.onPress?.();
                  }}
                  disabled={item.toggle === true}
                  activeOpacity={0.7}
                >
                  <View style={styles.menuLeft}>
                    {!item.toggle && !item.value && (
                      <Feather name="chevron-left" size={16} color={colors.mutedForeground} />
                    )}
                    {item.badge != null && (
                      <View style={[styles.menuBadge, { backgroundColor: colors.primary }]}>
                        <Text style={styles.menuBadgeText}>{item.badge}</Text>
                      </View>
                    )}
                    {item.toggle === true && (
                      <Switch
                        value={item.value === true}
                        trackColor={{ true: colors.primary }}
                        thumbColor="#fff"
                      />
                    )}
                    {item.value != null && item.toggle !== true && (
                      <Text style={[styles.menuValue, { color: colors.mutedForeground }]}>
                        {String(item.value)}
                      </Text>
                    )}
                  </View>
                  <View style={styles.menuRight}>
                    <Text style={[styles.menuLabel, { color: colors.foreground }]}>{item.label}</Text>
                    <View style={[styles.menuIcon, { backgroundColor: colors.secondary }]}>
                      <Feather name={item.icon as any} size={16} color={colors.primary} />
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity
          style={[
            styles.logoutBtn,
            { backgroundColor: colors.destructive + "18", borderColor: colors.destructive + "44" },
          ]}
          onPress={handleLogout}
        >
          <Feather name="log-out" size={16} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>تسجيل الخروج</Text>
        </TouchableOpacity>

        <Text style={[styles.version, { color: colors.mutedForeground }]}>{settings.storeName} v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  profileHeader: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    alignItems: "center",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatar: { width: 80, height: 80, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  avatarText: { color: "#fff", fontSize: 28, fontWeight: "800" },
  profileName: { color: "#fff", fontSize: 20, fontWeight: "800" },
  profileEmail: { color: "rgba(255,255,255,0.7)", fontSize: 13, marginTop: 3 },
  pointsCard: { flexDirection: "row-reverse", marginTop: 16, borderRadius: 14, padding: 14, width: "100%" },
  pointsItem: { flex: 1, alignItems: "center" },
  pointsNum: { color: "#fff", fontSize: 18, fontWeight: "800" },
  pointsLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, marginTop: 2 },
  pointsDivider: { width: 1, marginHorizontal: 4 },
  body: { padding: 20, gap: 4 },
  section: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "right",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sectionCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  menuItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  menuRight: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  menuIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  menuLabel: { fontSize: 15, fontWeight: "500" },
  menuLeft: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  menuBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  menuBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  menuValue: { fontSize: 13 },
  logoutBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    marginTop: 8,
  },
  logoutText: { fontSize: 15, fontWeight: "700" },
  version: { fontSize: 12, textAlign: "center", marginTop: 12 },
});
