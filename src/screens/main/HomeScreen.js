import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { usePostStore } from "../../store/usePostStore";
import PostCard from "../../components/PostCard";

const CATEGORIES = ["All", "Electronics", "Wallet/ID", "Keys", "Bags", "Other"];

export default function HomeScreen({ navigation }) {
  const { posts, loading, error, fetchPosts } = usePostStore();
  const [typeFilter, setTypeFilter] = useState("all"); // all | lost | found
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchPosts();
  }, []);

  const filteredPosts = useMemo(() => {
    return posts.filter((item) => {
      const matchesType = typeFilter === "all" || item.type === typeFilter;
      const matchesCat = categoryFilter === "All" || item.category === categoryFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.locationName?.toLowerCase().includes(q);
      return matchesType && matchesCat && matchesSearch;
    });
  }, [posts, typeFilter, categoryFilter, search]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.brand}>SpotBack</Text>
        <Text style={styles.tagline}>Community Lost & Found</Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search wallet, phone, keys, location..."
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.typeRow}>
        {["all", "lost", "found"].map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.typeTab, typeFilter === t && styles.typeTabActive]}
            onPress={() => setTypeFilter(t)}
          >
            <Text style={[styles.typeText, typeFilter === t && styles.typeTextActive]}>
              {t === "all" ? "All Items" : t === "lost" ? "Lost" : "Found"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ height: 44 }}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORIES}
          keyExtractor={(item) => item}
          contentContainerStyle={{ paddingHorizontal: 16, alignItems: "center" }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, categoryFilter === item && styles.chipActive]}
              onPress={() => setCategoryFilter(item)}
            >
              <Text style={[styles.chipText, categoryFilter === item && styles.chipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {error && <Text style={styles.errorText}>Error: {error}</Text>}

      {loading && posts.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlatList
          data={filteredPosts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchPosts} />}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPress={() => navigation.navigate("PostDetail", { post: item })}
            />
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="search-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No items reported yet</Text>
              <Text style={styles.emptySub}>Tap the "Report" tab below to add a post.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  brand: { fontSize: 26, fontWeight: "800", color: "#0F172A" },
  tagline: { fontSize: 13, color: "#64748B" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    height: 44,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: "#0F172A" },
  typeRow: { flexDirection: "row", marginHorizontal: 16, marginTop: 12, gap: 8 },
  typeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
  },
  typeTabActive: { backgroundColor: "#2563EB" },
  typeText: { fontSize: 13, fontWeight: "700", color: "#475569" },
  typeTextActive: { color: "#FFFFFF" },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginRight: 8,
  },
  chipActive: { backgroundColor: "#0F172A", borderColor: "#0F172A" },
  chipText: { fontSize: 12, fontWeight: "600", color: "#334155" },
  chipTextActive: { color: "#FFFFFF" },
  listContent: { padding: 16, flexGrow: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 60 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#475569", marginTop: 10 },
  emptySub: { fontSize: 13, color: "#94A3B8", marginTop: 4 },
  errorText: { color: "#DC2626", textAlign: "center", marginTop: 8 },
});