import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { usePlants } from "@/context/PlantContext";
import { Plant } from "@/constants/mockData";

interface PlantCardProps {
  plant: Plant;
  compact?: boolean;
}

function getDaysUntilWatering(nextWatering: string): number {
  const diff = new Date(nextWatering).getTime() - Date.now();
  return Math.ceil(diff / 86400000);
}

function getHealthColor(health: Plant["health"], colors: ReturnType<typeof useColors>) {
  switch (health) {
    case "excellent": return colors.success;
    case "good": return colors.accent;
    case "fair": return colors.warning;
    case "poor": return colors.destructive;
  }
}

function getHealthLabel(health: Plant["health"]): string {
  switch (health) {
    case "excellent": return "ممتاز";
    case "good": return "جيد";
    case "fair": return "مقبول";
    case "poor": return "ضعيف";
  }
}

function getPlantEmoji(name: string): string {
  if (name.includes("مونستيرا")) return "🌿";
  if (name.includes("بوثوس")) return "🪴";
  if (name.includes("سانسيفيريا")) return "🌵";
  if (name.includes("زنبق")) return "🌸";
  if (name.includes("فيكس")) return "🌳";
  return "🌱";
}

export default function PlantCard({ plant, compact = false }: PlantCardProps) {
  const colors = useColors();
  const { waterPlant } = usePlants();
  const daysUntil = getDaysUntilWatering(plant.nextWatering);
  const needsWater = daysUntil <= 0;

  const handlePress = () => {
    router.push(`/plant/${plant.id}`);
  };

  const handleWater = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    waterPlant(plant.id);
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactCard, { backgroundColor: colors.card, borderColor: needsWater ? colors.warning : colors.border, shadowColor: colors.shadow }]}
        onPress={handlePress}
        activeOpacity={0.85}
      >
        <View style={styles.compactEmoji}>
          <Text style={styles.emoji}>{getPlantEmoji(plant.name)}</Text>
        </View>
        <Text style={[styles.compactName, { color: colors.foreground }]} numberOfLines={1}>{plant.name}</Text>
        <View style={[styles.compactBadge, { backgroundColor: needsWater ? colors.warning + "22" : colors.secondary }]}>
          <Feather name="droplet" size={10} color={needsWater ? colors.warning : colors.mutedForeground} />
          <Text style={[styles.compactDays, { color: needsWater ? colors.warning : colors.mutedForeground }]}>
            {needsWater ? "الآن" : `${daysUntil}ي`}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow, borderColor: needsWater ? colors.warning + "44" : colors.border }]}
      onPress={handlePress}
      activeOpacity={0.88}
    >
      <View style={styles.cardTop}>
        <View style={[styles.emojiContainer, { backgroundColor: colors.secondary }]}>
          <Text style={styles.bigEmoji}>{getPlantEmoji(plant.name)}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={[styles.plantName, { color: colors.foreground }]}>{plant.name}</Text>
          <Text style={[styles.species, { color: colors.mutedForeground }]}>{plant.species}</Text>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={11} color={colors.mutedForeground} />
            <Text style={[styles.location, { color: colors.mutedForeground }]}>{plant.location}</Text>
          </View>
        </View>
        <View style={[styles.healthBadge, { backgroundColor: getHealthColor(plant.health, colors) + "22" }]}>
          <View style={[styles.healthDot, { backgroundColor: getHealthColor(plant.health, colors) }]} />
          <Text style={[styles.healthText, { color: getHealthColor(plant.health, colors) }]}>{getHealthLabel(plant.health)}</Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.cardBottom}>
        <View style={styles.waterInfo}>
          <Feather name="droplet" size={14} color={needsWater ? colors.warning : colors.accent} />
          <Text style={[styles.waterText, { color: needsWater ? colors.warning : colors.mutedForeground }]}>
            {needsWater ? "يحتاج ري الآن!" : `الري بعد ${daysUntil} أيام`}
          </Text>
        </View>
        {needsWater && (
          <TouchableOpacity
            style={[styles.waterBtn, { backgroundColor: colors.accent }]}
            onPress={handleWater}
          >
            <Feather name="droplet" size={13} color="#fff" />
            <Text style={styles.waterBtnText}>سقيت</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTop: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 12,
  },
  emojiContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  bigEmoji: { fontSize: 30 },
  cardInfo: { flex: 1, alignItems: "flex-end" },
  plantName: { fontSize: 16, fontWeight: "700", textAlign: "right" },
  species: { fontSize: 12, marginTop: 2, textAlign: "right", fontStyle: "italic" },
  locationRow: { flexDirection: "row-reverse", alignItems: "center", gap: 4, marginTop: 4 },
  location: { fontSize: 12, textAlign: "right" },
  healthBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  healthDot: { width: 6, height: 6, borderRadius: 3 },
  healthText: { fontSize: 11, fontWeight: "600" },
  divider: { height: 1, marginVertical: 10 },
  cardBottom: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  waterInfo: { flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  waterText: { fontSize: 13, fontWeight: "500" },
  waterBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  waterBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  compactCard: {
    width: 100,
    borderRadius: 14,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    marginLeft: 10,
  },
  compactEmoji: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 26 },
  compactName: { fontSize: 12, fontWeight: "600", marginTop: 6, textAlign: "center" },
  compactBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 5,
  },
  compactDays: { fontSize: 10, fontWeight: "600" },
});
