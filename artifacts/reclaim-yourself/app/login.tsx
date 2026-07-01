import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePurchase } from "@/context/PurchaseContext";
import { useColors } from "@/hooks/useColors";

function getApiBase() {
  return Platform.OS === "web" ? "/api" : (process.env.EXPO_PUBLIC_API_URL ?? "/api");
}

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { login } = usePurchase();
  const { tab } = useLocalSearchParams<{ tab?: string }>();

  const [mode, setMode] = useState<"email" | "code">(tab === "code" ? "code" : "email");

  // Email-only login
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Access-code redeem
  const [codeEmail, setCodeEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);
  const [codeError, setCodeError] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleLogin = async () => {
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await login(email);
    setLoading(false);
    if (result === "verified" || result === "offline") {
      setSuccess(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => router.replace("/(tabs)"), 1400);
    } else {
      setError("We couldn't find a purchase linked to this email. Please check the address or purchase below.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleRedeem = async () => {
    if (!codeEmail.trim()) { setCodeError("Please enter your email address."); return; }
    if (!code.trim()) { setCodeError("Please enter your access code."); return; }
    setCodeError("");
    setCodeLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const res = await fetch(`${getApiBase()}/purchases/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: codeEmail.trim(), code: code.trim() }),
      });
      if (res.ok) {
        // Now log in with the redeemed email
        const result = await login(codeEmail);
        setCodeLoading(false);
        if (result === "verified" || result === "offline") {
          setSuccess(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setTimeout(() => router.replace("/(tabs)"), 1400);
        } else {
          setCodeError("Redeemed, but couldn't verify — please try logging in with your email.");
        }
      } else {
        const data = (await res.json()) as { error?: string };
        setCodeLoading(false);
        setCodeError(data.error === "Invalid access code" ? "That code isn't valid. Check it and try again." : (data.error ?? "Something went wrong."));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch {
      setCodeLoading(false);
      setCodeError("Network error — please try again.");
    }
  };

  return (
    <LinearGradient
      colors={[colors.background, colors.secondary]}
      style={styles.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.container, { paddingTop: topPad + 16, paddingBottom: bottomPad + 24 }]}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Text style={[styles.backText, { color: colors.mutedForeground }]}>← Back</Text>
          </Pressable>

          {success ? (
            <View style={[styles.successBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.successText, { color: colors.primary }]}>Unlocked! Welcome home.</Text>
            </View>
          ) : (
            <>
              {/* Mode toggle */}
              <View style={[styles.toggle, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Pressable
                  style={[styles.toggleBtn, mode === "email" && { backgroundColor: colors.primary }]}
                  onPress={() => { setMode("email"); setError(""); setCodeError(""); }}
                >
                  <Text style={[styles.toggleText, { color: mode === "email" ? "#fff" : colors.mutedForeground }]}>
                    Purchased
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.toggleBtn, mode === "code" && { backgroundColor: colors.primary }]}
                  onPress={() => { setMode("code"); setError(""); setCodeError(""); }}
                >
                  <Text style={[styles.toggleText, { color: mode === "code" ? "#fff" : colors.mutedForeground }]}>
                    Access code
                  </Text>
                </Pressable>
              </View>

              {mode === "email" ? (
                <View style={styles.form}>
                  <Text style={[styles.title, { color: colors.foreground }]}>Welcome back</Text>
                  <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                    Enter the email you used when you purchased the deck.
                  </Text>

                  <Text style={[styles.label, { color: colors.mutedForeground }]}>Email address</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.card, borderColor: error ? "#c0392b" : colors.border, color: colors.foreground }]}
                    placeholder="your@email.com"
                    placeholderTextColor={colors.mutedForeground}
                    value={email}
                    onChangeText={(t) => { setEmail(t); setError(""); }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={handleLogin}
                  />
                  {error ? <Text style={styles.errorText}>{error}</Text> : null}

                  <Pressable
                    style={({ pressed }) => [styles.button, { backgroundColor: colors.primary, opacity: pressed || loading ? 0.8 : 1 }]}
                    onPress={handleLogin}
                    disabled={loading}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Restore access</Text>}
                  </Pressable>

                  <View style={[styles.divider, { borderColor: colors.border }]} />
                  <Text style={[styles.orText, { color: colors.mutedForeground }]}>Don't have the deck yet?</Text>
                  <Pressable onPress={() => router.replace("/purchase")}>
                    <Text style={[styles.purchaseLink, { color: colors.primary }]}>Purchase Reclaim & Return →</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.form}>
                  <Text style={[styles.title, { color: colors.foreground }]}>Access code</Text>
                  <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                    Enter your email and the code you were given to unlock the full deck.
                  </Text>

                  <Text style={[styles.label, { color: colors.mutedForeground }]}>Your email</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.card, borderColor: codeError ? "#c0392b" : colors.border, color: colors.foreground }]}
                    placeholder="your@email.com"
                    placeholderTextColor={colors.mutedForeground}
                    value={codeEmail}
                    onChangeText={(t) => { setCodeEmail(t); setCodeError(""); }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />

                  <Text style={[styles.label, { color: colors.mutedForeground }]}>Access code</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.card, borderColor: codeError ? "#c0392b" : colors.border, color: colors.foreground }]}
                    placeholder="Enter your code"
                    placeholderTextColor={colors.mutedForeground}
                    value={code}
                    onChangeText={(t) => { setCode(t); setCodeError(""); }}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={handleRedeem}
                  />
                  {codeError ? <Text style={styles.errorText}>{codeError}</Text> : null}

                  <Pressable
                    style={({ pressed }) => [styles.button, { backgroundColor: colors.primary, opacity: pressed || codeLoading ? 0.8 : 1 }]}
                    onPress={handleRedeem}
                    disabled={codeLoading}
                  >
                    {codeLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Unlock access</Text>}
                  </Pressable>
                </View>
              )}
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  flex: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 24 },
  backBtn: { alignSelf: "flex-start", marginBottom: 20 },
  backText: { fontSize: 15 },
  toggle: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    marginBottom: 28,
    gap: 4,
  },
  toggleBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  toggleText: { fontSize: 14, fontFamily: "PlayfairDisplay_700Bold" },
  form: { gap: 14 },
  title: { fontSize: 26, fontFamily: "PlayfairDisplay_700Bold", marginBottom: 2 },
  subtitle: { fontSize: 14, lineHeight: 22, marginBottom: 4 },
  label: { fontSize: 12, letterSpacing: 1.2, textTransform: "uppercase" },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  errorText: { color: "#c0392b", fontSize: 13, lineHeight: 20 },
  button: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  buttonText: { color: "#fff", fontSize: 17, fontFamily: "PlayfairDisplay_700Bold" },
  divider: { borderTopWidth: 1, marginVertical: 8 },
  orText: { fontSize: 14, textAlign: "center" },
  purchaseLink: { fontSize: 15, fontFamily: "PlayfairDisplay_700Bold", textAlign: "center" },
  successBox: { borderRadius: 16, padding: 24, borderWidth: 1, alignItems: "center", marginTop: 32 },
  successText: { fontSize: 18, fontFamily: "PlayfairDisplay_700Bold" },
});
