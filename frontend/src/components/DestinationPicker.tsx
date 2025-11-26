import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import axios from "axios";
import { API_BASE_URL } from "../constants/config";
import { LatLng } from "../types/route";

type Suggestion = {
  id: string;
  label: string;
  position: LatLng;
};

type DestinationPickerProps = {
  onSelect: (coordinate: LatLng, label: string) => void;
};

const DestinationPicker = ({ onSelect }: DestinationPickerProps) => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const search = async (value: string) => {
    setQuery(value);
    if (value.length < 3) {
      setSuggestions([]);
      return;
    }
    setIsSearching(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/places/autocomplete`, {
        params: { q: value },
      });
      setSuggestions(response.data);
    } catch (err) {
      console.error("Search failed", err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Where are you going?</Text>
      <TextInput
        style={styles.input}
        placeholder="Search destination"
        value={query}
        onChangeText={search}
      />
      {isSearching && <ActivityIndicator />}
      {suggestions.map((item) => (
        <Pressable
          key={item.id}
          style={styles.suggestion}
          onPress={() => {
            setQuery(item.label);
            setSuggestions([]);
            onSelect(item.position, item.label);
          }}
        >
          <Text style={styles.suggestionText}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 16,
    gap: 8,
  },
  label: {
    fontWeight: "600",
    fontSize: 16,
  },
  input: {
    backgroundColor: "#f4f6fb",
    padding: 12,
    borderRadius: 12,
    fontSize: 16,
  },
  suggestion: {
    paddingVertical: 8,
  },
  suggestionText: {
    fontSize: 14,
  },
});

export default DestinationPicker;


