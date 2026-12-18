import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useBook } from "../src/context";
import { s, Button, Avatar, Page, confirm } from "../src/ui";
import { noteTags } from "../src/search";
export default function Conversation() {
  const { b, store, save } = useBook(),
    id = Number(useLocalSearchParams().id);
  const n = b.notes.find((x) => x.id === id),
    p = b.people.find((x) => x.id === n?.person);
  if (!n || !p) return null;
  return (
    <Page>
      <View style={[s.card, { padding: 22, gap: 18 }]}>
        <Text style={s.meta}>{new Date(n.at).toLocaleString()}</Text>
        {!!n.title && <Text style={s.title}>{n.title}</Text>}
        <View style={s.row}>
          <Avatar p={p} size={32} />
          <Text style={[s.strong, { flex: 1 }]}>With {p.name}</Text>
        </View>
        <Text selectable style={[s.body, { fontSize: 18, lineHeight: 28 }]}>
          {n.body}
        </Text>
        <View style={s.wrap}>
          {noteTags(b, n).map((t) => (
            <Text key={t.id} style={s.chip}>
              {t.name}
            </Text>
          ))}
        </View>
      </View>
      <Button
        mode="main"
        title="Edit conversation"
        onPress={() =>
          router.push({ pathname: "/record", params: { id, person: p.id } })
        }
      />
      <Button
        mode="danger"
        title="Delete conversation"
        onPress={() =>
          confirm("Permanently remove this conversation?", () =>
            save(
              () => store.remove("notes", id),
              () => router.back(),
            ),
          )
        }
      />
    </Page>
  );
}
