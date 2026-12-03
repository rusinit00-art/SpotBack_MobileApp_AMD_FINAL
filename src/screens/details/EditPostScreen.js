import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { usePostStore } from "../../store/usePostStore";

const CATEGORIES = ["Electronics", "Wallet/ID", "Keys", "Bags", "Other"];

export default function EditPostScreen({ route, navigation }) {
  const { post } = route.params;
  const { updatePost } = usePostStore();

  const [title, setTitle] = useState(post.title || "");
  const [description, setDescription] = useState(post.description || "");
  const [category, setCategory] = useState(post.category || "Other");
  const [locationName, setLocationName] = useState(post.locationName || "");
  const [verificationQuestion, setVerificationQuestion] = useState(
    post.verificationQuestion || ""
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Missing Info", "Title and description cannot be empty.");
      return;
    }

    setSaving(true);
    const ok = await updatePost(post.id, {
      title: title.trim(),
      description: description.trim(),
      category,
      locationName: locationName.trim() || "Not specified",
      verificationQuestion: verificationQuestion.trim(),
    });
    setSaving(false);

    if (ok) {
      Alert.alert("Saved", "Post updated successfully!");
      navigation.goBack();
    } else {
      Alert.alert("Error", "Failed to update post.");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <Text style={styles.label}>Title *</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} />

      <Text style={styles.label}>Category</Text>
      <View style={styles.catRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.catChip, category === cat && styles.catChipActive]}
            onPress={() => setCategory(cat)}
          >
            <Text style={[styles.catText, category === cat && styles.catTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Description *</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Text style={styles.label}>Location Name</Text>
      <TextInput style={styles.input} value={locationName} onChangeText={setLocationName} />

      <Text style={styles.label}>Verification Question</Text>
      <TextInput
        style={styles.input}
        value={verificationQuestion}
        onChangeText={setVerificationQuestion}
      />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
        {saving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveText}>Save Changes</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { padding: 18, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: "700", color: "#334155", marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 13,
    fontSize: 14,
    color: "#0F172A",
  },
  textArea: { height: 100, textAlignVertical: "top" },
  catRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  catChipActive: { backgroundColor: "#2563EB", borderColor: "#2563EB" },
  catText: { fontSize: 12, fontWeight: "600", color: "#334155" },
  catTextActive: { color: "#FFFFFF" },
  saveBtn: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 26,
  },
  saveText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
});