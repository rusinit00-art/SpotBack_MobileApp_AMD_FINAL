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
ScrollView,
Alert,
} from "react-native";
import { useAuthStore } from "../../store/useAuthStore";

export default function RegisterScreen({ navigation }) {
const [name, setName] = useState("");
const [phone, setPhone] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const { register, loading } = useAuthStore();

const handleRegister = async () => {
    if (!name || !phone || !email || !password) {
    Alert.alert("Missing Fields", "Please fill in all fields.");
    return;
    }
    if (password.length < 6) {
    Alert.alert("Weak Password", "Password must be at least 6 characters.");
    return;
    }
    const success = await register(name, email, phone, password);
    if (!success) {
    Alert.alert("Registration Failed", useAuthStore.getState().error || "Could not create account.");
    }
};

return (
    <KeyboardAvoidingView
    style={{ flex: 1, backgroundColor: "#F8FAFC" }}
    behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
    <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join SpotBack to report or find lost items</Text>

        <View style={styles.form}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} placeholder="Rusini Thiranja" value={name} onChangeText={setName} />

        <Text style={styles.label}>Phone Number (for Call / WhatsApp)</Text>
        <TextInput
            style={styles.input}
            placeholder="0771234567"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
            style={styles.input}
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
        />

        <Text style={styles.label}>Password (min 6 chars)</Text>
        <TextInput
            style={styles.input}
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Sign Up</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.linkText}>
            Already have an account? <Text style={styles.linkBold}>Log In</Text>
            </Text>
        </TouchableOpacity>
        </View>
    </ScrollView>
    </KeyboardAvoidingView>
);
}

const styles = StyleSheet.create({
container: { flexGrow: 1, justifyContent: "center", padding: 24 },
title: { fontSize: 28, fontWeight: "800", color: "#0F172A", textAlign: "center" },
subtitle: { fontSize: 14, color: "#64748B", textAlign: "center", marginTop: 6, marginBottom: 24 },
form: { backgroundColor: "#FFFFFF", padding: 22, borderRadius: 20, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },
label: { fontSize: 14, fontWeight: "600", color: "#334155", marginBottom: 6, marginTop: 10 },
input: { backgroundColor: "#F1F5F9", borderRadius: 12, padding: 14, fontSize: 15, color: "#0F172A" },
button: { backgroundColor: "#2563EB", borderRadius: 12, padding: 16, alignItems: "center", marginTop: 22 },
buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
linkBtn: { marginTop: 18, alignItems: "center" },
linkText: { color: "#64748B", fontSize: 14 },
linkBold: { color: "#2563EB", fontWeight: "700" },
});