import { pinDigits } from "../src/security";
import { version } from "../package.json";
import { useState } from "react";
import { Text, View, Alert } from "react-native";
import { router } from "expo-router";
import { useAccess } from "../src/gate";
import { useBook } from "../src/context";
import { Page, s, Button, Field, confirm } from "../src/ui";
export default function Settings() {
  const { enabled, change, lock, clear } = useAccess();
  const { b, store, save } = useBook();
  const [old, current] = useState(""),
    [pin, set] = useState(""),
    [repeat, check] = useState("");
  async function update(code: string) {
    if (await change(old, code)) {
      current("");
      set("");
      check("");
      Alert.alert(code ? "PIN saved" : "PIN disabled");
    }
  }
  return (
    <Page>
      <View style={s.card}>
        <Text style={s.title}>On this device</Text>
        <Text style={s.muted}>People Memory · {version}</Text>
        <Text style={s.meta}>
          {b.people.length} people · {b.notes.length} conversations
        </Text>
      </View>
      <Text style={s.section}>Security</Text>
      <View style={s.card}>
        <Text style={s.strong}>PIN lock · {enabled ? "On" : "Off"}</Text>
        <Text style={s.muted}>
          Locks when the app becomes inactive. The PIN does not encrypt the
          SQLite database. A forgotten PIN cannot be recovered.
        </Text>
        {enabled && (
          <>
            <Button title="Lock now" onPress={lock} />
            <Field
              label="Current PIN"
              secureTextEntry
              keyboardType="number-pad"
              value={old}
              maxLength={pinDigits}
              onChangeText={current}
            />
          </>
        )}
        <Field
          label="New six-digit PIN"
          secureTextEntry
          keyboardType="number-pad"
          maxLength={pinDigits}
          value={pin}
          onChangeText={set}
        />
        <Field
          label="Confirm PIN"
          secureTextEntry
          keyboardType="number-pad"
          maxLength={pinDigits}
          value={repeat}
          onChangeText={check}
        />
        <Button
          mode="main"
          disabled={
            pin.length !== pinDigits ||
            pin !== repeat ||
            (enabled && old.length !== pinDigits)
          }
          title={enabled ? "Change PIN" : "Enable PIN"}
          onPress={() => update(pin)}
        />
        {enabled && (
          <Button
            disabled={old.length !== pinDigits}
            title="Disable PIN"
            onPress={() => update("")}
          />
        )}
      </View>
      <Text style={s.section}>Organise</Text>
      <View style={s.card}>
        <Button
          title="Personal detail labels"
          onPress={() => router.push("/terms?kind=labels")}
        />
        <Button
          title="Conversation tags"
          onPress={() => router.push("/terms?kind=tags")}
        />
      </View>
      <Text style={s.section}>Data</Text>
      <Button
        title="Encrypted backup and restore"
        onPress={() => router.push("/backup")}
      />
      <Button
        title="Delete all data"
        mode="danger"
        onPress={() =>
          confirm(
            "Erase all people, photos, details, notes, tags, labels and PIN? Copies you exported will remain.",
            () =>
              save(
                () => store.clear(),
                async () => {
                  try {
                    await clear();
                    router.dismissAll();
                  } catch {
                    Alert.alert("Records erased but PIN removal failed");
                  }
                },
              ),
            "Erase everything",
          )
        }
      />
    </Page>
  );
}
