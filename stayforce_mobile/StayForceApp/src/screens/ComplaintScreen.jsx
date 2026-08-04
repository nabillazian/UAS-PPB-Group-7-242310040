import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  Image,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Logo from "../../assets/Foto/logo sf no teks.png";

const BASE_URL = "http://192.168.136.97:5000/api";

export default function ComplaintScreen() {
  const insets = useSafeAreaInsets();

  const [description, setDescription] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [employeeId, setEmployeeId] = useState(null);

  useEffect(() => {
    const loadEmployeeId = async () => {
      try {
        const stored = await AsyncStorage.getItem("userData");
        if (stored) {
          const parsed = JSON.parse(stored);
          setEmployeeId(parsed.employeeId);
          console.log(
            "📱 Employee ID dari storage (Complaint):",
            parsed.employeeId,
          );
        }
      } catch (error) {
        console.error("Gagal load employeeId:", error);
      }
    };
    loadEmployeeId();
  }, []);

  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert("Kolom Pengaduan belum diisi", "Harap isi kolom Pengaduan.");
      return;
    }

    if (!employeeId) {
      Alert.alert(
        "Kolom Pengaduan belum diisi",
        "Data karyawan tidak ditemukan. Silakan login ulang.",
      );
      return;
    }

    setLoading(true);

    const payload = {
      employee_id: employeeId,
      description: description.trim(),
      is_anonymous: anonymous,
    };

    console.log("📤 Mengirim pengaduan:", payload);

    try {
      // 🔥 AMBIL TOKEN
      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/complaints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // 🔥 TAMBAHKAN INI
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.success) {
        Alert.alert("Berhasil", "Pengaduan Anda telah terkirim!");
        setDescription("");
        setAnonymous(false);
      } else {
        Alert.alert("Gagal", result.message || "Terjadi kesalahan");
      }
    } catch (error) {
      console.error("❌ Error kirim pengaduan:", error);
      Alert.alert(
        "Koneksi Gagal",
        "Tidak dapat terhubung ke server. Pastikan backend berjalan.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollView,
          { paddingBottom: insets.bottom + 20 },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Image source={Logo} style={styles.logo} />
            <Text style={styles.appName}>StayForce</Text>
          </View>
          <Text style={styles.title}>Kesejahteraan Anda Penting</Text>
          <Text style={styles.desc}>
            Suara Anda membantu kami menciptakan lingkungan kerja yang lebih
            aman dan nyaman. Sampaikan keluhan atau saran Anda di bawah ini.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Pengaduan</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={6}
            placeholder="Tulis di sini..."
            placeholderTextColor="#aaa"
            value={description}
            onChangeText={setDescription}
          />

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Kirim secara Anonim</Text>
            <Switch
              value={anonymous}
              onValueChange={setAnonymous}
              trackColor={{ false: "#ddd", true: "#1a3a5c" }}
              thumbColor={anonymous ? "#fff" : "#f4f3f4"}
            />
          </View>
          <Text style={styles.anonymousNote}>
            Identitas Anda tidak akan diluncurkan kepada pihak manajemen jika
            opsi ini dipilih.
          </Text>

          <TouchableOpacity
            style={[
              styles.submitButton,
              loading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? "Mengirim..." : "Kirim Pengaduan"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ffffff" },
  scrollView: { padding: 24, paddingBottom: 40 },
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
  appName: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1a3a5c",
  },
  title: { fontSize: 22, fontWeight: "700", color: "#1a3a5c", marginTop: 4 },
  desc: { fontSize: 14, color: "#5a6e7c", lineHeight: 20, marginTop: 4 },
  card: {
    backgroundColor: "#f8faff",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e8edf5",
  },
  label: { fontSize: 16, fontWeight: "600", color: "#1a3a5c", marginBottom: 8 },
  textArea: {
    borderWidth: 1,
    borderColor: "#e0e6ed",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: "top",
    backgroundColor: "#ffffff",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 16,
  },
  switchLabel: { fontSize: 16, fontWeight: "500", color: "#1a3a5c" },
  anonymousNote: { fontSize: 13, color: "#7f8c8d", marginBottom: 16 },
  submitButton: {
    backgroundColor: "#1a3a5c",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#7f8c8d",
    opacity: 0.7,
  },
  submitButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
