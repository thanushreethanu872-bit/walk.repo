import { StyleSheet, Switch, Text, View } from "react-native";

type LiveShareToggleProps = {
  enabled: boolean;
  onToggle: (value: boolean) => void;
  error?: string | null;
};

const LiveShareToggle = ({ enabled, onToggle, error }: LiveShareToggleProps) => (
  <View style={styles.wrapper}>
    <View>
      <Text style={styles.title}>Live Share</Text>
      <Text style={styles.subtitle}>
        Keep trusted contacts updated with your current location.
      </Text>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
    <Switch
      value={enabled}
      onValueChange={onToggle}
      thumbColor={enabled ? "#fff" : "#f4f4f4"}
      trackColor={{ true: "#34c759", false: "#d0d5dd" }}
    />
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "white",
    borderRadius: 16,
    gap: 12,
  },
  title: {
    fontWeight: "600",
    fontSize: 16,
  },
  subtitle: {
    color: "#475467",
    fontSize: 13,
  },
  error: {
    color: "#b42318",
  },
});

export default LiveShareToggle;


