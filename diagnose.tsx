import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { DIAGNOSIS_RESPONSES, PRODUCTS } from "@/constants/mockData";
import ProductCard from "@/components/ProductCard";

type Stage = "idle" | "loading" | "result";

export default function DiagnoseScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState<Stage>("idle");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [result, setResult] = useState<(typeof DIAGNOSIS_RESPONSES)[0] | null>(null);
  const [progress] = useState(new Animated.Value(0));

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const pickImage = async (fromCamera: boolean) => {
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!perm.granted) return;

    const res = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8, base64: false })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8, base64: false });

    if (!res.canceled && res.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setImageUri(res.assets[0].uri);
      runDiagnosis();
    }
  };

  const runDiagnosis = () => {
    setStage("loading");
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: 3000, useNativeDriver: false }).start();
    setTimeout(() => {
      const pick = DIAGNOSIS_RESPONSES[Math.floor(Math.random() * DIAGNOSIS_RESPONSES.length)];
      setResult(pick);
      setStage("result");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 3200);
  };

  const reset = () => { setStage("idle"); setImageUri(null); setResult(null); };

  const recommendedProducts = result
    ? PRODUCTS.filter((p) => result.productIds.includes(p.id))
    : [];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 100 + (Platform.OS === "web" ? 34 : insets.bottom) }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>تشخيص النباتات 🔬</Text>
        <Text style={styles.headerSubtitle}>التقط صورة لنبتتك وسنشخص حالتها بالذكاء الاصطناعي</Text>
      </View>

      <View style={styles.body}>
        {stage === "idle" && (
          <>
            {/* Camera / Gallery buttons */}
            <View style={[styles.uploadBox, { borderColor: colors.primary, backgroundColor: colors.primary + "08" }]}>
              <View style={[styles.uploadIcon, { backgroundColor: colors.primary + "20" }]}>
                <Feather name="camera" size={40} color={colors.primary} />
              </View>
              <Text style={[styles.uploadTitle, { color: colors.foreground }]}>التقط صورة للنبتة</Text>
              <Text style={[styles.uploadSubtitle, { color: colors.mutedForeground }]}>
                التقط صورة واضحة للأوراق أو الساق لتشخيص دقيق
              </Text>
              <View style={styles.uploadBtns}>
                <TouchableOpacity
                  style={[styles.uploadBtn, { backgroundColor: colors.primary }]}
                  onPress={() => pickImage(true)}
                >
                  <Feather name="camera" size={18} color="#fff" />
                  <Text style={styles.uploadBtnText}>الكاميرا</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.uploadBtn, { backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.border }]}
                  onPress={() => pickImage(false)}
                >
                  <Feather name="image" size={18} color={colors.primary} />
                  <Text style={[styles.uploadBtnText, { color: colors.primary }]}>المعرض</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Tips */}
            <Text style={[styles.tipsTitle, { color: colors.foreground }]}>نصائح للحصول على تشخيص دقيق</Text>
            {[
              "التقط صورة في ضوء طبيعي جيد",
              "قرّب من المنطقة المتضررة",
              "تأكد من وضوح الصورة وعدم ضبابيتها",
              "التقط عدة زوايا إذا أمكن",
            ].map((t, i) => (
              <View key={i} style={[styles.tipRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.tipNum, { backgroundColor: colors.primary }]}>
                  <Text style={styles.tipNumText}>{i + 1}</Text>
                </View>
                <Text style={[styles.tipText, { color: colors.foreground }]}>{t}</Text>
              </View>
            ))}
          </>
        )}

        {stage === "loading" && (
          <View style={[styles.loadingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {imageUri && (
              <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
            )}
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
            <Text style={[styles.loadingTitle, { color: colors.foreground }]}>جارٍ تحليل النبتة...</Text>
            <Text style={[styles.loadingSubtitle, { color: colors.mutedForeground }]}>
              يقوم الذكاء الاصطناعي بفحص الصورة وتشخيص الحالة
            </Text>
            <Animated.View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <Animated.View
                style={[styles.progressFill, {
                  backgroundColor: colors.primary,
                  width: progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
                }]}
              />
            </Animated.View>
          </View>
        )}

        {stage === "result" && result && (
          <>
            {imageUri && (
              <Image source={{ uri: imageUri }} style={styles.resultImage} resizeMode="cover" />
            )}

            {/* Diagnosis Card */}
            <View style={[styles.diagnosisCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.diagnosisHeader}>
                <View style={[styles.confidenceBadge, { backgroundColor: colors.success + "22" }]}>
                  <Text style={[styles.confidenceText, { color: colors.success }]}>{result.confidence}% دقة</Text>
                </View>
                <View style={styles.diagnosisTitle}>
                  <Text style={[styles.diseaseName, { color: colors.foreground }]}>{result.disease}</Text>
                  <Text style={[styles.diagnosisLabel, { color: colors.mutedForeground }]}>التشخيص</Text>
                </View>
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <Text style={[styles.description, { color: colors.foreground }]}>{result.description}</Text>

              <Text style={[styles.treatmentTitle, { color: colors.foreground }]}>خطة العلاج</Text>
              {result.treatment.map((t, i) => (
                <View key={i} style={styles.treatmentRow}>
                  <View style={[styles.treatmentDot, { backgroundColor: colors.success }]} />
                  <Text style={[styles.treatmentText, { color: colors.foreground }]}>{t}</Text>
                </View>
              ))}
            </View>

            {/* Recommended Products */}
            {recommendedProducts.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>منتجات مقترحة للعلاج</Text>
                {recommendedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} horizontal />
                ))}
              </>
            )}

            {/* Action Buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity style={[styles.retryBtn, { backgroundColor: colors.primary }]} onPress={reset}>
                <Feather name="refresh-ccw" size={16} color="#fff" />
                <Text style={styles.retryBtnText}>تشخيص جديد</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chatBtn, { backgroundColor: colors.secondary, borderColor: colors.border, borderWidth: 1 }]}
                onPress={() => router.push("/chat")}
              >
                <Feather name="message-circle" size={16} color={colors.primary} />
                <Text style={[styles.chatBtnText, { color: colors.primary }]}>اسأل المساعد</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 24, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerTitle: { fontSize: 22, fontWeight: "800", color: "#fff", textAlign: "right" },
  headerSubtitle: { fontSize: 13, color: "rgba(255,255,255,0.75)", textAlign: "right", marginTop: 6, lineHeight: 20 },
  body: { padding: 20 },
  uploadBox: { borderWidth: 2, borderStyle: "dashed", borderRadius: 20, padding: 28, alignItems: "center", gap: 12, marginBottom: 24 },
  uploadIcon: { width: 80, height: 80, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  uploadTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  uploadSubtitle: { fontSize: 13, textAlign: "center", lineHeight: 20 },
  uploadBtns: { flexDirection: "row-reverse", gap: 12, marginTop: 8, width: "100%" },
  uploadBtn: { flex: 1, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12, borderRadius: 12 },
  uploadBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  tipsTitle: { fontSize: 16, fontWeight: "700", textAlign: "right", marginBottom: 12 },
  tipRow: { flexDirection: "row-reverse", alignItems: "center", gap: 12, borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 8 },
  tipNum: { width: 26, height: 26, borderRadius: 8, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  tipNumText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  tipText: { fontSize: 13, flex: 1, textAlign: "right" },
  loadingCard: { borderRadius: 20, borderWidth: 1, padding: 28, alignItems: "center", gap: 12 },
  previewImage: { width: "100%", height: 180, borderRadius: 14 },
  loadingTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  loadingSubtitle: { fontSize: 13, textAlign: "center", lineHeight: 20 },
  progressBar: { width: "100%", height: 6, borderRadius: 3, overflow: "hidden", marginTop: 8 },
  progressFill: { height: "100%", borderRadius: 3 },
  resultImage: { width: "100%", height: 200, borderRadius: 16, marginBottom: 16 },
  diagnosisCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 20 },
  diagnosisHeader: { flexDirection: "row-reverse", alignItems: "flex-start", justifyContent: "space-between" },
  diagnosisTitle: { alignItems: "flex-end", flex: 1, marginRight: 12 },
  diseaseName: { fontSize: 18, fontWeight: "800", textAlign: "right" },
  diagnosisLabel: { fontSize: 11, marginTop: 2 },
  confidenceBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  confidenceText: { fontSize: 12, fontWeight: "700" },
  divider: { height: 1, marginVertical: 12 },
  description: { fontSize: 14, lineHeight: 22, textAlign: "right", marginBottom: 14 },
  treatmentTitle: { fontSize: 15, fontWeight: "700", textAlign: "right", marginBottom: 10 },
  treatmentRow: { flexDirection: "row-reverse", alignItems: "flex-start", gap: 10, marginBottom: 8 },
  treatmentDot: { width: 7, height: 7, borderRadius: 4, marginTop: 6, flexShrink: 0 },
  treatmentText: { fontSize: 13, flex: 1, textAlign: "right", lineHeight: 20 },
  sectionTitle: { fontSize: 17, fontWeight: "700", textAlign: "right", marginBottom: 12 },
  actionRow: { flexDirection: "row-reverse", gap: 12, marginTop: 8 },
  retryBtn: { flex: 1, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 13, borderRadius: 14 },
  retryBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  chatBtn: { flex: 1, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 13, borderRadius: 14 },
  chatBtnText: { fontWeight: "700", fontSize: 14 },
});
