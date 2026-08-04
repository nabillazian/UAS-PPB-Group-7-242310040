import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  useWindowDimensions,
  Image,
  ScrollView,
  ActivityIndicator,
  Modal,
  TextInput,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";

const BASE_URL = "http://192.168.136.97:5000/api";
const BASE_URL_WITHOUT_API = BASE_URL.replace("/api", "");

import Logo from "../../assets/Foto/logo sf no teks.png";

export default function ProfileScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [user, setUser] = useState({
    name: "Karyawan",
    position: "-",
    division: "-",
    profilePicture: null,
    employeeId: null,
  });
  const [uploading, setUploading] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const avatarSize = Math.min(width * 0.25, 120);
  const cardPadding = height > 700 ? 32 : 20;
  const fontSizeName = width > 400 ? 22 : 18;
  const fontSizePosition = width > 400 ? 16 : 14;

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const stored = await AsyncStorage.getItem("userData");
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser({
          name: parsed.name || "Karyawan",
          position: parsed.position || "-",
          division: parsed.division || "-",
          profilePicture: parsed.profile_picture || null,
          employeeId: parsed.employeeId || parsed.userId,
        });
        console.log("📸 Loaded profile picture:", parsed.profile_picture);
      }
    } catch (error) {
      console.error("Gagal load profile:", error);
    }
  };

  // ===== GET IMAGE URL DENGAN CACHE BUSTER =====
  const getImageUrl = (path) => {
    if (!path) return null;
    let baseUrl = "";
    if (path.startsWith("http")) {
      baseUrl = path;
    } else if (path.startsWith("/")) {
      baseUrl = `${BASE_URL_WITHOUT_API}${path}`;
    } else {
      baseUrl = `${BASE_URL_WITHOUT_API}/uploads/profile/${path}`;
    }
    const timestamp = new Date().getTime();
    return `${baseUrl}?t=${timestamp}`;
  };

  const handleAvatarPress = () => {
    if (user.profilePicture) {
      const imageUrl = getImageUrl(user.profilePicture);
      setPreviewImage(imageUrl);
      setPreviewVisible(true);
    } else {
      Alert.alert("Info", "Belum ada foto profil.");
    }
  };

  const pickImage = () => {
    Alert.alert(
      "Change Profile Picture",
      "Select image source",
      [
        { text: "Kamera", onPress: openCamera },
        { text: "Galeri", onPress: openGallery },
        { text: "Batal", style: "cancel" },
      ],
      { cancelable: true },
    );
  };

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Izin ditolak",
        "Kami memerlukan akses kamera untuk mengambil foto.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      uploadProfilePicture(result.assets[0].uri);
    }
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Izin ditolak",
        "Kami memerlukan akses galeri untuk memilih foto.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      uploadProfilePicture(result.assets[0].uri);
    }
  };

  // ===== UPLOAD FOTO =====
  const uploadProfilePicture = async (imageUri) => {
    setUploading(true);

    const token = await AsyncStorage.getItem("token");

    let employeeId = user.employeeId;
    if (!employeeId) {
      try {
        const stored = await AsyncStorage.getItem("userData");
        if (stored) {
          const parsed = JSON.parse(stored);
          employeeId = parsed.employeeId;
        }
      } catch (error) {
        console.error("Gagal dapat employeeId:", error);
      }
    }

    if (!employeeId) {
      Alert.alert("Error", "Data karyawan tidak ditemukan.");
      setUploading(false);
      return;
    }

    const formData = new FormData();
    const uriParts = imageUri.split(".");
    const fileType = uriParts[uriParts.length - 1];
    const fileName = `profile_${employeeId}.${fileType}`;

    formData.append("profile_picture", {
      uri: imageUri,
      name: fileName,
      type: `image/${fileType}`,
    });

    try {
      const response = await fetch(
        `${BASE_URL}/employees/${employeeId}/upload`,
        {
          method: "POST",
          body: formData,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();
      console.log("📤 Upload response:", result);

      if (result.success) {
        Alert.alert("Berhasil", "Foto profil berhasil diupdate!");

        const newProfilePic = result.profile_picture;

        const stored = await AsyncStorage.getItem("userData");
        if (stored) {
          const parsed = JSON.parse(stored);
          parsed.profile_picture = newProfilePic;
          await AsyncStorage.setItem("userData", JSON.stringify(parsed));
        }

        setUser((prev) => ({
          ...prev,
          profilePicture: newProfilePic,
        }));

        setPreviewVisible(false);
        await loadUser();
      } else {
        Alert.alert(
          "Gagal",
          result.message || "Terjadi kesalahan saat upload.",
        );
      }
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert(
        "Error",
        "Gagal terhubung ke server. Pastikan:\n" +
          "1. Laptop dan HP satu Wi-Fi\n" +
          "2. Backend berjalan (npm run dev)\n" +
          `3. IP di BASE_URL benar (${BASE_URL})`,
      );
    } finally {
      setUploading(false);
    }
  };

  // ===== GANTI PASSWORD (DIPERBAIKI) =====
  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Semua field password wajib diisi");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Password baru dan konfirmasi tidak cocok");
      return;
    }
    if (newPassword.length < 4) {
      Alert.alert("Error", "Password minimal 4 karakter");
      return;
    }

    setChangingPassword(true);

    try {
      // 🔥 Ambil token dari AsyncStorage
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert("Error", "Token tidak ditemukan. Silakan login ulang.");
        setChangingPassword(false);
        return;
      }

      const response = await fetch(`${BASE_URL}/profile/${user.employeeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          // 🔥 TAMBAHKAN AUTHORIZATION HEADER
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: oldPassword,
          newPassword: newPassword,
        }),
      });

      const result = await response.json();

      if (result.success) {
        Alert.alert("Berhasil", "Password berhasil diubah!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowPasswordModal(false);
      } else {
        Alert.alert("Gagal", result.message || "Gagal mengubah password");
      }
    } catch (error) {
      console.error("Error change password:", error);
      Alert.alert(
        "Error",
        "Gagal terhubung ke server. Pastikan:\n" +
          "1. Laptop dan HP satu Wi-Fi\n" +
          "2. Backend berjalan (npm run dev)\n" +
          `3. IP di BASE_URL benar (${BASE_URL})`,
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Anda yakin ingin keluar?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Keluar",
        style: "destructive",
        onPress: async () => {
          try {
            await AsyncStorage.removeItem("userData");
            await AsyncStorage.removeItem("token");
            console.log("✅ Data user dan token berhasil dihapus");
            setTimeout(() => {
              navigation.replace("Login");
            }, 100);
          } catch (error) {
            console.error("❌ Gagal logout:", error);
            Alert.alert("Error", "Gagal logout. Coba lagi.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 20 },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Image source={Logo} style={styles.logo} />
            <Text style={styles.appName}>StayForce</Text>
          </View>
        </View>

        <View style={[styles.profileCard, { padding: cardPadding }]}>
          <TouchableOpacity
            style={[
              styles.avatarContainer,
              {
                width: avatarSize,
                height: avatarSize,
                borderRadius: avatarSize / 2,
              },
            ]}
            onPress={handleAvatarPress}
            activeOpacity={0.8}
          >
            {user.profilePicture ? (
              <Image
                key={user.profilePicture}
                source={{ uri: getImageUrl(user.profilePicture) }}
                style={{
                  width: avatarSize,
                  height: avatarSize,
                  borderRadius: avatarSize / 2,
                }}
              />
            ) : (
              <Text style={[styles.avatar, { fontSize: avatarSize * 0.5 }]}>
                👤
              </Text>
            )}
            {uploading && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator size="small" color="#ffffff" />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={pickImage} disabled={uploading}>
            <Text style={styles.changePhotoText}>
              {uploading ? "Mengupload..." : "Change Profile Picture"}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.name, { fontSize: fontSizeName }]}>
            {user.name}
          </Text>
          <Text style={[styles.position, { fontSize: fontSizePosition }]}>
            {user.position} - {user.division}
          </Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.changePasswordButton]}
              onPress={() => setShowPasswordModal(true)}
            >
              <Text style={styles.buttonText}>Change Password</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.logoutButton]}
              onPress={handleLogout}
            >
              <Text style={styles.buttonText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* MODAL PREVIEW FOTO */}
      <Modal
        visible={previewVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setPreviewVisible(false)}
      >
        <TouchableOpacity
          style={styles.previewOverlay}
          activeOpacity={1}
          onPress={() => setPreviewVisible(false)}
        >
          {previewImage && (
            <Image
              source={{ uri: previewImage }}
              style={styles.previewImage}
              resizeMode="contain"
            />
          )}
          <TouchableOpacity
            style={styles.closePreviewBtn}
            onPress={() => setPreviewVisible(false)}
          >
            <Text style={styles.closePreviewText}>✕</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* MODAL GANTI PASSWORD */}
      <Modal
        visible={showPasswordModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Ganti Password</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Password Lama"
              secureTextEntry
              value={oldPassword}
              onChangeText={setOldPassword}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Password Baru (min 4 karakter)"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Konfirmasi Password Baru"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setShowPasswordModal(false)}
              >
                <Text style={styles.modalButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalSaveButton]}
                onPress={handleChangePassword}
                disabled={changingPassword}
              >
                <Text style={styles.modalButtonText}>
                  {changingPassword ? "Menyimpan..." : "Simpan"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: { marginBottom: 24 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  logo: {
    width: 60,
    height: 60,
    marginRight: 1,
    resizeMode: "contain",
  },
  appName: { fontSize: 28, fontWeight: "800", color: "#1a3a5c" },
  profileCard: {
    backgroundColor: "#f8faff",
    borderRadius: 32,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e8edf5",
  },
  avatarContainer: {
    backgroundColor: "#e8edf5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    overflow: "hidden",
    position: "relative",
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 999,
  },
  avatar: {},
  changePhotoText: {
    color: "#1a3a5c",
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 16,
    textDecorationLine: "underline",
  },
  name: {
    fontWeight: "700",
    color: "#1a3a5c",
    marginBottom: 4,
  },
  position: {
    color: "#5a6e7c",
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    flex: 1,
    alignItems: "center",
    marginHorizontal: 4,
    maxWidth: 200,
  },
  changePasswordButton: {
    backgroundColor: "#1a3a5c",
    marginBottom: 16,
    maxWidth: 200,
  },
  logoutButton: {
    backgroundColor: "#c0392b",
    marginBottom: 16,
    maxWidth: 200,
  },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },

  previewOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  previewImage: {
    width: "90%",
    height: "80%",
    borderRadius: 16,
  },
  closePreviewBtn: {
    position: "absolute",
    top: 40,
    right: 20,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 30,
    padding: 10,
    zIndex: 10,
  },
  closePreviewText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,
    width: "85%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a3a5c",
    textAlign: "center",
    marginBottom: 20,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#e0e6ed",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 14,
    backgroundColor: "#f8faff",
  },
  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 6,
  },
  modalCancelButton: {
    backgroundColor: "#1a3a5c",
  },
  modalSaveButton: {
    backgroundColor: "#1a3a5c",
  },
  modalButtonText: {
    fontWeight: "600",
    fontSize: 16,
    color: "#fff",
  },
});
