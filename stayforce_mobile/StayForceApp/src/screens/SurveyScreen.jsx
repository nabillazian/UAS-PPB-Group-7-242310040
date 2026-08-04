import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  RefreshControl,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Slider from "@react-native-community/slider";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Logo from "../../assets/Foto/logo sf no teks.png";

const BASE_URL = "http://192.168.136.97:5000/api";

const RadioOption = ({ label, selected, onSelect }) => (
  <TouchableOpacity style={styles.radioRow} onPress={() => onSelect(label)}>
    <View style={[styles.radioCircle, selected && styles.radioSelected]} />
    <Text style={styles.radioLabel}>{label}</Text>
  </TouchableOpacity>
);

export default function SurveyScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(false);
  const [employeeId, setEmployeeId] = useState(null);

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const loadEmployeeId = async () => {
      try {
        const stored = await AsyncStorage.getItem("userData");
        if (stored) {
          const parsed = JSON.parse(stored);
          setEmployeeId(parsed.employeeId);
          console.log("📱 Employee ID:", parsed.employeeId);
        }
      } catch (error) {
        console.error("Gagal load employeeId:", error);
      }
    };
    loadEmployeeId();
    fetchQuestions();
  }, []);

  // 🔥 FETCH QUESTIONS DENGAN TOKEN
  const fetchQuestions = async () => {
    try {
      // 🔥 AMBIL TOKEN
      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/questionnaires`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // 🔥 TAMBAHKAN INI
        },
      });

      const result = await response.json();
      if (result.success) {
        const activeQuestions = result.data.filter((q) => q.is_active === 1);
        setQuestions(activeQuestions);
        console.log("📋 Pertanyaan aktif:", activeQuestions.length);
      } else {
        console.error("❌ Gagal fetch:", result.message);
      }
    } catch (error) {
      console.error("Gagal fetch pertanyaan:", error);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchQuestions();
    setRefreshing(false);
  };

  const filterNumber = (text) => text.replace(/[^0-9.]/g, "");

  const handleSubmit = async () => {
    for (const q of questions) {
      if (!answers[q.question_id] || answers[q.question_id].trim() === "") {
        Alert.alert("Error", `Harap jawab pertanyaan: "${q.question_text}"`);
        return;
      }
    }

    if (!employeeId) {
      Alert.alert("Error", "Data karyawan tidak ditemukan.");
      return;
    }

    setLoading(true);

    const payload = {
      employee_id: employeeId,
      answers: questions.map((q) => ({
        question_id: q.question_id,
        answer: answers[q.question_id],
        input_type: q.input_type,
      })),
    };

    console.log("📤 Mengirim payload:", payload);

    try {
      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/survey/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.success) {
        navigation.navigate("Result", { prediction: result.data });
      } else {
        Alert.alert("Gagal", result.message || "Terjadi kesalahan");
      }
    } catch (error) {
      console.error("❌ Error:", error);
      Alert.alert("Koneksi Gagal", "Pastikan backend berjalan dan IP benar.");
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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Image source={Logo} style={styles.logo} />
            <Text style={styles.appName}>StayForce</Text>
          </View>
          <Text style={styles.title}>Kuesioner Burnout</Text>
          <Text style={styles.desc}>
            Isi data berikut untuk analisis risiko.
          </Text>
        </View>

        {loadingQuestions ? (
          <View style={styles.section}>
            <Text style={styles.label}>Memuat pertanyaan...</Text>
          </View>
        ) : questions.length === 0 ? (
          <View style={styles.section}>
            <Text style={styles.label}>Belum ada pertanyaan. Hubungi HR.</Text>
          </View>
        ) : (
          questions.map((q) => (
            <View key={q.question_id} style={styles.section}>
              <Text style={styles.label}>{q.question_text}</Text>

              {q.input_type === "Tekst Terbuka" && (
                <TextInput
                  style={[styles.input, { minHeight: 60 }]}
                  multiline
                  placeholder="Tulis jawaban Anda..."
                  value={answers[q.question_id] || ""}
                  onChangeText={(text) =>
                    setAnswers((prev) => ({ ...prev, [q.question_id]: text }))
                  }
                />
              )}

              {q.input_type === "Skala 1-10" && (
                <View>
                  <View style={styles.sliderContainer}>
                    <Text style={styles.sliderLabel}>1</Text>
                    <Slider
                      style={styles.slider}
                      minimumValue={1}
                      maximumValue={10}
                      step={1}
                      value={parseInt(answers[q.question_id]) || 5}
                      onValueChange={(val) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.question_id]: String(val),
                        }))
                      }
                      minimumTrackTintColor="#1a3a5c"
                      maximumTrackTintColor="#e0e6ed"
                      thumbTintColor="#1a3a5c"
                    />
                    <Text style={styles.sliderLabel}>10</Text>
                  </View>
                  <Text style={styles.sliderValue}>
                    Nilai: {answers[q.question_id] || 5}
                  </Text>
                </View>
              )}

              {q.input_type === "Pilihan Ganda" &&
                ["Sangat Setuju", "Cukup", "Tidak Setuju"].map((opt) => (
                  <RadioOption
                    key={opt}
                    label={opt}
                    selected={answers[q.question_id] === opt}
                    onSelect={() =>
                      setAnswers((prev) => ({ ...prev, [q.question_id]: opt }))
                    }
                  />
                ))}

              {q.input_type === "Input Angka" && (
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="Masukkan angka..."
                  value={answers[q.question_id] || ""}
                  onChangeText={(text) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [q.question_id]: filterNumber(text),
                    }))
                  }
                />
              )}
            </View>
          ))
        )}

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? "Mengirim..." : "Kirim"}
          </Text>
        </TouchableOpacity>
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
  desc: { fontSize: 14, color: "#5a6e7c", marginTop: 4 },
  section: {
    backgroundColor: "#f8faff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e8edf5",
  },
  label: { fontSize: 16, fontWeight: "600", color: "#1a3a5c", marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#e0e6ed",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#ffffff",
  },
  radioRow: { flexDirection: "row", alignItems: "center", marginVertical: 6 },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#1a3a5c",
    marginRight: 12,
  },
  radioSelected: { backgroundColor: "#1a3a5c" },
  radioLabel: { fontSize: 16, color: "#2c3e50" },
  sliderContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  slider: { flex: 1, height: 40, marginHorizontal: 10 },
  sliderLabel: { fontSize: 14, color: "#5a6e7c" },
  sliderValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a3a5c",
    textAlign: "center",
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: "#1a3a5c",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  submitButtonDisabled: {
    backgroundColor: "#7f8c8d",
    opacity: 0.7,
  },
  submitButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
