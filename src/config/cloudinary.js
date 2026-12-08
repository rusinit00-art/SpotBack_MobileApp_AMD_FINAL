const CLOUD_NAME = "a1skfg6v";
const UPLOAD_PRESET = "Spotback_preset";

export const uploadImageToCloudinary = async (imageBase64) => {
  if (!imageBase64) return null;

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        file: `data:image/jpeg;base64,${imageBase64}`,
        upload_preset: UPLOAD_PRESET,
      }),
    }
  );

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error?.message || "Image upload failed");
  }
  return result.secure_url;
};