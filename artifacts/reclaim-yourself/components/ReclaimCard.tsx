import { Image } from "expo-image";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";

/* Fixed "physical card" palette — text colours matched to the printed
   template artwork so overlays read as part of the card. */
const GOLD = "#b88b3e";
const PLUM = "#2f2034";
const MAUVE = "#a77b8b";

/* Intrinsic size of the template artwork (assets/images/card-template.png). */
const TEMPLATE_W = 1054;
const TEMPLATE_H = 1492;
const ASPECT = TEMPLATE_W / TEMPLATE_H;

type Variant = "full" | "compact";

interface ReclaimCardProps {
  index: number; // zero-based position in deck
  total: number;
  title: string;
  message: string;
  question: string;
  variant?: Variant;
  style?: StyleProp<ViewStyle>;
}

export function ReclaimCard({
  index,
  total,
  title,
  message,
  question,
  variant = "full",
  style,
}: ReclaimCardProps) {
  const compact = variant === "compact";
  const [w, setW] = useState(compact ? 320 : 360);

  const onLayout = (e: LayoutChangeEvent) => {
    const next = e.nativeEvent.layout.width;
    if (next && Math.abs(next - w) > 0.5) setW(next);
  };

  // Font metrics scale with the rendered card width so the overlaid text
  // always tracks the template artwork at any size.
  const numberSize = w * 0.04;
  const titleSize = w * 0.108;
  const messageSize = w * 0.046;
  const questionSize = w * 0.044;

  return (
    <View
      style={[styles.card, compact ? styles.cardCompact : styles.cardFull, style]}
      onLayout={onLayout}
    >
      {/* fixed printed-card template artwork — the entire card background */}
      <Image
        source={require("@/assets/images/card-template.png")}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        pointerEvents="none"
      />

      {/* dynamic card number over the "XX / 44" area */}
      <View style={[styles.zone, styles.numberZone]} pointerEvents="none">
        <Text
          style={[
            styles.number,
            { fontSize: numberSize, letterSpacing: w * 0.02 },
          ]}
          numberOfLines={1}
        >
          {String(index + 1).padStart(2, "0")} / {total}
        </Text>
      </View>

      {/* dynamic title over the "Card Title" area */}
      <View style={[styles.zone, styles.titleZone]} pointerEvents="none">
        <Text
          style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.06 }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
        >
          {title}
        </Text>
      </View>

      {/* main message centered in the large blank middle area */}
      <View style={[styles.zone, styles.messageZone]} pointerEvents="none">
        <Text
          style={[
            styles.message,
            { fontSize: messageSize, lineHeight: messageSize * 1.5, maxWidth: w * 0.76 },
          ]}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          numberOfLines={compact ? 8 : 9}
        >
          {message}
        </Text>
      </View>

      {/* reflection question over the bottom reflection area */}
      <View style={[styles.zone, styles.questionZone]} pointerEvents="none">
        <Text
          style={[
            styles.question,
            { fontSize: questionSize, lineHeight: questionSize * 1.42, maxWidth: w * 0.6 },
          ]}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          numberOfLines={compact ? 3 : 4}
        >
          {question}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 24,
    backgroundColor: "#fdf7ef",
  },
  cardFull: { width: "100%", maxWidth: 400, aspectRatio: ASPECT, alignSelf: "center" },
  cardCompact: { width: "100%", height: "100%" },

  /* absolutely-positioned overlay zones (percent of card height) that center
     their text over the corresponding region of the template artwork. */
  zone: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  numberZone: { top: "13%", height: "8%" },
  titleZone: { top: "19%", height: "12%" },
  messageZone: { top: "36%", height: "32%" },
  questionZone: { top: "70%", height: "15%" },

  number: {
    color: MAUVE,
    textAlign: "center",
    textTransform: "uppercase",
  },
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    color: PLUM,
    textAlign: "center",
  },
  message: {
    color: PLUM,
    fontStyle: "italic",
    textAlign: "center",
  },
  question: {
    color: MAUVE,
    textAlign: "center",
  },
});

export default ReclaimCard;
