import { Alert, Linking, Platform } from "react-native";

const LIVE_PAYMENT_LINK = "https://buy.stripe.com/7sYdR97dpeBl8Nh4QO7AI00";

export function openDeckCheckout(): void {
  if (process.env.EXPO_PUBLIC_DECK_PREVIEW === "true") {
    const testLink = process.env.EXPO_PUBLIC_STRIPE_TEST_LINK;
    if (testLink && /^https:\/\/buy\.stripe\.com\/test_[a-zA-Z0-9]+$/.test(testLink)) {
      void Linking.openURL(testLink);
      return;
    }
    const message = "Purchases are disabled on this test copy of the deck.";
    if (Platform.OS === "web") {
      window.alert(message);
    } else {
      Alert.alert("Test copy", message);
    }
    return;
  }
  void Linking.openURL(LIVE_PAYMENT_LINK);
}
