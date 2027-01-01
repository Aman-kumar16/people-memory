import React, { ReactNode } from "react";
import {
  Alert,
  Pressable,
  Text,
  TextInput,
  TextInputProps,
  View,
  ScrollView,
  StyleSheet,
  Image,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Person } from "./store";
export const green = "#384911",
  paper = "#faf9f5",
  ink = "#24251e",
  pink = "#fcecf0";
export const s = StyleSheet.create({
  title: {
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    fontSize: 29,
    color: ink,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 21,
    gap: 10,
    boxShadow: "0px 3px 14px rgba(67,54,30,0.055)",
  },
  body: { color: ink, fontSize: 16, lineHeight: 23 },
  muted: { fontSize: 14, color: "#626358", lineHeight: 20 },
  strong: { color: ink, fontSize: 17, fontWeight: "600" },
  meta: {
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    fontSize: 12,
    color: green,
  },
  chip: {
    backgroundColor: pink,
    color: "#762e46",
    fontSize: 13,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    overflow: "hidden",
  },
  section: { fontSize: 15, color: green, fontWeight: "600", marginTop: 10 },
});
export function Page({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: paper }}
      contentContainerStyle={{
        padding: 18,
        gap: 13,
        paddingBottom: bottom + 44,
        maxWidth: 680,
        width: "100%",
        alignSelf: "center",
      }}
    >
      {children}
    </ScrollView>
  );
}
export function Button({
  title,
  onPress,
  mode = "plain",
  selected,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  selected?: boolean;
  mode?: "plain" | "main" | "danger";
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled, selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: pressed || disabled ? 0.55 : 1,
        backgroundColor:
          mode === "main" ? green : mode === "danger" ? "#ffdfdb" : "#efefe8",
        paddingHorizontal: 15,
        paddingVertical: 11,
        minHeight: 44,
        justifyContent: "center",
        borderRadius: 26,
        maxWidth: "100%",
      })}
    >
      <Text
        style={{
          textAlign: "center",
          fontWeight: "600",
          fontSize: 15,
          color:
            mode === "main" ? "white" : mode === "danger" ? "#952324" : green,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Field({
  label,
  hint,
  ...props
}: TextInputProps & { label?: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      {label && <Text style={s.muted}>{label}</Text>}
      {hint && <Text style={s.body}>{hint}</Text>}
      <TextInput
        accessibilityLabel={label || props.placeholder}
        placeholderTextColor="#707265"
        selectionColor={green}
        clearButtonMode="while-editing"
        style={{
          backgroundColor: "white",
          minHeight: props.multiline ? 132 : 48,
          borderRadius: 17,
          paddingHorizontal: 15,
          paddingVertical: 12,
          textAlignVertical: props.multiline ? "top" : "center",
          fontSize: 16,
          color: ink,
          borderColor: "#efeee8",
          borderWidth: 1,
        }}
        {...props}
      />
    </View>
  );
}
export function Avatar({
  p,
  size = 46,
}: {
  p: Pick<Person, "name" | "photo">;
  size?: number;
}) {
  const style = { height: size, width: size, borderRadius: size / 2 };
  return p.photo ? (
    <Image
      style={style}
      source={{ uri: "data:image/jpeg;base64," + p.photo }}
    />
  ) : (
    <View
      style={{
        ...style,
        backgroundColor: "#edf0df",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={[s.title, { fontSize: size * 0.39, color: green }]}>
        {p.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((x) => Array.from(x)[0])
          .join("")
          .toUpperCase() || "+"}
      </Text>
    </View>
  );
}
export function confirm(
  message: string,
  perform: () => void,
  title = "Delete",
) {
  Alert.alert(title + "?", message, [
    { text: "Cancel", style: "cancel" },
    { text: title, style: "destructive", onPress: perform },
  ]);
}
export function Chips({
  items,
  selected,
  toggle,
}: {
  items: { id: number; name: string }[];
  selected: number[];
  toggle: (id: number) => void;
}) {
  return (
    <View style={s.wrap}>
      {items.map((t) => (
        <Button
          key={t.id}
          title={t.name}
          selected={selected.includes(t.id)}
          mode={selected.includes(t.id) ? "main" : "plain"}
          onPress={() => toggle(t.id)}
        />
      ))}
    </View>
  );
}
