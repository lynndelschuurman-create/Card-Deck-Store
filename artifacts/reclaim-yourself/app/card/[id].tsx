import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { CARDS } from "@/constants/cards";
import { ReclaimCard } from "@/components/ReclaimCard";

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const card = CARDS.find((c) => c.id === id);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!card) return null;

  return (
    <LinearGradient
      colors={[colors.background, colors.secondary]}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: topPad + 16, paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={[styles.backText, { color: colors.mutedForeground }]}>← Back</Text>
        </Pressable>

        <ReclaimCard
          index={CARDS.indexOf(card)}
          total={CARDS.length}
          title={card.title}
          message={card.message}
          question={card.reflection}
        />

        <View style={styles.extra}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>Today's Practice</Text>
          <Text style={[styles.body, { color: colors.foreground }]}>{card.practice}</Text>
        </View>

        <Text style={[styles.affirmation, { color: colors.foreground, borderLeftColor: colors.gold }]}>
          {card.affirmation}
        </Text>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, alignItems: "stretch" },
  backBtn: { marginBottom: 16, alignSelf: "flex-start" },
  backText: { fontSize: 15 },
  extra: {
    marginTop: 28,
    gap: 8,
  },
  label: { fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase" },
  body: { fontSize: 15, lineHeight: 24 },
  affirmation: {
    fontSize: 16,
    fontStyle: "italic",
    lineHeight: 26,
    paddingLeft: 16,
    borderLeftWidth: 3,
    marginTop: 24,
  },
});
