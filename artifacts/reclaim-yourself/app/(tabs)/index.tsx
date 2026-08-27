import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { usePurchase } from "@/context/PurchaseContext";
import { CARDS } from "@/constants/cards";
import { ReclaimCard } from "@/components/ReclaimCard";

const STRIPE_URL = "https://buy.stripe.com/7sYdR97dpeBl8Nh4QO7AI00";
const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH * 0.84;
const CARD_HEIGHT = CARD_WIDTH * (1492 / 1054);

const FREE_CARDS = CARDS.slice(0, 3);
const DRAW_QUEUE_KEY = "reclaimCardDrawQueue";

function shuffleCardIds(cards: typeof CARDS): string[] {
  const ids = cards.map((card) => card.id);

  for (let index = ids.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [ids[index], ids[swapIndex]] = [ids[swapIndex], ids[index]];
  }

  return ids;
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { hasPurchased, isLoading, userEmail } = usePurchase();

  const pool = hasPurchased ? CARDS : FREE_CARDS;

  const [revealed, setRevealed] = useState(false);
  const [currentCard, setCurrentCard] = useState<(typeof CARDS)[0]>(pool[0]);
  const [cardIndex, setCardIndex] = useState(0);
  const drawQueueRef = useRef<string[]>([]);
  const drawStorageKeyRef = useRef("");
  const currentCardIdRef = useRef<string | null>(null);

  const flipAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const drawNewCard = useCallback(async () => {
    const storageKey = drawStorageKeyRef.current;
    let queue = drawQueueRef.current;

    if (queue.length === 0) {
      queue = shuffleCardIds(pool);

      if (queue.length > 1 && queue[0] === currentCardIdRef.current) {
        [queue[0], queue[1]] = [queue[1], queue[0]];
      }
    }

    const nextCardId = queue[0];
    const remainingQueue = queue.slice(1);
    const randomIdx = pool.findIndex((card) => card.id === nextCardId);
    const nextIndex = randomIdx >= 0 ? randomIdx : 0;

    drawQueueRef.current = remainingQueue;
    currentCardIdRef.current = pool[nextIndex].id;
    setCardIndex(nextIndex);
    setCurrentCard(pool[nextIndex]);

    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(remainingQueue));
    } catch {
      // The in-memory non-repeating queue still works if storage is unavailable.
    }
  }, [pool]);

  useEffect(() => {
    if (isLoading) return;

    const ownerKey = hasPurchased ? userEmail ?? "purchased" : "free";
    const storageKey = `${DRAW_QUEUE_KEY}:${ownerKey}`;
    drawStorageKeyRef.current = storageKey;

    (async () => {
      let storedQueue: string[] = [];

      try {
        const storedValue = await AsyncStorage.getItem(storageKey);
        const parsedValue: unknown = storedValue ? JSON.parse(storedValue) : [];
        if (Array.isArray(parsedValue)) {
          const validIds = new Set(pool.map((card) => card.id));
          storedQueue = parsedValue.filter(
            (cardId): cardId is string => typeof cardId === "string" && validIds.has(cardId)
          );
        }
      } catch {
        storedQueue = [];
      }

      drawQueueRef.current = storedQueue;
      await drawNewCard();
    })();
  }, [drawNewCard, hasPurchased, isLoading, pool, userEmail]);

  const resetCard = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.timing(flipAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      setRevealed(false);
      void drawNewCard();
    });
  };

  const flipCard = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.spring(scaleAnim, { toValue: 1.04, useNativeDriver: true, friction: 6 }).start();
    Animated.timing(flipAnim, {
      toValue: revealed ? 0 : 1,
      duration: 600,
      useNativeDriver: true,
    }).start(() => {
      setRevealed(!revealed);
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 6 }).start();
    });
  };

  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });
  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>Reclaim & Return</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          When you feel ready, tap the card
        </Text>
      </View>

      <View style={styles.cardContainer}>
        <Animated.View style={[styles.glowRing, { opacity: glowOpacity, borderColor: colors.gold }]} />

        <Pressable onPress={flipCard}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Animated.View
              style={[styles.card, { transform: [{ rotateY: frontInterpolate }] }, !revealed ? {} : styles.hidden]}
            >
              <View style={styles.cardFront}>
                <Image
                  source={require("@/assets/images/hero-card.png")}
                  style={styles.cardBackImage}
                  contentFit="cover"
                />
                <View style={styles.cardOverlay}>
                  <Text style={[styles.tapHint, { color: "#fff" }]}>Tap to draw</Text>
                </View>
              </View>
            </Animated.View>

            <Animated.View
              style={[styles.card, { transform: [{ rotateY: backInterpolate }] }, revealed ? {} : styles.hidden]}
            >
              <ReclaimCard
                index={cardIndex}
                total={CARDS.length}
                title={currentCard.title}
                message={currentCard.message}
                question={currentCard.prompt}
                variant="compact"
              />
            </Animated.View>
          </Animated.View>
        </Pressable>
      </View>

      {revealed && (
        <>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Reflection prompt</Text>
            <Text style={[styles.sectionText, { color: colors.foreground }]}>{currentCard.reflection}</Text>
          </View>

          {hasPurchased ? (
            <>
              <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Today's practice</Text>
                <Text style={[styles.sectionText, { color: colors.foreground }]}>{currentCard.practice}</Text>
              </View>

              <View style={[styles.affirmationBox, { borderLeftColor: colors.gold }]}>
                <Text style={[styles.affirmationText, { color: colors.foreground }]}>{currentCard.affirmation}</Text>
              </View>

              <Pressable
                style={({ pressed }) => [styles.drawAgain, { borderColor: colors.primary, opacity: pressed ? 0.7 : 1 }]}
                onPress={resetCard}
              >
                <Text style={[styles.drawAgainText, { color: colors.primary }]}>Draw another card</Text>
              </Pressable>
            </>
          ) : (
            <View style={[styles.upgradeCard, { backgroundColor: colors.card, borderColor: colors.gold }]}>
              <View style={[styles.upgradeBadge, { backgroundColor: colors.gold }]}>
                <Text style={styles.upgradeBadgeText}>Premium</Text>
              </View>
              <Text style={[styles.upgradeTitle, { color: colors.foreground }]}>
                Unlock the full experience
              </Text>
              <Text style={[styles.upgradeBody, { color: colors.mutedForeground }]}>
                Get today's practice, your affirmation, all 44 cards, journaling and unlimited draws.
              </Text>
              <Pressable
                style={({ pressed }) => [styles.upgradeBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); Linking.openURL(STRIPE_URL); }}
              >
                <Text style={styles.upgradeBtnText}>Unlock Premium Access — $22</Text>
              </Pressable>
              <Pressable onPress={() => router.push("/login")}>
                <Text style={[styles.upgradeLoginText, { color: colors.mutedForeground }]}>
                  Already purchased? <Text style={{ color: colors.primary }}>Log in</Text>
                </Text>
              </Pressable>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { alignItems: "center", paddingHorizontal: 20 },
  header: { alignItems: "center", marginBottom: 32 },
  title: { fontSize: 28, fontFamily: "PlayfairDisplay_700Bold", letterSpacing: 0.5, marginBottom: 6, textAlign: "center" },
  subtitle: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  cardContainer: { alignItems: "center", marginBottom: 28 },
  glowRing: {
    position: "absolute",
    width: CARD_WIDTH + 24,
    height: CARD_HEIGHT + 24,
    borderRadius: 24,
    borderWidth: 1.5,
    zIndex: 0,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backfaceVisibility: "hidden",
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  hidden: { position: "absolute", top: 0, left: 0 },
  cardFront: { flex: 1, justifyContent: "flex-end" },
  cardBackImage: { ...StyleSheet.absoluteFillObject },
  cardOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    backgroundColor: "rgba(0,0,0,0.28)",
  },
  tapHint: { fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase" },
  section: {
    width: "100%",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    marginBottom: 16,
    gap: 8,
  },
  sectionLabel: { fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase" },
  sectionText: { fontSize: 15, lineHeight: 24, fontStyle: "italic" },
  affirmationBox: {
    width: "100%",
    paddingLeft: 16,
    borderLeftWidth: 3,
    marginBottom: 24,
  },
  affirmationText: { fontSize: 16, lineHeight: 26, fontStyle: "italic" },
  drawAgain: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 32,
    marginBottom: 8,
  },
  drawAgainText: { fontSize: 15, fontFamily: "PlayfairDisplay_700Bold", letterSpacing: 0.3 },
  upgradeCard: {
    width: "100%",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1.5,
    marginBottom: 16,
    gap: 10,
    alignItems: "flex-start",
  },
  upgradeBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 4,
  },
  upgradeBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase" },
  upgradeTitle: { fontSize: 18, fontFamily: "PlayfairDisplay_700Bold" },
  upgradeBody: { fontSize: 14, lineHeight: 22 },
  upgradeLink: { fontSize: 15, fontFamily: "PlayfairDisplay_700Bold", marginTop: 4 },
  upgradeBtn: {
    alignSelf: "stretch",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  upgradeBtnText: { color: "#fff", fontSize: 16, fontFamily: "PlayfairDisplay_700Bold" },
  upgradeLoginText: { fontSize: 13, textAlign: "center", alignSelf: "center" },
});
