import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Line } from "react-native-svg";

/* Fixed "physical card" palette — the card always reads as warm cream/blush,
   independent of app light/dark theme, to match the printed deck design. */
const GOLD = "#b0894a";
const GOLD_SOFT = "rgba(176,137,74,0.45)";
const PLUM = "#2d1b2e";
const MAUVE = "#a06c81";
const INK = "#3a2233";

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

function DiamondDivider({ width = 40 }: { width?: number }) {
  return (
    <View style={styles.divider}>
      <View style={[styles.dividerLine, { width }]} />
      <View style={styles.dividerDiamond} />
      <View style={[styles.dividerLine, { width }]} />
    </View>
  );
}

function Starburst({ size = 30 }: { size?: number }) {
  const c = size / 2;
  const d = size * 0.28; // diagonal ray half-length
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Line x1={c} y1={0} x2={c} y2={size} stroke={GOLD} strokeWidth={1} strokeLinecap="round" />
      <Line x1={0} y1={c} x2={size} y2={c} stroke={GOLD} strokeWidth={1} strokeLinecap="round" />
      <Line x1={c - d} y1={c - d} x2={c + d} y2={c + d} stroke={GOLD} strokeWidth={0.9} strokeLinecap="round" />
      <Line x1={c + d} y1={c - d} x2={c - d} y2={c + d} stroke={GOLD} strokeWidth={0.9} strokeLinecap="round" />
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
      <LinearGradient
        colors={["#fdf8f4", "#faefe9", "#f6e6e0"]}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <Image
        source={require("@/assets/images/watercolor-bottom.png")}
        style={styles.watercolor}
        contentFit="fill"
      />

      {/* gold double frame */}
      <View style={styles.frameOuter} pointerEvents="none" />
      <View style={styles.frameInner} pointerEvents="none" />

      <View style={[styles.content, compact ? styles.contentCompact : styles.contentFull]}>
        <View style={styles.group}>
          <DiamondDivider width={compact ? 34 : 40} />
          <Text style={[styles.number, compact && styles.numberCompact]}>
            {String(index + 1).padStart(2, "0")} / {total}
          </Text>
          <Text style={[styles.title, compact && styles.titleCompact]}>{title}</Text>
          <Starburst size={compact ? 24 : 30} />
        </View>

        <Text
          style={[styles.message, compact && styles.messageCompact]}
          numberOfLines={compact ? 10 : undefined}
          adjustsFontSizeToFit={compact}
          minimumFontScale={0.85}
        >
          {message}
        </Text>

        <View style={styles.group}>
          <DiamondDivider width={compact ? 34 : 40} />
          <Text
            style={[styles.question, compact && styles.questionCompact]}
            numberOfLines={compact ? 5 : undefined}
          >
            {question}
          </Text>
          <DiamondDivider width={compact ? 34 : 40} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "relative",
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#fdf8f4",
    shadowColor: "#5a2d3c",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
    elevation: 8,
  },
  cardFull: { width: "100%", aspectRatio: 3 / 4, alignSelf: "center" },
  cardCompact: { flex: 1 },
  watercolor: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "38%",
    opacity: 0.82,
  },

  frameOuter: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    bottom: 12,
    borderWidth: 1.4,
    borderColor: "rgba(176,137,74,0.9)",
    borderRadius: 12,
  },
  frameInner: {
    position: "absolute",
    top: 17,
    left: 17,
    right: 17,
    bottom: 17,
    borderWidth: 1,
    borderColor: GOLD_SOFT,
    borderRadius: 8,
  },

  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
  },
  contentFull: { paddingVertical: 40, paddingHorizontal: 34 },
  contentCompact: { paddingVertical: 26, paddingHorizontal: 26 },

  group: { alignItems: "center", width: "100%" },

  divider: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginVertical: 12 },
  dividerLine: { height: 1, backgroundColor: "rgba(176,137,74,0.75)" },
  dividerDiamond: {
    width: 5,
    height: 5,
    marginHorizontal: 8,
    backgroundColor: GOLD,
    transform: [{ rotate: "45deg" }],
  },

  number: {
    fontSize: 14,
    letterSpacing: 4,
    color: MAUVE,
    marginBottom: 10,
  },
  numberCompact: { fontSize: 11, letterSpacing: 3, marginBottom: 6 },

  title: {
    fontFamily: "PlayfairDisplay_700Bold",
    fontSize: 40,
    lineHeight: 46,
    color: PLUM,
    textAlign: "center",
    marginBottom: 14,
  },
  titleCompact: { fontSize: 26, lineHeight: 30, marginBottom: 8 },

  message: {
    fontSize: 17,
    lineHeight: 28,
    fontStyle: "italic",
    color: INK,
    textAlign: "center",
  },
  messageCompact: { fontSize: 13.5, lineHeight: 21 },

  question: {
    fontSize: 15,
    lineHeight: 23,
    color: MAUVE,
    textAlign: "center",
    marginVertical: 2,
  },
  questionCompact: { fontSize: 12.5, lineHeight: 19 },
});

export default ReclaimCard;
