import { useState } from "react";
import { Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useBook } from "../src/context";
import { s, Button, Field, Page, Chips, confirm } from "../src/ui";
import { TermInput } from "../src/vocabulary";
export default function Detail() {
  const { b, save, store } = useBook(),
    params = useLocalSearchParams();
  const f = b.facts.find((x) => x.id === Number(params.id));
  const [label, set] = useState(f?.label ?? 0),
    [value, type] = useState(f?.value ?? "");
  return (
    <Page>
      <Text style={s.strong}>Choose a label</Text>
      <Chips items={b.labels} selected={[label]} toggle={set} />
      <TermInput kind="labels" done={set} />
      <Field label="Value *" value={value} onChangeText={type} />
      <Button
        mode="main"
        disabled={!label || !value.trim()}
        title="Save detail"
        onPress={() =>
          save(
            () =>
              store.fact(
                { person: Number(params.person), label, value },
                f?.id,
              ),
            () => router.back(),
          )
        }
      />
      {f && (
        <Button
          title="Delete detail"
          mode="danger"
          onPress={() =>
            confirm("Remove this personal detail?", () =>
              save(
                () => store.remove("facts", f.id),
                () => router.back(),
              ),
            )
          }
        />
      )}
    </Page>
  );
}
