import { useState } from "react";
import { View } from "react-native";
import { Button, Field, s } from "./ui";
import { useBook } from "./context";
export function TermInput({
  kind,
  term,
  done,
}: {
  kind: "tags" | "labels";
  term?: { name: string; id: number };
  done: (id: number) => void;
}) {
  const { save, store } = useBook();
  const [name, set] = useState(term?.name ?? "");
  function submit() {
    let id = 0;
    save(
      () => {
        id = store.term(kind, name, term?.id);
      },
      () => {
        set("");
        done(id);
      },
    );
  }
  return (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <Field
          placeholder={(term ? "Rename " : "New ") + kind.slice(0, -1)}
          value={name}
          onChangeText={set}
        />
      </View>
      <Button
        title={term ? "Rename" : "Add"}
        disabled={!name.trim()}
        onPress={submit}
      />
    </View>
  );
}
