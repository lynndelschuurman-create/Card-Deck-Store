import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Line } from "react-native-svg";

/* Fixed "physical card" palette — the card always reads as warm cream/blush,
   independent of app light/dark theme, to match the printed deck design. */
const GOLD = "#b88b3e";
const PLUM = "#2f2034";
const MAUVE = "#a77b8b";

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

function GoldDivider({ compact }: { compact?: boolean }) {
  const w = compact ? 40 : 54;
  return (
    <View style={[styles.divider, compact && styles.dividerCompact]}>
      <View style={[styles.dividerLine, { width: w }]} />
      <Text style={[styles.dividerGlyph, compact && styles.dividerGlyphCompact]}>◆</Text>
      <View style={[styles.dividerLine, { width: w }]} />
    </View>
  );
}

/* Gold sunburst beneath the title — an 8-ray radiating star. */
function Sunburst({ size = 46 }: { size?: number }) {
  const c = size / 2;
  const d = size * 0.3; // diagonal ray half-length
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Line x1={c} y1={0} x2={c} y2={size} stroke={GOLD} strokeWidth={1.2} strokeLinecap="round" />
      <Line x1={0} y1={c} x2={size} y2={c} stroke={GOLD} strokeWidth={1.2} strokeLinecap="round" />
      <Line x1={c - d} y1={c - d} x2={c + d} y2={c + d} stroke={GOLD} strokeWidth={1} strokeLinecap="round" />
      <Line x1={c + d} y1={c - d} x2={c - d} y2={c + d} stroke={GOLD} strokeWidth={1} strokeLinecap="round" />
    </Svg>
  );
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

  return (
    <View style={[styles.card, compact ? styles.cardCompact : styles.cardFull, style]}>
      {/* blush watercolor rising softly from the bottom corners (z-index 1) */}
      <Image
        source={require("@/assets/images/watercolor-bottom.png")}
        style={[styles.watercolor, compact && styles.watercolorCompact]}
        contentFit="cover"
        contentPosition="bottom"
        pointerEvents="none"
      />

      {/* single thin gold inner border (z-index 2) */}
      <View style={styles.innerFrame} pointerEvents="none" />

      {/* .card-content (z-index 3) */}
      <View style={[styles.content, compact ? styles.contentCompact : styles.contentFull]}>
        <GoldDivider compact={compact} />

        <Text style={[styles.number, compact && styles.numberCompact]}>
          {String(index + 1).padStart(2, "0")} / {total}
        </Text>

        <Text style={[styles.title, compact && styles.titleCompact]}>{title}</Text>

        <View style={[styles.starWrap, compact && styles.starWrapCompact]}>
          <Sunburst size={compact ? 30 : 46} />
        </View>

        <Text
          style={[styles.message, compact && styles.messageCompact]}
          numberOfLines={compact ? 8 : undefined}
          adjustsFontSizeToFit={compact}
          minimumFontScale={0.85}
        >
          {message}
        </Text>

        <GoldDivider compact={compact} />

        <Text
          style={[styles.question, compact && styles.questionCompact]}
          numberOfLines={compact ? 5 : undefined}
        >
          {question}
        </Text>

        <GoldDivider compact={compact} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /* .card-display — single card, no outer stacked border */
  card: {
    position: "relative",
    backgroundColor: "#fffaf4",
    borderRadius: 34,
    overflow: "hidden",
    shadowColor: "#362730",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.18,
    shadowRadius: 35,
    elevation: 8,
  },
  cardFull: { width: "100%", maxWidth: 400, minHeight: 500, alignSelf: "center" },
  cardCompact: { flex: 1 },

  /* blush watercolor artwork — very bottom layer, subtle, bottom band only */
  watercolor: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 115,
    opacity: 0.2,
    zIndex: 0,
  },
  watercolorCompact: { height: 90 },

  /* single thin gold inner border */
  innerFrame: {
    position: "absolute",
    top: 14,
    left: 14,
    right: 14,
    bottom: 14,
    borderWidth: 1,
    borderColor: "rgba(184,139,62,0.75)",
    borderRadius: 26,
    zIndex: 2,
  },

  /* .card-content */
  content: {
    zIndex: 3,
    alignItems: "center",
  },
  contentFull: { paddingTop: 30, paddingBottom: 72, paddingHorizontal: 22 },
  contentCompact: { flex: 1, paddingTop: 18, paddingBottom: 84, paddingHorizontal: 20 },

  /* .gold-divider */
  divider: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 18,
  },
  dividerCompact: { marginVertical: 10 },
  dividerLine: { height: 1.5, backgroundColor: GOLD, marginHorizontal: 12 },
  dividerGlyph: { color: GOLD, fontSize: 20, lineHeight: 22 },
  dividerGlyphCompact: { fontSize: 15, lineHeight: 17 },

  /* .card-number */
  number: {
    color: MAUVE,
    letterSpacing: 8,
    fontSize: 18,
    marginBottom: 18,
    textAlign: "center",
  },
  numberCompact: { fontSize: 12, letterSpacing: 5, marginBottom: 10 },

  /* .card-title */
  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    color: PLUM,
    fontSize: 48,
    lineHeight: 50,
    marginBottom: 16,
    textAlign: "center",
  },
  titleCompact: { fontSize: 30, lineHeight: 32, marginBottom: 8 },

  /* .card-star (gold sunburst) */
  starWrap: { marginTop: 10, marginBottom: 34, alignItems: "center" },
  starWrapCompact: { marginTop: 6, marginBottom: 18 },

  /* .card-message */
  message: {
    color: PLUM,
    fontSize: 22,
    lineHeight: 36,
    fontStyle: "italic",
    marginBottom: 14,
    maxWidth: 300,
    textAlign: "center",
  },
  messageCompact: { fontSize: 14, lineHeight: 22, marginBottom: 14, maxWidth: 260, flex: 1, textAlignVertical: "center" },

  /* .card-question */
  question: {
    color: MAUVE,
    fontSize: 19,
    lineHeight: 29,
    maxWidth: 300,
    marginBottom: 22,
    textAlign: "center",
  },
  questionCompact: { fontSize: 13, lineHeight: 20, maxWidth: 260, marginBottom: 0 },
});

export default ReclaimCard;
