import { useState } from "react";
import { Text, View, Pressable } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Star, useBook } from "../src/context";
import { s, Button, Avatar, Field, Page, Chips } from "../src/ui";
import { history, label, noteTags } from "../src/search";
export default function Profile() {
  const { b } = useBook(),
    params = useLocalSearchParams<{ id: string; q?: string }>();
  const [q, setQ] = useState(params.q ?? ""),
    [tag, setTag] = useState(0);
  const p = b.people.find((x) => x.id === Number(params.id));
  if (!p) return null;
  const notes = history(b, p.id, q, tag);
  const tags = b.tags.filter((t) => history(b, p.id, "", t.id).length);
  return (
    <Page>
      <View style={s.card}>
        <View style={[s.row, { justifyContent: "space-between" }]}>
          <Button
            title="Edit"
            onPress={() =>
              router.push({ pathname: "/edit", params: { id: p.id } })
            }
          />
          <Avatar p={p} size={74} />
          <Star p={p} />
        </View>
        <Text style={[s.title, { textAlign: "center" }]}>{p.name}</Text>
        {!!p.category && (
          <Text style={[s.chip, { alignSelf: "center" }]}>{p.category}</Text>
        )}
        {[
          p.description,
          p.phone,
          p.email,
          p.birthday && "Birthday · " + p.birthday,
        ]
          .filter(Boolean)
          .map((text, i) => (
            <Text selectable key={i} style={[s.body, { textAlign: "center" }]}>
              {text}
            </Text>
          ))}
      </View>
      <View style={s.row}>
        <Text style={[s.strong, { flex: 1 }]}>Personal details</Text>
        <Button
          title="＋ Detail"
          onPress={() =>
            router.push({ pathname: "/fact", params: { person: p.id } })
          }
        />
      </View>
      {b.facts
        .filter((f) => f.person === p.id)
        .map((f) => (
          <Pressable
            accessibilityRole="button"
            key={f.id}
            style={[s.card, s.row]}
            onPress={() =>
              router.push({
                pathname: "/fact",
                params: { person: p.id, id: f.id },
              })
            }
          >
            <Text style={[s.muted, { flex: 1 }]}>{label(b, f.label)}</Text>
            <Text style={[s.body, { flex: 1 }]}>{f.value}</Text>
            <Text>›</Text>
          </Pressable>
        ))}
      <View style={s.row}>
        <Text style={[s.strong, { flex: 1 }]}>
          Conversations · {notes.length}
        </Text>
        <Button
          title="＋ Record"
          mode="main"
          onPress={() =>
            router.push({ pathname: "/record", params: { person: p.id } })
          }
        />
      </View>
      {(!!history(b, p.id).length || !!q) && (
        <Field
          placeholder="Search conversations…"
          value={q}
          onChangeText={setQ}
        />
      )}
      {!!tags.length && (
        <Chips
          items={tags}
          selected={[tag]}
          toggle={(t) => setTag(tag === t ? 0 : t)}
        />
      )}
      {!notes.length && (
        <Text style={s.muted}>
          {q || tag
            ? "No matching conversations."
            : "Record your first conversation together."}
        </Text>
      )}
      {notes.map((n) => (
        <Pressable
          key={n.id}
          style={s.card}
          accessibilityRole="button"
          onPress={() =>
            router.push({ pathname: "/conversation", params: { id: n.id } })
          }
        >
          <View style={s.row}>
            <Text style={[s.strong, { flex: 1 }]}>
              {n.title || "Conversation"}
            </Text>
            <Text style={s.meta}>
              {new Date(n.at).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </Text>
          </View>
          <Text style={s.body} numberOfLines={2}>
            {n.body}
          </Text>
          <View style={s.wrap}>
            {noteTags(b, n).map((t) => (
              <Text key={t.id} style={s.chip}>
                {t.name}
              </Text>
            ))}
          </View>
        </Pressable>
      ))}
    </Page>
  );
}
