import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

let Ionicons;
try {
  Ionicons = require("@expo/vector-icons").Ionicons;
} catch (e) {
  Ionicons = null;
}

import Logo from "../../assets/Foto/logo sf no teks.png";

const BASE_URL = "http://192.168.136.97:5000/api";

export default function LoginScreen() {
  const navigation = useNavigation();
  const [nik, setNik] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!nik || !password) {
      Alert.alert("Peringatan", "NIK dan password harus diisi!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: nik, password: password }),
      });

      const data = await response.json();

      if (data.success) {
        // 🔥 SIMPAN TOKEN
        await AsyncStorage.setItem("token", data.token);

        const userData = {
          userId: data.user.userId,
          username: data.user.username,
          role: data.user.role,
          employeeId: data.user.employeeId,
          name: data.user.name || data.user.username,
          position: data.user.position || "",
          division: data.user.division || "",
          profile_picture: data.user.profile_picture || null,
        };
        await AsyncStorage.setItem("userData", JSON.stringify(userData));

        Alert.alert("Sukses", `Selamat datang ${userData.name}`);
        navigation.reset({
          index: 0,
          routes: [{ name: "Main" }],
        });
      } else {
        Alert.alert("Login Gagal", data.message || "NIK atau password salah");
      }
    } catch (error) {
      console.error("Error login:", error);
      Alert.alert(
        "Koneksi Gagal",
        "Tidak dapat terhubung ke server. Pastikan:\n" +
          "1. Laptop dan HP satu Wi-Fi\n" +
          "2. Backend sedang berjalan (npm run dev)\n" +
          "3. IP di BASE_URL sudah benar",
      );
    } finally {
      setLoading(false);
    }
  };

  const renderEyeIcon = () => {
    if (Ionicons) {
      return (
        <Ionicons
          name={showPassword ? "eye-off" : "eye"}
          size={24}
          color="#888"
        />
      );
    }
    return <Text style={{ fontSize: 22 }}>{showPassword ? "🙈" : "👁️"}</Text>;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.card}>
            <Image source={Logo} style={styles.logoImage} />
            <Text style={styles.logo}>StayForce</Text>
            <Text style={styles.subtitle}>Manajemen HR Proaktif</Text>
            <Text style={styles.welcome}>Selamat Datang</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>No. Pegawai</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: emp001"
                placeholderTextColor="#aaa"
                value={nik}
                onChangeText={setNik}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kata Sandi</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  placeholder="Masukkan kata sandi"
                  secureTextEntry={!showPassword}
                  placeholderTextColor="#aaa"
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                  activeOpacity={0.7}
                >
                  {renderEyeIcon()}
                </TouchableOpacity>
              </View>
            </View>

            {/* 🔥 BAGIAN "Lupa Kata Sandi?" SUDAH DIHAPUS */}

            <TouchableOpacity
              style={[
                styles.loginButton,
                loading && styles.loginButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginButtonText}>
                {loading ? "Memproses..." : "Masuk"}
              </Text>
            </TouchableOpacity>

            <Text style={styles.helpText}>
              No. Pegawai dan Kata Sandi diberikan oleh HRD. Jika belum
              memiliki, silakan hubungi HRD.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#ffffff" },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 32,
    padding: 32,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
    width: "100%",
  },
  logoImage: {
    width: 80,
    height: 80,
    marginBottom: 8,
    resizeMode: "contain",
    alignSelf: "center",
  },
  logo: { fontSize: 34, fontWeight: "800", color: "#1a3a5c", marginBottom: 2 },
  subtitle: { fontSize: 14, color: "#5a6e7c", marginBottom: 24 },
  welcome: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1a3a5c",
    marginBottom: 28,
  },
  inputGroup: { width: "100%", marginBottom: 18 },
  label: { fontSize: 16, fontWeight: "600", color: "#1a3a5c", marginBottom: 6 },
  input: {
    backgroundColor: "#f5f7fa",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e0e6ed",
    width: "100%",
  },
  passwordContainer: {
    position: "relative",
    width: "100%",
  },
  passwordInput: {
    paddingRight: 56,
  },
  eyeButton: {
    position: "absolute",
    right: 16,
    top: 14,
    padding: 0,
  },
  // 🔥 Style forgotPassword dan forgotText sudah dihapus
  loginButton: {
    backgroundColor: "#1a3a5c",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    shadowColor: "#1a3a5c",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  loginButtonDisabled: {
    backgroundColor: "#7f8c8d",
    opacity: 0.7,
  },
  loginButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  helpText: {
    textAlign: "center",
    color: "#7f8c8d",
    fontSize: 13,
    marginTop: 24,
  },
});
