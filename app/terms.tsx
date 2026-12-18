import { useState } from "react";
import { View, Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Button, Page, s, confirm } from "../src/ui";
import { TermInput } from "../src/vocabulary";
import { useBook } from "../src/context";
export default function Terms() {
  const { b, save, store } = useBook(),
    kind = useLocalSearchParams().kind === "tags" ? "tags" : "labels";
  const [edit, set] = useState(0);
  return (
    <Page>
      <Text style={s.title}>
        {kind === "tags" ? "Conversation tags" : "Detail labels"}
      </Text>
      <Text style={s.muted}>
        {kind === "tags"
          ? "Deleting a tag keeps all conversations."
          : "To delete a label in use, reassign or remove its details first."}
      </Text>
      <TermInput kind={kind} done={() => set(0)} />
      {b[kind].map((t) => (
        <View key={t.id} style={s.card}>
          {edit === t.id ? (
            <>
              <TermInput kind={kind} term={t} done={() => set(0)} />
              <Button title="Cancel" onPress={() => set(0)} />
            </>
          ) : (
            <View style={s.row}>
              <Text style={[s.body, { flex: 1 }]}>{t.name}</Text>
              <Button title="Edit" onPress={() => set(t.id)} />
              <Button
                title="Delete"
                mode="danger"
                disabled={
                  kind === "labels" && b.facts.some((f) => f.label === t.id)
                }
                onPress={() =>
                  confirm("Remove “" + t.name + "” everywhere?", () =>
                    save(() => store.remove(kind, t.id)),
                  )
                }
              />
            </View>
          )}
        </View>
      ))}
    </Page>
  );
}
