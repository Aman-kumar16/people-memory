import { drizzle } from "drizzle-orm/expo-sqlite/driver";
import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import migrations from "./migrations.json";
import { people, notes, tags, labels, facts, links } from "./schema";
const maxPhotoCharacters = 300_000;
const id = z.int().positive(),
  required = z.string().trim().min(1),
  str = z.string(),
  time = z.int().refine((value) => Number.isFinite(new Date(value).getTime()));
const person = z.strictObject({
  id,
  name: required,
  phone: str,
  email: str,
  birthday: str,
  category: str,
  description: str,
  photo: str.max(maxPhotoCharacters).regex(/^(?:\/9j\/[A-Za-z0-9+/]*={0,2})?$/),
  star: z.union([z.literal(0), z.literal(1)]),
  created: time,
});
const note = z.strictObject({
  id,
  person: id,
  title: str,
  body: required,
  at: time,
});
const fact = z.strictObject({ id, person: id, label: id, value: required });
const term = z.strictObject({ id, name: required });
const snapshot = z.strictObject({
  people: person.array(),
  notes: note.array(),
  facts: fact.array(),
  tags: term.array(),
  labels: term.array(),
  links: z.strictObject({ note: id, tag: id }).array(),
});
// Inspect before asking for replacement. SQLite remains the final authority
// on constraints when the replacement transaction runs.
export function inspectBackup(input: unknown) {
  const data = snapshot.parse(input);
  function ids(rows: { id: number }[]) {
    const keys = new Set(rows.map((r) => r.id));
    if (keys.size !== rows.length) throw Error("Duplicate identifier");
    return keys;
  }
  const personIds = ids(data.people),
    noteIds = ids(data.notes),
    labelIds = ids(data.labels),
    tagIds = ids(data.tags);
  ids(data.facts);
  const pairs = new Set(data.links.map((l) => l.note + ":" + l.tag));
  if (
    data.notes.some((n) => !personIds.has(n.person)) ||
    data.facts.some(
      (f) => !personIds.has(f.person) || !labelIds.has(f.label),
    ) ||
    data.links.some((l) => !noteIds.has(l.note) || !tagIds.has(l.tag)) ||
    pairs.size !== data.links.length
  )
    throw Error("Invalid backup relationships");
  return data;
}
export function summary(data: Book) {
  function count(n: number, noun: string, plural = noun + "s") {
    return n + " " + (n === 1 ? noun : plural);
  }
  return [
    count(data.people.length, "person", "people"),
    count(data.notes.length, "conversation"),
    count(data.facts.length, "detail"),
    count(data.people.filter((p) => p.photo).length, "photo"),
    count(data.labels.length, "label"),
    count(data.tags.length, "tag"),
  ].join(" · ");
}
export type Person = typeof people.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type Fact = typeof facts.$inferSelect;
export type Book = ReturnType<Store["read"]>;
export const blank = {
  name: "",
  phone: "",
  email: "",
  birthday: "",
  category: "",
  description: "",
  photo: "",
  star: 0,
};
export class Store {
  private readonly db: ReturnType<typeof drizzle>;
  constructor(client: Parameters<typeof drizzle>[0]) {
    this.db = drizzle(client);
    const db = this.db;
    db.run(sql.raw("PRAGMA foreign_keys=ON"));
    db.run(sql.raw("PRAGMA secure_delete=ON"));
    const version = Number(
      Object.values(
        db.get<Record<string, number>>(sql.raw("PRAGMA user_version")),
      )[0],
    );
    if (!Number.isSafeInteger(version) || version < 0)
      throw Error("Invalid database version");
    if (version > migrations.length) throw Error("Database requires newer app");
    if (version === migrations.length) return;
    db.transaction((tx) => {
      migrations.slice(version).forEach((script) => {
        for (const stmt of script.split("--> statement-breakpoint"))
          if (stmt.trim()) tx.run(sql.raw(stmt));
      });
      if (!version)
        tx.insert(labels)
          .values(
            ["Favourite colour", "Hobby", "Favourite food"].map((name) => ({
              name,
            })),
          )
          .run();
      tx.run(sql.raw("PRAGMA user_version=" + migrations.length));
    });
  }
  read() {
    const db = this.db;
    return {
      people: db.select().from(people).all(),
      notes: db
        .select()
        .from(notes)
        .orderBy(desc(notes.at), desc(notes.id))
        .all(),
      facts: db.select().from(facts).all(),
      tags: db.select().from(tags).all(),
      labels: db.select().from(labels).all(),
      links: db.select().from(links).all(),
    };
  }
  person(data: Omit<Person, "id" | "created">, key?: number) {
    const row = person.omit({ id: true, created: true }).parse(data);
    if (key) {
      this.db.update(people).set(row).where(eq(people.id, key)).run();
      return key;
    }
    return this.db
      .insert(people)
      .values({ ...row, created: Date.now() })
      .run().lastInsertRowId;
  }
  star(p: Person) {
    this.db
      .update(people)
      .set({ star: 1 - p.star })
      .where(eq(people.id, p.id))
      .run();
  }
  note(data: Omit<Note, "id">, selected: number[], key?: number) {
    const row = note.omit({ id: true }).parse(data);
    return this.db.transaction((tx) => {
      if (key) {
        tx.update(notes).set(row).where(eq(notes.id, key)).run();
        tx.delete(links).where(eq(links.note, key)).run();
      }
      const n = key ?? tx.insert(notes).values(row).run().lastInsertRowId;
      for (const tag of new Set(selected))
        tx.insert(links).values({ note: n, tag }).run();
      return n;
    });
  }
  fact(data: Omit<Fact, "id">, key?: number) {
    const row = fact.omit({ id: true }).parse(data);
    if (key) this.db.update(facts).set(row).where(eq(facts.id, key)).run();
    else this.db.insert(facts).values(row).run();
  }
  term(kind: "tags" | "labels", name: string, key?: number) {
    const t = kind === "tags" ? tags : labels;
    const row = { name: required.parse(name) };
    if (key) {
      this.db.update(t).set(row).where(eq(t.id, key)).run();
      return key;
    }
    return this.db.insert(t).values(row).run().lastInsertRowId;
  }
  remove(kind: Exclude<keyof Book, "links">, key: number) {
    const table = { people, notes, tags, labels, facts }[kind];
    this.db.delete(table).where(eq(table.id, key)).run();
  }
  restore(input: unknown) {
    const b = inspectBackup(input);
    if (
      !b.people.length &&
      this.db.select({ id: people.id }).from(people).limit(1).all().length
    )
      throw Error("Cannot replace existing people with an empty backup");
    this.replace(b);
  }
  private replace(b: Book) {
    this.db.transaction((tx) => {
      for (const t of [people, tags, labels]) tx.delete(t).run();
      for (const r of b.people) tx.insert(people).values(r).run();
      for (const r of b.labels) tx.insert(labels).values(r).run();
      for (const r of b.tags) tx.insert(tags).values(r).run();
      for (const r of b.facts) tx.insert(facts).values(r).run();
      for (const r of b.notes) tx.insert(notes).values(r).run();
      for (const r of b.links) tx.insert(links).values(r).run();
    });
  }
  clear() {
    this.replace({
      people: [],
      tags: [],
      labels: [],
      notes: [],
      facts: [],
      links: [],
    });
  }
}
