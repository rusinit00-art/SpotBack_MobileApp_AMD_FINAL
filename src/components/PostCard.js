import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function PostCard({ post, onPress }) {
  const isLost = post.type === "lost";
  const isResolved = post.status === "resolved";

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {post.imageUrl ? (
        <Image source={{ uri: post.imageUrl }} style={styles.image} />
      ) : (
        <View style={styles.noImage}>
          <Ionicons name="image-outline" size={32} color="#94A3B8" />
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.badge,
              isResolved
                ? styles.resolvedBadge
                : isLost
                ? styles.lostBadge
                : styles.foundBadge,
            ]}
          >
            <Text style={styles.badgeText}>
              {isResolved ? "RESOLVED" : isLost ? "LOST" : "FOUND"}
            </Text>
          </View>
          <Text style={styles.category}>{post.category}</Text>
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {post.title}
        </Text>

        <Text style={styles.desc} numberOfLines={2}>
          {post.description}
        </Text>

        <View style={styles.footer}>
          <Ionicons name="location-outline" size={14} color="#64748B" />
          <Text style={styles.location} numberOfLines={1}>
            {post.locationName || "Location pinned"}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  image: { width: 96, height: 96, borderRadius: 12, backgroundColor: "#E2E8F0" },
  noImage: {
    width: 96,
    height: 96,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  content: { flex: 1, marginLeft: 12, justifyContent: "space-between" },
  badgeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  lostBadge: { backgroundColor: "#FEE2E2" },
  foundBadge: { backgroundColor: "#DCFCE7" },
  resolvedBadge: { backgroundColor: "#DBEAFE" },
  badgeText: { fontSize: 10, fontWeight: "800", color: "#0F172A" },
  category: { fontSize: 11, fontWeight: "600", color: "#64748B" },
  title: { fontSize: 16, fontWeight: "700", color: "#0F172A", marginTop: 4 },
  desc: { fontSize: 13, color: "#475569", marginTop: 2 },
  footer: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  location: { fontSize: 12, color: "#64748B", marginLeft: 4, flex: 1 },
});