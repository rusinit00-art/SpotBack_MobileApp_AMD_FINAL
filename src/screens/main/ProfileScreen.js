import React from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/useAuthStore";
import { usePostStore } from "../../store/usePostStore";
import PostCard from "../../components/PostCard";

export default function ProfileScreen({ navigation }) {
    const { user, userProfile, logout } = useAuthStore();
    const { posts } = usePostStore();

    const myPosts = posts.filter((p) => p.userId === user?.uid);

    const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
        { text: "Cancel", style: "cancel" },
        { text: "Log Out", style: "destructive", onPress: logout },
    ]);
    };

    return (
    <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.profileCard}>
        <View style={styles.avatar}>
            <Ionicons name="person" size={32} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.name}>{userProfile?.name || "SpotBack User"}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            {userProfile?.phone && <Text style={styles.phone}>{userProfile.phone}</Text>}
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={22} color="#DC2626" />
        </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>My Reported Items ({myPosts.length})</Text>

        <FlatList
        data={myPosts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        renderItem={({ item }) => (
            <PostCard
            post={item}
            onPress={() => navigation.navigate("PostDetail", { post: item })}
            />
        )}
        ListEmptyComponent={
            <Text style={styles.empty}>You haven't posted any items yet.</Text>
        }
        />
    </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F8FAFC" },
    profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    margin: 16,
    padding: 16,
    borderRadius: 18,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    },
    avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    },
    name: { fontSize: 18, fontWeight: "700", color: "#0F172A" },
    email: { fontSize: 13, color: "#64748B", marginTop: 2 },
    phone: { fontSize: 13, color: "#2563EB", fontWeight: "600", marginTop: 2 },
    logoutBtn: { padding: 8, backgroundColor: "#FEE2E2", borderRadius: 10 },
    sectionTitle: { fontSize: 16, fontWeight: "700", color: "#0F172A", marginHorizontal: 16, marginBottom: 10 },
    empty: { textAlign: "center", color: "#94A3B8", marginTop: 30 },
});