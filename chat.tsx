import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const QUICK_QUESTIONS = [
  "كيف أسقي المونستيرا؟",
  "لماذا تصفر أوراق نبتتي؟",
  "ما أفضل سماد للنباتات الداخلية؟",
  "كيف أتعامل مع الحشرات؟",
];

const BOT_RESPONSES: Record<string, string> = {
  سق: "أنصحك بري النبتة عندما تجف التربة من الأعلى 2-3 سم. معظم النباتات الداخلية تحتاج ري كل 7-10 أيام في الصيف وكل 14-21 يوم في الشتاء. تجنب الإفراط في الري لأنه السبب الأول لموت النباتات! 💧",
  مونستيرا: "المونستيرا نبتة رائعة! تحتاج ضوءاً غير مباشر ساطعاً، ري كل أسبوع في الصيف وكل أسبوعين في الشتاء. تحب الرطوبة، فرشها بالماء أسبوعياً. السماد كل شهر في موسم النمو. 🌿",
  اصفر: "اصفرار الأوراق له أسباب عديدة:\n• الإفراط في الري (الأكثر شيوعاً)\n• نقص النيتروجين\n• قلة الضوء\n• جذور مكتظة\n\nابدأ بفحص رطوبة التربة أولاً. إذا كانت رطبة جداً، قلل الري وتأكد من صرف جيد. 🍂",
  سماد: "أنصح بالسماد العضوي المتوازن NPK 10-10-10 للنباتات الداخلية. سمّد كل 4 أسابيع في الربيع والصيف فقط. تجنب التسميد في الشتاء. السماد السائل أسرع تأثيراً والحبيبات أطول مفعولاً. 🌱",
  حشرات: "لمكافحة حشرات النبات:\n1. اغسل الأوراق بماء وصابون سائل\n2. استخدم رذاذ زيت النيم الطبيعي\n3. عزل النبتة المصابة فوراً\n4. كرر العلاج أسبوعياً لمدة شهر\n\nالوقاية خير من العلاج - فحص نباتاتك أسبوعياً! 🛡️",
  اضوء: "النباتات الداخلية تنقسم إلى:\n• محبة للضوء الكامل: العصاريات، الصبار\n• محبة للضوء الجزئي: المونستيرا، الفيكس\n• متحملة للظل: السانسيفيريا، البوثوس\n\nضع نباتاتك على بعد 1-3 متر من النافذة. ☀️",
};

function getBotResponse(text: string): string {
  const lower = text.toLowerCase();
  for (const [key, response] of Object.entries(BOT_RESPONSES)) {
    if (text.includes(key) || lower.includes(key)) return response;
  }
  return "شكراً لسؤالك! أنا هنا لمساعدتك في رعاية نباتاتك الداخلية. يمكنني مساعدتك في:\n• تشخيص مشاكل النباتات\n• جداول الري والتسميد\n• التعامل مع الآفات\n• اختيار النباتات المناسبة\n\nما الذي تريد معرفته تحديداً؟ 🌿";
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      text: "مرحباً! أنا مساعدك الذكي لرعاية النباتات 🌿\n\nيمكنني مساعدتك في كل ما يتعلق بنباتاتك الداخلية. اسألني عن الري، التسميد، الأمراض، أو أي شيء آخر!",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef<FlatList>(null);

  const sendMessage = (text?: string) => {
    const msg = text ?? input.trim();
    if (!msg) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setInput("");

    const userMsg: Message = {
      id: Date.now().toString(),
      text: msg,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages((prev) => [userMsg, ...prev]);
    setIsTyping(true);

    setTimeout(() => {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(msg),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [botMsg, ...prev]);
      setIsTyping(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 1200 + Math.random() * 800);
  };

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-right" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={[styles.botAvatar, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Text style={{ fontSize: 18 }}>🌿</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>المساعد الذكي</Text>
            <View style={styles.onlineDot}>
              <View style={[styles.dot, { backgroundColor: colors.success }]} />
              <Text style={styles.onlineText}>متاح الآن</Text>
            </View>
          </View>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        {/* Messages */}
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          inverted
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            isTyping ? (
              <View style={[styles.botBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.typingText, { color: colors.mutedForeground }]}>يكتب...</Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <View style={[styles.msgRow, item.isUser && styles.msgRowUser]}>
              {!item.isUser && (
                <View style={[styles.msgAvatar, { backgroundColor: colors.primary }]}>
                  <Text style={{ fontSize: 12 }}>🌿</Text>
                </View>
              )}
              <View
                style={[
                  styles.bubble,
                  item.isUser
                    ? [styles.userBubble, { backgroundColor: colors.primary }]
                    : [styles.botBubble, { backgroundColor: colors.card, borderColor: colors.border }],
                ]}
              >
                <Text style={[styles.bubbleText, { color: item.isUser ? "#fff" : colors.foreground }]}>
                  {item.text}
                </Text>
                <Text style={[styles.timeText, { color: item.isUser ? "rgba(255,255,255,0.6)" : colors.mutedForeground }]}>
                  {item.timestamp.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}
                </Text>
              </View>
            </View>
          )}
        />

        {/* Quick Questions */}
        {messages.length < 3 && (
          <View style={[styles.quickContainer, { borderTopColor: colors.border }]}>
            <FlatList
              horizontal
              data={QUICK_QUESTIONS}
              keyExtractor={(q) => q}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 10 }}
              inverted
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.quickQ, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => sendMessage(item)}
                >
                  <Text style={[styles.quickQText, { color: colors.foreground }]}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* Input */}
        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: bottomPad + 8 }]}>
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: input.trim() ? colors.primary : colors.muted }]}
            onPress={() => sendMessage()}
            disabled={!input.trim()}
          >
            <Feather name="send" size={18} color={input.trim() ? "#fff" : colors.mutedForeground} />
          </TouchableOpacity>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
            placeholder="اكتب سؤالك..."
            placeholderTextColor={colors.mutedForeground}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            textAlign="right"
            onSubmitEditing={() => sendMessage()}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerCenter: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  botAvatar: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: "#fff", fontSize: 16, fontWeight: "700", textAlign: "right" },
  onlineDot: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  onlineText: { color: "rgba(255,255,255,0.8)", fontSize: 11 },
  msgRow: { flexDirection: "row-reverse", gap: 8, alignItems: "flex-end" },
  msgRowUser: { flexDirection: "row" },
  msgAvatar: { width: 28, height: 28, borderRadius: 9, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  bubble: { maxWidth: "80%", borderRadius: 16, padding: 12 },
  userBubble: { borderBottomRightRadius: 4 },
  botBubble: { borderWidth: 1, borderBottomLeftRadius: 4, flexDirection: "row", alignItems: "center", gap: 8 },
  bubbleText: { fontSize: 14, lineHeight: 22, textAlign: "right" },
  timeText: { fontSize: 10, marginTop: 4, textAlign: "right" },
  typingText: { fontSize: 13 },
  quickContainer: { borderTopWidth: 1 },
  quickQ: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1 },
  quickQText: { fontSize: 13, fontWeight: "500" },
  inputContainer: { flexDirection: "row-reverse", alignItems: "flex-end", gap: 10, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
  input: { flex: 1, borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, maxHeight: 100 },
  sendBtn: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", flexShrink: 0 },
});
