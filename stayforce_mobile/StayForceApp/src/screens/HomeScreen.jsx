import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Logo from "../../assets/Foto/logo sf no teks.png";
import TerimakasihImage from "../../assets/Foto/terimakasih2.png";

const BASE_URL = "http://192.168.136.97:5000/api";

export default function HomeScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [userName, setUserName] = useState("");
  const [employeeId, setEmployeeId] = useState(null);
  const [surveyStatus, setSurveyStatus] = useState({
    sudahMengisi: false,
    lastSurveyDate: null,
    nextAllowedDate: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const stored = await AsyncStorage.getItem("userData");
        if (stored) {
          const parsed = JSON.parse(stored);
          setUserName(parsed.name || parsed.username);
          setEmployeeId(parsed.employeeId);
          console.log("📱 Home: user =", parsed);
        }
      } catch (error) {
        console.error("Gagal load user data:", error);
      }
    };
    loadUserData();
  }, []);

  useEffect(() => {
    if (employeeId) {
      checkSurveyStatus();
    }
  }, [employeeId]);

  const checkSurveyStatus = async () => {
    try {
      // 🔥 AMBIL TOKEN
      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/survey/status/${employeeId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // 🔥 TAMBAHKAN INI
        },
      });
      const result = await response.json();
      if (result.success) {
        setSurveyStatus({
          sudahMengisi: result.sudahMengisi,
          lastSurveyDate: result.lastSurveyDate,
          nextAllowedDate: result.nextAllowedDate,
        });
        console.log("📋 Status survei:", result);
      }
    } catch (error) {
      console.error("Error check survey status:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSurveyPress = () => {
    if (surveyStatus.sudahMengisi) {
      Alert.alert(
        "Sudah Mengisi",
        `Anda sudah mengisi kuisioner bulan ini.\nAnda bisa mengisi lagi pada tanggal ${surveyStatus.nextAllowedDate || "bulan depan"}.`,
      );
      return;
    }
    navigation.navigate("Survey");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const months = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];
    const parts = dateStr.split("-");
    const year = parts[0];
    const month = months[parseInt(parts[1]) - 1];
    const day = parts[2];
    return `${day} ${month} ${year}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Image source={Logo} style={styles.logo} />
            <Text style={styles.appName}>StayForce</Text>
          </View>
          <Text style={styles.greeting}>Halo, {userName || "Karyawan"}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardIconContainer}>
            {surveyStatus.sudahMengisi ? (
              <Image
                source={TerimakasihImage}
                style={styles.cardImage}
                resizeMode="contain"
              />
            ) : (
              <Text style={styles.cardIcon}>📋</Text>
            )}
          </View>
          <Text style={styles.cardTitle}>
            {surveyStatus.sudahMengisi
              ? "Kuesioner Bulan Ini Selesai"
              : "Kuesioner Bulan Ini"}
          </Text>
          <Text style={styles.cardSubtitle}>
            {surveyStatus.sudahMengisi
              ? "Terima kasih telah mengisi kuesioner bulan ini"
              : "Silakan isi kuesioner untuk analisis risiko Anda"}
          </Text>
          <TouchableOpacity
            style={[
              styles.surveyButton,
              surveyStatus.sudahMengisi && styles.surveyButtonDisabled,
            ]}
            onPress={handleSurveyPress}
            disabled={surveyStatus.sudahMengisi}
            activeOpacity={0.8}
          >
            <Text style={styles.surveyButtonText}>
              {surveyStatus.sudahMengisi ? "Sudah Diisi" : "Mulai Isi"}
            </Text>
          </TouchableOpacity>
        </View>

        {!loading && (
          <View
            style={[
              styles.statusBadge,
              surveyStatus.sudahMengisi
                ? styles.statusBadgeSuccess
                : styles.statusBadgeWarning,
            ]}
          >
            <Text style={styles.statusIcon}>
              {surveyStatus.sudahMengisi ? "✅" : "⏳"}
            </Text>
            <View style={styles.statusTextContainer}>
              <Text style={styles.statusTitle}>
                {surveyStatus.sudahMengisi
                  ? "Kuesioner Bulan Ini Telah Diisi"
                  : "Kuesioner Bulan Ini Belum Diisi"}
              </Text>
              {surveyStatus.sudahMengisi && (
                <Text style={styles.statusDetail}>
                  📅 Bisa mengisi lagi:{" "}
                  {formatDate(surveyStatus.nextAllowedDate)}
                </Text>
              )}
              {!surveyStatus.sudahMengisi && (
                <Text style={styles.statusDetail}>
                  📝 Segera isi untuk mengetahui risiko Anda
                </Text>
              )}
            </View>
          </View>
        )}

        {/* <View style={styles.quoteContainer}>
          <Text style={styles.quote}>
            "Jangan Berkembang Biak, Sebelum Berkembang Baik."
          </Text>
          <Text style={styles.quoteAuthor}>— Martin Kasep</Text>
        </View> */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8faff",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    marginBottom: 28,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  logo: {
    width: 50,
    height: 50,
    marginRight: 0,
    resizeMode: "contain",
  },
  appName: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1a3a5c",
    letterSpacing: 0.5,
  },
  greeting: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1a3a5c",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#1a3a5c",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#e8edf5",
    alignItems: "center",
  },
  cardIconContainer: {
    width: 80,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  cardIcon: {
    fontSize: 36,
  },
  cardImage: {
    width: 70,
    height: 70,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a3a5c",
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#5a6e7c",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },
  surveyButton: {
    backgroundColor: "#1a3a5c",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 30,
    width: "100%",
    alignItems: "center",
    shadowColor: "#1a3a5c",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  surveyButtonDisabled: {
    backgroundColor: "#b0c4d9",
    shadowOpacity: 0,
    elevation: 0,
  },
  surveyButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  statusBadgeSuccess: {
    backgroundColor: "#e8f5e9",
    borderColor: "#a5d6a7",
  },
  statusBadgeWarning: {
    backgroundColor: "#fff3e0",
    borderColor: "#ffcc80",
  },
  statusIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a3a5c",
    marginBottom: 2,
  },
  statusDetail: {
    fontSize: 13,
    color: "#5a6e7c",
    lineHeight: 18,
  },
  quoteContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e8edf5",
    shadowColor: "#1a3a5c",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    alignItems: "center",
  },
  quote: {
    fontSize: 15,
    fontStyle: "italic",
    color: "#2c3e50",
    textAlign: "center",
    lineHeight: 22,
  },
  quoteAuthor: {
    fontSize: 13,
    color: "#7f8c8d",
    textAlign: "center",
    marginTop: 6,
  },
});
