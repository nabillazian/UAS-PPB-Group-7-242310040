import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context"; // 🔥 TAMBAHKAN useSafeAreaInsets
import { useNavigation, useRoute } from "@react-navigation/native";

import Logo from "../../assets/Foto/logo sf no teks.png";
import TerimakasihImage from "../../assets/Foto/terimakasih.png";

const BASE_URL = "http://192.168.136.97:5000/api";

export default function ResultScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets(); //
  const { width, height } = useWindowDimensions();

  const imageSize = Math.min(Math.max(width * 0.6, 200), 500);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View
        style={[
          styles.container,
          { paddingBottom: insets.bottom + 20 }, // 🔥 Tambahkan bottom safe area
        ]}
      >
        {/* HEADER DENGAN LOGO + TEKS */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Image source={Logo} style={styles.logo} />
            <Text style={styles.appName}>StayForce</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Image
            source={TerimakasihImage}
            style={[styles.image, { width: imageSize, height: imageSize }]}
            resizeMode="contain"
          />

          <Text style={styles.title}>Terima Kasih!</Text>
          <Text style={styles.desc}>
            Masukan Anda sangat berharga bagi kami untuk menciptakan lingkungan
            kerja yang lebih baik.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate("Main")}
          >
            <Text style={styles.buttonText}>Beranda</Text>
          </TouchableOpacity>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoTitle}>Terkirim</Text>
              <Text style={styles.infoDesc}>Sesuai jadwal</Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    // paddingBottom akan di-set dinamis di komponen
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
  card: {
    backgroundColor: "#f8faff",
    borderRadius: 32,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e8edf5",
  },
  image: {
    marginBottom: 16,
  },
  title: { fontSize: 26, fontWeight: "700", color: "#1a3a5c", marginBottom: 8 },
  desc: {
    fontSize: 16,
    color: "#5a6e7c",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
  button: {
    backgroundColor: "#1a3a5c",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 24,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    borderTopWidth: 1,
    borderTopColor: "#e8edf5",
    paddingTop: 20,
  },
  infoItem: { alignItems: "center" },
  infoTitle: { fontSize: 16, fontWeight: "600", color: "#1a3a5c" },
  infoDesc: { fontSize: 13, color: "#7f8c8d", marginTop: 2 },
});
