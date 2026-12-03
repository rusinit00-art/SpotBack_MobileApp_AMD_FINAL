import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useAuthStore } from "../../store/useAuthStore";
import { usePostStore } from "../../store/usePostStore";
import { uploadImageToCloudinary } from "../../config/cloudinary";

const CATEGORIES = ["Electronics", "Wallet/ID", "Keys", "Bags", "Other"];

export default function CreatePostScreen({ navigation }) {
  const { user, userProfile } = useAuthStore();
  const { posts, addPost } = usePostStore();

  const [type, setType] = useState("lost");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [imageUri, setImageUri] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [locationName, setLocationName] = useState("");
  const [coords, setCoords] = useState(null);
  const [verificationQuestion, setVerificationQuestion] = useState("");
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const pickImage = async (useCamera) => {
    try {
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission Needed", "Camera access is needed to take a photo.");
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          quality: 0.5,
          base64: true,
        });
        if (!result.canceled) {
          setImageUri(result.assets[0].uri);
          setImageBase64(result.assets[0].base64);
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission Needed", "Photo library access is needed.");
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          quality: 0.5,
          base64: true,
        });
        if (!result.canceled) {
          setImageUri(result.assets[0].uri);
          setImageBase64(result.assets[0].base64);
        }
      }
    } catch (err) {
      Alert.alert("Image Error", err.message);
    }
  };

  const getCurrentLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is needed to pin GPS.");
        setLocating(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = loc.coords;
      setCoords({ latitude, longitude });

      const places = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (places.length > 0) {
        const p = places[0];
        const readable = [p.street, p.city || p.subregion, p.region]
          .filter(Boolean)
          .join(", ");
        setLocationName(readable || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      } else {
        setLocationName(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    } catch (err) {
      Alert.alert("Location Error", "Could not fetch GPS location. You can type it manually.");
    }
    setLocating(false);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Missing Info", "Please enter an item title and description.");
      return;
    }

    setSubmitting(true);
    try {
      let uploadedUrl = null;
      if (imageBase64) {
        uploadedUrl = await uploadImageToCloudinary(imageBase64);
      }

      const postData = {
        userId: user.uid,
        userName: userProfile?.name || "SpotBack User",
        userPhone: userProfile?.phone || "",
        type,
        title: title.trim(),
        description: description.trim(),
        category,
        imageUrl: uploadedUrl,
        latitude: coords?.latitude || null,
        longitude: coords?.longitude || null,
        locationName: locationName.trim() || "Not specified",
        verificationQuestion: verificationQuestion.trim() || "",
      };

      const newId = await addPost(postData);
      if (newId) {
        const oppositeType = type === "lost" ? "found" : "lost";
        const matches = posts.filter(
          (p) =>
            p.type === oppositeType &&
            p.category === category &&
            p.status === "active"
        );

        setTitle("");
        setDescription("");
        setImageUri(null);
        setImageBase64(null);
        setLocationName("");
        setCoords(null);
        setVerificationQuestion("");

        if (matches.length > 0) {
          Alert.alert(
            "Item Reported! 🔍",
            `Your post is live! Good news: we found ${matches.length} ${oppositeType} item(s) in "${category}". Check the Explore tab!`
          );
        } else {
          Alert.alert("Success!", "Your item has been posted to SpotBack.");
        }
        navigation.navigate("Home");
      } else {
        Alert.alert("Error", "Failed to save post. Please try again.");
      }
    } catch (err) {
      Alert.alert("Upload Error", err.message);
    }
    setSubmitting(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.heading}>Report an Item</Text>
          <Text style={styles.sub}>Share details so the community can help</Text>

          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, type === "lost" && styles.lostActive]}
              onPress={() => setType("lost")}
            >
              <Ionicons
                name="alert-circle"
                size={18}
                color={type === "lost" ? "#FFFFFF" : "#DC2626"}
              />
              <Text style={[styles.toggleText, type === "lost" && styles.toggleTextActive]}>
                I Lost Something
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, type === "found" && styles.foundActive]}
              onPress={() => setType("found")}
            >
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={type === "found" ? "#FFFFFF" : "#16A34A"}
              />
              <Text style={[styles.toggleText, type === "found" && styles.toggleTextActive]}>
                I Found Something
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Photo (Optional)</Text>
          {imageUri ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: imageUri }} style={styles.previewImg} />
              <TouchableOpacity
                style={styles.removeImg}
                onPress={() => {
                  setImageUri(null);
                  setImageBase64(null);
                }}
              >
                <Ionicons name="close-circle" size={28} color="#DC2626" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.photoBtnRow}>
              <TouchableOpacity style={styles.photoBtn} onPress={() => pickImage(true)}>
                <Ionicons name="camera" size={22} color="#2563EB" />
                <Text style={styles.photoBtnText}>Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.photoBtn} onPress={() => pickImage(false)}>
                <Ionicons name="images" size={22} color="#2563EB" />
                <Text style={styles.photoBtnText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.label}>Item Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Black Leather Wallet / iPhone 13"
            value={title}
            onChangeText={setTitle}
          />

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
            placeholder="Color, brand, where/when it was lost or found..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <Text style={styles.label}>Location</Text>
          <View style={styles.locRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              placeholder="e.g., Near IJSE / Galle Road"
              value={locationName}
              onChangeText={setLocationName}
            />
            <TouchableOpacity
              style={styles.gpsBtn}
              onPress={getCurrentLocation}
              disabled={locating}
            >
              {locating ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="locate" size={22} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>
          {coords && (
            <Text style={styles.gpsNote}>
              📍 GPS Pinned: {coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}
            </Text>
          )}

          <Text style={styles.label}>
            Verification Question {type === "found" ? "(Recommended)" : "(Optional)"}
          </Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., What is the wallpaper or name on ID inside?"
            value={verificationQuestion}
            onChangeText={setVerificationQuestion}
          />

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>Submit Post</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { padding: 18, paddingBottom: 40 },
  heading: { fontSize: 24, fontWeight: "800", color: "#0F172A" },
  sub: { fontSize: 13, color: "#64748B", marginBottom: 18 },
  toggleRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  toggleBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 6,
  },
  lostActive: { backgroundColor: "#DC2626", borderColor: "#DC2626" },
  foundActive: { backgroundColor: "#16A34A", borderColor: "#16A34A" },
  toggleText: { fontSize: 13, fontWeight: "700", color: "#334155" },
  toggleTextActive: { color: "#FFFFFF" },
  label: { fontSize: 14, fontWeight: "700", color: "#334155", marginBottom: 6, marginTop: 12 },
  photoBtnRow: { flexDirection: "row", gap: 10 },
  photoBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EFF6FF",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    gap: 8,
  },
  photoBtnText: { color: "#2563EB", fontWeight: "700", fontSize: 14 },
  previewWrap: { position: "relative", alignSelf: "flex-start" },
  previewImg: { width: 160, height: 160, borderRadius: 14 },
  removeImg: { position: "absolute", top: -10, right: -10, backgroundColor: "#FFFFFF", borderRadius: 14 },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 13,
    fontSize: 14,
    color: "#0F172A",
  },
  textArea: { height: 90, textAlignVertical: "top" },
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
  locRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  gpsBtn: {
    backgroundColor: "#2563EB",
    padding: 13,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  gpsNote: { fontSize: 12, color: "#16A34A", marginTop: 6, fontWeight: "600" },
  submitBtn: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 24,
  },
  submitText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
});