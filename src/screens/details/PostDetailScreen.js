import React from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/useAuthStore";
import { usePostStore } from "../../store/usePostStore";

export default function PostDetailScreen({ route, navigation }) {
  const initialPost = route.params.post;
  const { user } = useAuthStore();
  const { posts, updatePost, deletePost } = usePostStore();

  // retrive latest data for store
  const post = posts.find((p) => p.id === initialPost.id) || initialPost;

  const isOwner = user?.uid === post.userId;
  const isLost = post.type === "lost";
  const isResolved = post.status === "resolved";


  const oppositeType = isLost ? "found" : "lost";
  const smartMatches = posts.filter(
    (p) =>
      p.id !== post.id &&
      p.type === oppositeType &&
      p.category === post.category &&
      p.status === "active"
  );

  const openMaps = () => {
    if (!post.latitude || !post.longitude) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${post.latitude},${post.longitude}`;
    Linking.openURL(url);
  };

  const handleCall = () => {
    if (!post.userPhone) return Alert.alert("No Phone", "Phone number not provided.");
    Linking.openURL(`tel:${post.userPhone}`);
  };

  const handleWhatsApp = () => {
    if (!post.userPhone) return Alert.alert("No Phone", "Phone number not provided.");
    let clean = post.userPhone.replace(/[^0-9]/g, "");
    if (clean.startsWith("0")) clean = "94" + clean.slice(1);
    const msg = encodeURIComponent(
      `Hi, I saw your "${post.title}" (${post.type.toUpperCase()}) post on SpotBack!`
    );
    Linking.openURL(`https://wa.me/${clean}?text=${msg}`);
  };

  const handleToggleResolve = async () => {
    const nextStatus = isResolved ? "active" : "resolved";
    const ok = await updatePost(post.id, { status: nextStatus });
    if (ok) {
      Alert.alert(
        "Updated",
        nextStatus === "resolved" ? "Marked as Resolved! 🎉" : "Reopened post."
      );
    }
  };

  const handleDelete = () => {
    Alert.alert("Delete Post", "Are you sure you want to permanently delete this post?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const ok = await deletePost(post.id);
          if (ok) navigation.goBack();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {post.imageUrl ? (
        <Image source={{ uri: post.imageUrl }} style={styles.heroImg} />
      ) : (
        <View style={styles.noImg}>
          <Ionicons name="image-outline" size={54} color="#94A3B8" />
          <Text style={{ color: "#94A3B8", marginTop: 6 }}>No photo uploaded</Text>
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.badge,
              isResolved ? styles.resolvedBadge : isLost ? styles.lostBadge : styles.foundBadge,
            ]}
          >
            <Text style={styles.badgeText}>
              {isResolved ? "RESOLVED" : isLost ? "LOST ITEM" : "FOUND ITEM"}
            </Text>
          </View>
          <Text style={styles.category}>{post.category}</Text>
        </View>

        <Text style={styles.title}>{post.title}</Text>
        <Text style={styles.poster}>Posted by {post.userName || "SpotBack User"}</Text>

        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.desc}>{post.description}</Text>

        {/* Location Card */}
        <View style={styles.infoCard}>
          <Ionicons name="location" size={22} color="#2563EB" />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.infoTitle}>Location</Text>
            <Text style={styles.infoText}>{post.locationName || "Not specified"}</Text>
          </View>
          {post.latitude && post.longitude && (
            <TouchableOpacity style={styles.mapBtn} onPress={openMaps}>
              <Text style={styles.mapBtnText}>View Map</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Verification*/}
        {!!post.verificationQuestion && (
          <View style={styles.verifyCard}>
            <Ionicons name="shield-checkmark" size={20} color="#D97706" />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.verifyTitle}>Ownership Verification Question</Text>
              <Text style={styles.verifyText}>{post.verificationQuestion}</Text>
            </View>
          </View>
        )}

        {/*Contact Button*/}
        {!isOwner && (
          <View style={styles.contactRow}>
            <TouchableOpacity style={styles.callBtn} onPress={handleCall}>
              <Ionicons name="call" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>Call Owner</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.waBtn} onPress={handleWhatsApp}>
              <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>WhatsApp</Text>
            </TouchableOpacity>
          </View>
        )}

        {/*Authorization*/}
        {isOwner && (
          <View style={styles.ownerBox}>
            <Text style={styles.ownerTitle}>Manage Your Post</Text>
            <TouchableOpacity
              style={[styles.ownerBtn, { backgroundColor: isResolved ? "#64748B" : "#16A34A" }]}
              onPress={handleToggleResolve}
            >
              <Ionicons name="checkmark-done" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>
                {isResolved ? "Reopen Post" : "Mark as Resolved"}
              </Text>
            </TouchableOpacity>

            <View style={styles.ownerRow}>
              <TouchableOpacity
                style={[styles.ownerBtn, { flex: 1, backgroundColor: "#2563EB" }]}
                onPress={() => navigation.navigate("EditPost", { post })}
              >
                <Ionicons name="create-outline" size={18} color="#FFFFFF" />
                <Text style={styles.btnText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.ownerBtn, { flex: 1, backgroundColor: "#DC2626" }]}
                onPress={handleDelete}
              >
                <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
                <Text style={styles.btnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Smart Matches */}
        {smartMatches.length > 0 && (
          <View style={styles.matchBox}>
            <Text style={styles.matchHeading}>
              🔍 Possible {oppositeType.toUpperCase()} Matches ({smartMatches.length})
            </Text>
            {smartMatches.slice(0, 3).map((m) => (
              <TouchableOpacity
                key={m.id}
                style={styles.matchCard}
                onPress={() => navigation.push("PostDetail", { post: m })}
              >
                <Text style={styles.matchTitle}>{m.title}</Text>
                <Text style={styles.matchLoc}>{m.locationName}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  heroImg: { width: "100%", height: 260, backgroundColor: "#E2E8F0" },
  noImg: {
    width: "100%",
    height: 200,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  body: { padding: 18 },
  badgeRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  lostBadge: { backgroundColor: "#FEE2E2" },
  foundBadge: { backgroundColor: "#DCFCE7" },
  resolvedBadge: { backgroundColor: "#DBEAFE" },
  badgeText: { fontSize: 12, fontWeight: "800", color: "#0F172A" },
  category: { fontSize: 13, fontWeight: "700", color: "#64748B" },
  title: { fontSize: 24, fontWeight: "800", color: "#0F172A", marginTop: 10 },
  poster: { fontSize: 13, color: "#64748B", marginTop: 2 },
  sectionLabel: { fontSize: 14, fontWeight: "700", color: "#334155", marginTop: 18, marginBottom: 6 },
  desc: { fontSize: 15, color: "#334155", lineHeight: 22 },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  infoTitle: { fontSize: 12, color: "#64748B", fontWeight: "600" },
  infoText: { fontSize: 14, color: "#0F172A", fontWeight: "700", marginTop: 2 },
  mapBtn: { backgroundColor: "#EFF6FF", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  mapBtnText: { color: "#2563EB", fontWeight: "700", fontSize: 12 },
  verifyCard: {
    flexDirection: "row",
    backgroundColor: "#FFFBEB",
    padding: 14,
    borderRadius: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  verifyTitle: { fontSize: 12, fontWeight: "700", color: "#B45309" },
  verifyText: { fontSize: 14, color: "#78350F", marginTop: 2 },
  contactRow: { flexDirection: "row", gap: 10, marginTop: 20 },
  callBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  waBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#16A34A",
    padding: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  btnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  ownerBox: {
    marginTop: 22,
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 10,
  },
  ownerTitle: { fontSize: 14, fontWeight: "700", color: "#334155" },
  ownerRow: { flexDirection: "row", gap: 10 },
  ownerBtn: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  matchBox: {
    marginTop: 22,
    backgroundColor: "#EFF6FF",
    padding: 14,
    borderRadius: 16,
  },
  matchHeading: { fontSize: 14, fontWeight: "800", color: "#1E40AF", marginBottom: 8 },
  matchCard: {
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 10,
    marginTop: 6,
  },
  matchTitle: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  matchLoc: { fontSize: 12, color: "#64748B", marginTop: 2 },
});