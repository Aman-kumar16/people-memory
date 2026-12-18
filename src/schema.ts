import { sql } from "drizzle-orm";
import {
  sqliteTable,
  integer,
  text,
  index,
  primaryKey,
  check,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
const id = () => integer().primaryKey({ autoIncrement: true });
const field = () => text().notNull().default("");
export const people = sqliteTable(
  "people",
  {
    id: id(),
    name: text().notNull(),
    phone: field(),
    email: field(),
    birthday: field(),
    category: field(),
    description: field(),
    photo: field(),
    star: integer().notNull().default(0),
    created: integer().notNull(),
  },
  (t) => [check("name_required", sql`length(trim(${t.name}))>0`)],
);
function vocabulary<N extends string>(name: N) {
  return sqliteTable(name, { id: id(), name: text().notNull() }, (t) => [
    uniqueIndex(name + "_unique").on(sql`lower(${t.name})`),
    check(name + "_required", sql`length(trim(${t.name}))>0`),
  ]);
}
export const tags = vocabulary("tags"),
  labels = vocabulary("labels");
const owner = () =>
  integer()
    .notNull()
    .references(() => people.id, { onDelete: "cascade" });
export const facts = sqliteTable(
  "facts",
  {
    id: id(),
    person: owner(),
    label: integer()
      .notNull()
      .references(() => labels.id),
    value: text().notNull(),
  },
  (t) => [index("owner").on(t.person), index("label").on(t.label)],
);
export const notes = sqliteTable(
  "notes",
  {
    id: id(),
    person: owner(),
    title: field(),
    body: text().notNull(),
    at: integer().notNull(),
  },
  (t) => [
    index("history").on(t.person, t.at),
    index("recent").on(t.at, t.id),
    check("body_required", sql`length(trim(${t.body}))>0`),
  ],
);
export const links = sqliteTable(
  "links",
  {
    note: integer()
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    tag: integer()
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.note, t.tag] }), index("tag").on(t.tag)],
);
