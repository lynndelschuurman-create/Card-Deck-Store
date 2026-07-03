import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, {
  Defs,
  Ellipse,
  Line,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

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

/* Soft blush "alcohol-ink" watercolor pooling in the two bottom corners,
   with a few fine gold veins, drawn to the measured card size. */
function WatercolorCorners({ w, h }: { w: number; h: number }) {
  if (!w || !h) return null;
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id="blush" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#d98b98" stopOpacity={0.55} />
          <Stop offset="55%" stopColor="#e2a6ad" stopOpacity={0.32} />
          <Stop offset="100%" stopColor="#e2a6ad" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="blushDeep" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#c9727f" stopOpacity={0.42} />
          <Stop offset="100%" stopColor="#c9727f" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {/* bottom-left pool */}
      <Ellipse cx={w * 0.02} cy={h * 1.02} rx={w * 0.62} ry={h * 0.3} fill="url(#blush)" />
      <Ellipse cx={w * 0.14} cy={h * 0.99} rx={w * 0.34} ry={h * 0.2} fill="url(#blushDeep)" />

      {/* bottom-right pool */}
      <Ellipse cx={w * 0.99} cy={h * 1.03} rx={w * 0.6} ry={h * 0.32} fill="url(#blush)" />
      <Ellipse cx={w * 0.9} cy={h * 0.99} rx={w * 0.36} ry={h * 0.22} fill="url(#blushDeep)" />

      {/* gold veins */}
      <Path
        d={`M ${w * 0.0} ${h * 0.86} Q ${w * 0.22} ${h * 0.82}, ${w * 0.34} ${h * 0.97}`}
        stroke={GOLD}
        strokeWidth={0.8}
        strokeOpacity={0.5}
        fill="none"
      />
      <Path
        d={`M ${w * 1.0} ${h * 0.83} Q ${w * 0.78} ${h * 0.8}, ${w * 0.64} ${h * 0.96}`}
        stroke={GOLD}
        strokeWidth={0.8}
        strokeOpacity={0.5}
        fill="none"
      />
      <Path
        d={`M ${w * 0.98} ${h * 0.9} Q ${w * 0.85} ${h * 0.92}, ${w * 0.8} ${h * 1.0}`}
        stroke={GOLD}
        strokeWidth={0.6}
        strokeOpacity={0.4}
        fill="none"
      />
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
  const [size, setSize] = useState({ w: 0, h: 0 });
  const compact = variant === "compact";

  return (
    <View
      style={[styles.card, compact ? styles.cardCompact : styles.cardFull, style]}
      onLayout={(e) =>
        setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
      }
    >
      <LinearGradient
        colors={["#fdf8f4", "#faefe9", "#f3ddd7"]}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <WatercolorCorners w={size.w} h={size.h} />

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
