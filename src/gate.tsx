import React, {
  createContext,
  ReactNode,
  useContext,
  useState,
  useEffect,
} from "react";
import { AppState, Alert, Modal, Text, View, Keyboard } from "react-native";
import * as Secure from "expo-secure-store";
import { Pin, attempt, pinRecord, pinDigits, pinSaltBytes } from "./security";
import { getRandomBytesAsync } from "expo-crypto";
import { Button, Field, s, paper } from "./ui";
const key = "people-memory.pin.v1";
const Access = createContext<{
  enabled: boolean;
  change: (old: string, pin: string) => Promise<boolean>;
  lock: () => void;
  clear: () => Promise<void>;
} | null>(null);
export function useAccess() {
  return useContext(Access)!;
}
function read(): Pin | null {
  const raw = Secure.getItem(key);
  return raw === null ? null : JSON.parse(raw);
}
export function Gate({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => !!read());
  const [locked, setLocked] = useState(enabled);
  const [mounted, setMounted] = useState(!enabled);
  const [input, setInput] = useState("");
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active" && enabled) {
        Keyboard.dismiss();
        setInput("");
        setLocked(true);
      }
    });
    return () => sub.remove();
  }, [enabled]);
  function write(r: Pin) {
    Secure.setItem(key, JSON.stringify(r), {
      keychainAccessible: Secure.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  function verify(code: string) {
    try {
      const r = read();
      if (!r) return !enabled;
      const now = Date.now();
      if (now < r.until) {
        Alert.alert(
          "Try again in " + Math.ceil((r.until - now) / 1000) + " seconds",
        );
        return false;
      }
      const { ok, next } = attempt(r, code, now);
      write(next);
      if (!ok) Alert.alert("Incorrect PIN");
      return ok;
    } catch {
      Alert.alert("Secure storage unavailable");
      return false;
    }
  }
  async function clear() {
    await Secure.deleteItemAsync(key);
    setEnabled(false);
    setLocked(false);
  }
  async function change(old: string, pin: string) {
    try {
      if (!verify(old)) return false;
      if (pin) {
        write(pinRecord(pin, await getRandomBytesAsync(pinSaltBytes)));
        setEnabled(true);
      } else await clear();
      return true;
    } catch {
      Alert.alert("Could not update security");
      return false;
    }
  }
  function unlock() {
    setInput("");
    if (verify(input)) {
      setMounted(true);
      setLocked(false);
    }
  }
  return (
    <Access.Provider
      value={{ enabled, change, lock: () => setLocked(true), clear }}
    >
      {mounted && (
        <View
          style={{ flex: 1, opacity: locked ? 0 : 1 }}
          pointerEvents={locked ? "none" : "auto"}
          accessibilityElementsHidden={locked}
          importantForAccessibility={locked ? "no-hide-descendants" : "auto"}
        >
          {children}
        </View>
      )}
      <Modal visible={locked} onRequestClose={() => {}}>
        <View
          style={{
            flex: 1,
            padding: 30,
            paddingTop: "36%",
            gap: 18,
            backgroundColor: paper,
          }}
        >
          <Text style={s.title}>People Memory</Text>
          <Field
            label="Enter your six-digit PIN"
            secureTextEntry
            keyboardType="number-pad"
            value={input}
            onChangeText={setInput}
            maxLength={pinDigits}
          />
          <Button
            title="Unlock"
            mode="main"
            disabled={input.length !== pinDigits}
            onPress={unlock}
          />
        </View>
      </Modal>
    </Access.Provider>
  );
}
