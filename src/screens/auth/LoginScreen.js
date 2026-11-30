import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/useAuthStore";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing Fields", "Please enter both email and password.");
      return;
    }
    const success = await login(email, password);
    if (!success) {
      Alert.alert("Login Failed", useAuthStore.getState().error || "Invalid credentials.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Ionicons name="location" size={42} color="#FFFFFF" />
        </View>
        <Text style={styles.title}>SpotBack</Text>
        <Text style={styles.subtitle}>Lost it? Spot it. Get it back.</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Log In</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkBtn}
          onPress={() => navigation.navigate("Register")}
        >
        <Text style={styles.linkText}>
            Don't have an account? <Text style={styles.linkBold}>Sign Up</Text>
        </Text>
        </TouchableOpacity>
</View>
    </KeyboardAvoidingView>
);
}

const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: "#F8FAFC", justifyContent: "center", padding: 24 },
header: { alignItems: "center", marginBottom: 36 },
logoBox: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
},
title: { fontSize: 32, fontWeight: "800", color: "#0F172A" },
subtitle: { fontSize: 15, color: "#64748B", marginTop: 4 },
form: { backgroundColor: "#FFFFFF", padding: 22, borderRadius: 20, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },
label: { fontSize: 14, fontWeight: "600", color: "#334155", marginBottom: 6, marginTop: 10 },
input: {
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#0F172A",
},
button: {
    backgroundColor: "#2563EB",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 22,
},
buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
linkBtn: { marginTop: 18, alignItems: "center" },
linkText: { color: "#64748B", fontSize: 14 },
linkBold: { color: "#2563EB", fontWeight: "700" },
});