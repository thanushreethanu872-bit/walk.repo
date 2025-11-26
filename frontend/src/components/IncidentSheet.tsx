import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LatLng, IncidentCategory } from "../types/route";
import { submitIncident } from "../services/incidents";

const categories: { label: string; value: IncidentCategory }[] = [
  { label: "Suspicious Activity", value: "suspicious_activity" },
  { label: "Medical", value: "medical" },
  { label: "Harassment", value: "harassment" },
  { label: "Roadblock", value: "roadblock" },
  { label: "Other", value: "other" },
];

type IncidentSheetProps = {
  visible: boolean;
  onClose: () => void;
  userLocation: LatLng | null;
};

const IncidentSheet = ({
  visible,
  onClose,
  userLocation,
}: IncidentSheetProps) => {
  const [category, setCategory] = useState<IncidentCategory>("suspicious_activity");
  const [details, setDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!userLocation) {
      setError("Location unavailable");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await submitIncident({
        category,
        description: details,
        location: userLocation,
      });
      onClose();
      setDetails("");
      setCategory("suspicious_activity");
    } catch (err) {
      console.error("Incident submission failed", err);
      setError("Unable to send report. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Report an Incident</Text>
          <View style={styles.categoryRow}>
            {categories.map((item) => (
              <Pressable
                key={item.value}
                style={[
                  styles.categoryChip,
                  item.value === category && styles.categoryChipActive,
                ]}
                onPress={() => setCategory(item.value)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    item.value === category && styles.categoryTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={styles.textArea}
            placeholder="Add details"
            multiline
            value={details}
            onChangeText={setDetails}
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <Pressable style={styles.submitBtn} onPress={submit} disabled={isSubmitting}>
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitText}>Send Alert</Text>
            )}
          </Pressable>
          <Pressable style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "white",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: "#f2f4f7",
  },
  categoryChipActive: {
    backgroundColor: "#1f6feb",
  },
  categoryText: {
    color: "#0f172a",
    fontWeight: "500",
  },
  categoryTextActive: {
    color: "white",
  },
  textArea: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: "#d0d5dd",
    borderRadius: 16,
    padding: 16,
    textAlignVertical: "top",
  },
  submitBtn: {
    backgroundColor: "#d50000",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  submitText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
  cancelBtn: {
    paddingVertical: 10,
    alignItems: "center",
  },
  cancelText: {
    color: "#1f6feb",
    fontWeight: "600",
  },
  error: {
    color: "#b42318",
  },
});

export default IncidentSheet;


