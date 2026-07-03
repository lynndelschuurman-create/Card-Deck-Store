import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from "react-native-svg";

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

/* ::after equivalent — soft blush hugging the two bottom corners plus a faint
   vertical wash, drawn with SVG radial + linear gradients. */
function BlushCorners() {
  return (
    <View style={styles.blush} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="blushLin" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#f4cdc4" stopOpacity={0} />
            <Stop offset="100%" stopColor="#f4cdc4" stopOpacity={0.55} />
          </LinearGradient>
          <RadialGradient id="blushL" cx="10%" cy="100%" r="45%">
            <Stop offset="0%" stopColor="#e8a69e" stopOpacity={0.45} />
            <Stop offset="100%" stopColor="#e8a69e" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="blushR" cx="90%" cy="100%" r="45%">
            <Stop offset="0%" stopColor="#e8a69e" stopOpacity={0.45} />
            <Stop offset="100%" stopColor="#e8a69e" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#blushLin)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#blushL)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#blushR)" />
      </Svg>
    </View>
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
      {/* ::after — blush corners (z-index 1) */}
      <BlushCorners />

      {/* ::before — inner gold frame (z-index 2) */}
      <View style={styles.innerFrame} pointerEvents="none" />

      {/* .card-content (z-index 3) */}
      <View style={[styles.content, compact ? styles.contentCompact : styles.contentFull]}>
        <GoldDivider compact={compact} />

        <Text style={[styles.number, compact && styles.numberCompact]}>
          {String(index + 1).padStart(2, "0")} / {total}
        </Text>

        <Text style={[styles.title, compact && styles.titleCompact]}>{title}</Text>

        <Text style={[styles.star, compact && styles.starCompact]}>✶</Text>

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
  /* .card-display */
  card: {
    position: "relative",
    backgroundColor: "#fffaf4",
    borderRadius: 34,
    borderWidth: 1.5,
    borderColor: "rgba(190,150,75,0.7)",
    overflow: "hidden",
    shadowColor: "#362730",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.18,
    shadowRadius: 35,
    elevation: 8,
  },
  cardFull: { width: "100%", maxWidth: 360, minHeight: 560, alignSelf: "center" },
  cardCompact: { flex: 1 },

  /* ::after */
  blush: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "30%",
    zIndex: 1,
  },

  /* ::before */
  innerFrame: {
    position: "absolute",
    top: 14,
    left: 14,
    right: 14,
    bottom: 14,
    borderWidth: 1.5,
    borderColor: "rgba(190,150,75,0.85)",
    borderRadius: 26,
    zIndex: 2,
  },

  /* .card-content */
  content: {
    zIndex: 3,
    alignItems: "center",
  },
  contentFull: { paddingVertical: 34, paddingHorizontal: 24 },
  contentCompact: { flex: 1, paddingVertical: 18, paddingHorizontal: 20 },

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
    fontSize: 44,
    lineHeight: 46,
    marginBottom: 18,
    textAlign: "center",
  },
  titleCompact: { fontSize: 28, lineHeight: 30, marginBottom: 10 },

  /* .card-star */
  star: {
    color: GOLD,
    fontSize: 34,
    marginTop: 12,
    marginBottom: 34,
    textAlign: "center",
  },
  starCompact: { fontSize: 22, marginTop: 8, marginBottom: 18 },

  /* .card-message */
  message: {
    color: PLUM,
    fontSize: 22,
    lineHeight: 36,
    fontStyle: "italic",
    marginBottom: 48,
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
    textAlign: "center",
  },
  questionCompact: { fontSize: 13, lineHeight: 20, maxWidth: 260 },
});

export default ReclaimCard;
