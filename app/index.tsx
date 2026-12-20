import { useDeletion } from "../src/deletion";
import { useState } from "react";
import { Text, View, Pressable, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Star, useBook } from "../src/context";
import { s, Button, Avatar, Field, paper, green } from "../src/ui";
import { search, sortLabels, nextSort, SortOrder } from "../src/search";
export default function Home() {
  const remove = useDeletion();
  const { b } = useBook();
  const [q, setQ] = useState(""),
    [sort, setSort] = useState<SortOrder>("name"),
    [stars, setStars] = useState(false);
  const rows = search(b, q, sort).filter((r) => !stars || r.p.star);
  if (sort === "name") rows.sort((a, b) => b.p.star - a.p.star);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: paper }}>
      <FlatList
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 18,
          gap: 12,
          paddingBottom: 50,
          maxWidth: 680,
          width: "100%",
          alignSelf: "center",
        }}
        data={rows}
        keyExtractor={(r) => String(r.p.id)}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <View style={s.row}>
              <View style={{ flex: 1 }}>
                <Text accessibilityRole="header" style={s.title}>
                  People
                </Text>
                <Text style={s.muted}>
                  {b.people.length} people ·{" "}
                  {b.people.filter((p) => p.star).length} starred
                </Text>
              </View>
              <Button
                title="＋ Add person"
                mode="main"
                onPress={() => router.push("/edit")}
              />
              <Pressable
                accessibilityLabel="Settings"
                accessibilityRole="button"
                onPress={() => router.push("/settings")}
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  height: 44,
                  width: 44,
                }}
              >
                <Text style={{ fontSize: 26, color: green }}>⚙︎</Text>
              </Pressable>
            </View>
            <Field
              placeholder="Search people, tags or notes…"
              value={q}
              onChangeText={setQ}
            />
            <View style={s.wrap}>
              <Button
                title="All"
                mode={!stars ? "main" : "plain"}
                onPress={() => setStars(false)}
              />
              <Button
                title="★ Starred"
                mode={stars ? "main" : "plain"}
                onPress={() => setStars(true)}
              />
              <Button
                title={"↕ " + sortLabels[sort]}
                onPress={() => setSort(nextSort)}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={s.card}>
            <Text style={s.strong}>
              {b.people.length ? "No matches" : "Who’s on your mind?"}
            </Text>
            <Text style={s.muted}>
              {b.people.length
                ? "Try another search or filter."
                : "Add someone or import a contact to start saving conversations."}
            </Text>
          </View>
        }
        renderItem={({ item: { p, preview, found }, index }) => (
          <View style={{ gap: 8 }}>
            {sort === "name" &&
              (index === 0 || rows[index - 1].p.star !== p.star) && (
                <Text style={s.section}>{p.star ? "Starred" : "Everyone"}</Text>
              )}
            <View style={[s.card, s.row, { padding: 13 }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityHint="Hold to delete this person"
                onLongPress={() => remove("people", p.id)}
                style={[s.row, { flex: 1 }]}
                onPress={() =>
                  router.push({
                    pathname: "/person",
                    params: { id: p.id, q: found ? q : "" },
                  })
                }
              >
                <Avatar p={p} />
                <View style={{ flex: 1, gap: 5 }}>
                  <View style={s.wrap}>
                    <Text style={s.strong}>{p.name}</Text>
                    {!!p.category && <Text style={s.chip}>{p.category}</Text>}
                  </View>
                  {!!preview && (
                    <Text numberOfLines={1} style={s.muted}>
                      {preview}
                    </Text>
                  )}
                </View>
              </Pressable>
              <Star p={p} />
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
