import { useState } from "react";
import { Platform, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useBook } from "../src/context";
import { s, Button, Field, Page, Chips } from "../src/ui";
import { TermInput } from "../src/vocabulary";
import { noteTags } from "../src/search";
export default function Record() {
  const { b, store, save } = useBook(),
    params = useLocalSearchParams(),
    person = Number(params.person);
  const n = b.notes.find((x) => x.id === Number(params.id));
  const [date, setDate] = useState(() => new Date(n?.at ?? Date.now()));
  const [mode, setMode] = useState<"date" | "time">();
  const [title, setTitle] = useState(n?.title ?? ""),
    [body, setBody] = useState(n?.body ?? "");
  const [tags, set] = useState(() =>
    n ? noteTags(b, n).map((t) => t.id) : [],
  );
  const toggle = (id: number) =>
    set(tags.includes(id) ? tags.filter((x) => x !== id) : [...tags, id]);
  return (
    <Page>
      <Text style={s.title}>{b.people.find((p) => p.id === person)?.name}</Text>
      <View style={s.wrap}>
        {(["date", "time"] as const).map((m) =>
          Platform.OS === "ios" || mode === m ? (
            <DateTimePicker
              key={m}
              mode={m}
              value={date}
              themeVariant="light"
              onDismiss={() => setMode(undefined)}
              onValueChange={(_, d) => {
                setMode(undefined);
                setDate(d);
              }}
            />
          ) : (
            <Button
              key={m}
              title={
                m === "date"
                  ? date.toLocaleDateString()
                  : date.toLocaleTimeString()
              }
              onPress={() => setMode(m)}
            />
          ),
        )}
      </View>
      <Field label="Title" value={title} onChangeText={setTitle} />
      <Field
        multiline
        label="Notes *"
        hint={
          Platform.OS !== "web"
            ? "Tap the notes box, then tap the microphone on your keyboard to dictate."
            : undefined
        }
        value={body}
        onChangeText={setBody}
        placeholder="What would you like to remember?"
      />
      <Text style={s.section}>Tags</Text>
      <Chips items={b.tags} selected={tags} toggle={toggle} />
      <TermInput kind="tags" done={toggle} />
      <Button
        title="Save conversation"
        disabled={!body.trim()}
        mode="main"
        onPress={() =>
          save(
            () =>
              store.note(
                { person, title, body, at: date.getTime() },
                tags,
                n?.id,
              ),
            () => router.back(),
          )
        }
      />
    </Page>
  );
}
