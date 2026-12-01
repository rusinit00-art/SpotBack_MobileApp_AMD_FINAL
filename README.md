# SpotBack – Geo-Location Based Lost & Found Management System

Module:ITS 2127 – Advanced Mobile Developer (AMD)
Framework:React Native (Expo)
Repository: https://github.com/rusinit00-art/SpotBack_MobileApp_AMD_FINAL

## Overview
SpotBack is a cross-platform mobile application built with React Native (Expo) to help campus and local communities report, search, and recover lost and found belongings. Users can post lost or found items with photos, GPS locations, and ownership verification questions in one real-time platform.

## Key Features
- **User Authentication:** Secure registration and login using Firebase Authentication with user profiles stored in Cloud Firestore.
- **Full CRUD Operations:** Create, Read, Update, and Delete lost and found item posts.
- **Search & Filtering:** Filter items by status (All, Lost, Found), category (Electronics, Wallet/ID, Keys, Bags, Other), and keyword search.
- **Camera & Image Upload:** Capture photos or select from gallery using `expo-image-picker` and upload to Cloudinary.
- **GPS Location Tagging:** Automatically capture GPS coordinates and readable location names using `expo-location` with Google Maps viewing.
- **Smart Match Suggestions:** Suggests active opposite-type items in the same category.
- **Ownership Verification & Security:** Optional verification question and owner-only Edit, Delete, and Mark as Resolved controls.
- **Direct Contact:** One-tap phone call and WhatsApp contact actions.

## Tech Stack
- **Frontend:** React Native (Expo)
- **Navigation:** React Navigation (Native Stack & Bottom Tabs)
- **State Management:** Zustand
- **Backend / Database:** Firebase Authentication & Cloud Firestore
- **Image Storage:** Cloudinary (Unsigned Upload)
- **Native APIs:** `expo-image-picker`, `expo-location`, `Linking`

## Setup & Run Instructions
1. Clone the repository from GitHub (`git clone https://github.com/rusinit00-art/SpotBack_MobileApp_AMD_FINAL.git`).
2. Open the project folder and run `npm install`.
3. Add your Firebase Web SDK credentials inside `src/config/firebase.js` (enable Email/Password Auth and Cloud Firestore).
4. Add your Cloudinary Cloud Name and Unsigned Upload Preset inside `src/config/cloudinary.js`.
5. Run `npx expo start` and scan the QR code using the Expo Go app on Android or iOS.
