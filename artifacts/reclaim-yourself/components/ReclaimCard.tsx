import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Line } from "react-native-svg";

/* Fixed "physical card" palette — the card always reads as warm cream/blush,
   independent of app light/dark theme, to match the printed deck design. */
const GOLD = "#b0894a";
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
        contentFit="cover"
        contentPosition="bottom"
      />

      {/* single thin gold border */}
      <View style={styles.frame} pointerEvents="none" />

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
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#fdf8f4",
    shadowColor: "#5a2d3c",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 28,
    elevation: 7,
  },
  cardFull: { width: "100%", aspectRatio: 0.64, alignSelf: "center" },
  cardCompact: { flex: 1 },
  watercolor: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "15%",
    opacity: 0.8,
  },

  frame: {
    position: "absolute",
    top: 14,
    left: 14,
    right: 14,
    bottom: 14,
    borderWidth: 1,
    borderColor: "rgba(176,137,74,0.7)",
    borderRadius: 12,
  },

  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
  },
  contentFull: { paddingTop: 44, paddingBottom: "24%", paddingHorizontal: 34 },
  contentCompact: { paddingTop: 24, paddingBottom: "15%", paddingHorizontal: 24 },

  group: { alignItems: "center", width: "100%" },

  divider: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginVertical: 14 },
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
    marginBottom: 22,
  },
  messageCompact: { fontSize: 13.5, lineHeight: 21, marginBottom: 10 },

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
