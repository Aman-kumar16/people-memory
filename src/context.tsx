import React, { createContext, useContext, useState, ReactNode } from "react";
import { Alert, Pressable, Text } from "react-native";
import { openDatabaseSync } from "expo-sqlite";
import { Store, Book, Person } from "./store";
import { pink, green } from "./ui";
const Context = createContext<{
  b: Book;
  store: Store;
  save: (action: () => void, after?: () => void) => void;
} | null>(null);
export function Data({ children }: { children: ReactNode }) {
  const [store] = useState(() => new Store(openDatabaseSync("memory.db")));
  const [b, set] = useState(() => store.read());
  function save(action: () => void, after?: () => void) {
    try {
      action();
      set(store.read());
    } catch {
      Alert.alert(
        "Could not save",
        "Check required fields, duplicate names and references in use.",
      );
      return;
    }
    after?.();
  }
  return (
    <Context.Provider value={{ b, store, save }}>{children}</Context.Provider>
  );
}
export function useBook() {
  return useContext(Context)!;
}
export function Star({ p }: { p: Person }) {
  const { store, save } = useBook();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={(p.star ? "Unstar " : "Star ") + p.name}
      onPress={() => save(() => store.star(p))}
      style={{
        width: 44,
        height: 44,
        borderRadius: 24,
        backgroundColor: p.star ? pink : "#f7f7f3",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ fontSize: 23, color: p.star ? "#a56208" : green }}>
        {p.star ? "★" : "☆"}
      </Text>
    </Pressable>
  );
}
