import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "@/lib/auth";
import { LocaleProvider } from "@/lib/i18n";
import { C } from "@/lib/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
      <LocaleProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerStyle: { backgroundColor: C.navy900 }, headerTintColor: C.white, headerTitleStyle: { fontWeight: "700" }, contentStyle: { backgroundColor: C.sand50 } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="property/[id]" options={{ title: "Property" }} />
          <Stack.Screen name="listing/[id]" options={{ title: "Your listing" }} />
          <Stack.Screen name="conversation/[id]" options={{ title: "Conversation" }} />
          <Stack.Screen name="feature/[id]" options={{ title: "Feature listing" }} />
          <Stack.Screen name="order/[id]" options={{ title: "Order" }} />
          <Stack.Screen name="compare" options={{ title: "Compare" }} />
          <Stack.Screen name="saved-searches" options={{ title: "Saved searches" }} />
          <Stack.Screen name="support/index" options={{ title: "Help & support" }} />
          <Stack.Screen name="support/[id]" options={{ title: "Request" }} />
          <Stack.Screen name="notification-settings" options={{ title: "Notification settings" }} />
          <Stack.Screen name="tools" options={{ title: "Calculators" }} />
          <Stack.Screen name="login" options={{ title: "Log in", presentation: "modal" }} />
        </Stack>
      </LocaleProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
