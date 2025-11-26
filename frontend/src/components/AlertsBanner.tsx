import { StyleSheet, Text, View } from "react-native";

type Alert = {
  id: string;
  title: string;
  message: string;
  severity: "info" | "warning" | "danger";
};

type AlertsBannerProps = {
  alerts: Alert[];
};

const severityColor: Record<Alert["severity"], string> = {
  info: "#0ba5ec",
  warning: "#f79009",
  danger: "#f04438",
};

const AlertsBanner = ({ alerts }: AlertsBannerProps) => {
  if (!alerts.length) return null;
  return (
    <View style={styles.wrapper}>
      {alerts.map((alert) => (
        <View
          key={alert.id}
          style={[styles.card, { borderLeftColor: severityColor[alert.severity] }]}
        >
          <Text style={styles.title}>{alert.title}</Text>
          <Text style={styles.message}>{alert.message}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
  },
  title: {
    fontWeight: "600",
    marginBottom: 4,
  },
  message: {
    color: "#475467",
  },
});

export default AlertsBanner;


