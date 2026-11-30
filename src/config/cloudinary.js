const CLOUD_NAME = "a1skfg6v";
const UPLOAD_PRESET = "Spotback_preset";

export const uploadImageToCloudinary = async (imageUri) => {
  if (!imageUri) return null;

  const data = new FormData();
  data.append("file", {
    uri: imageUri,
    type: "image/jpeg",
    name: "spotback_item.jpg",
  });
  data.append("upload_preset", UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: data,
    }
  );

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error?.message || "Image upload failed");
  }
  return result.secure_url;
};