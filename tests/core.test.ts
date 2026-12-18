import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { Store, blank } from "../src/store";
import { duplicate, search, history } from "../src/search";
import { pinRecord, attempt, open, seal } from "../src/security";
import migrations from "../src/migrations.json";
function setup(v1 = false) {
  const sqlite = new DatabaseSync(":memory:");
  if (v1)
    sqlite.exec(
      migrations[0] +
        "; PRAGMA user_version=1; INSERT INTO people(name,created) VALUES ('Ada',1); INSERT INTO notes(person,body,at) VALUES (1,'Earlier',2);",
    );
  const client = {
    prepareSync(query: string) {
      const s = sqlite.prepare(query);
      return {
        executeSync(args: never[]) {
          if (s.columns().length) return { getFirstSync: () => s.get(...args) };
          const r = s.run(...args);
          return { ...r, lastInsertRowId: r.lastInsertRowid };
        },
        executeForRawResultSync(args: never[]) {
          s.setReturnArrays(true);
          return { getAllSync: () => s.all(...args) };
        },
      };
    },
  };
  const reload = () => new Store(client as never);
  return { store: reload(), reload, sqlite };
}
test("person validation, edit, duplicate, star and migration re-open", () => {
  const { store: s, reload, sqlite } = setup();
  assert.throws(() => s.person(blank));
  const id = s.person({ ...blank, name: "Amy" });
  s.person({ ...blank, name: "Zoe", phone: "123" }, id);
  s.star(s.read().people[0]);
  const b = reload().read();
  assert.equal(b.people[0].star, 1);
  assert.ok(duplicate(b.people, { ...blank, name: "Ann", phone: "1-23" }));
  assert.equal(b.labels.length, 3);
  sqlite.exec("PRAGMA user_version=999");
  assert.throws(reload);
});
test("chronology, search, shared vocabulary, updates, rollback, cascades", () => {
  const { store: s } = setup();
  const person = s.person({ ...blank, name: "Zoe" }),
    tag = s.term("tags", "Art"),
    label = s.term("labels", "Colour");
  s.person({ ...blank, name: "Amy" });
  const n = { person, title: "Rome", body: "Pasta", at: 10 };
  const id = s.note(n, [tag, s.term("tags", "Trip")]);
  s.note({ ...n, at: 1, body: "old" }, []);
  assert.throws(() => s.note({ ...n, body: " " }, []));
  assert.throws(() => s.note({ ...n, body: "wrong" }, [999], id));
  s.fact({ person, label, value: "Black" });
  const b = s.read();
  assert.equal(b.notes[0].body, "Pasta");
  for (const q of ["zoe", "art", "rome", "pasta", "colour", "BLACK"])
    assert.equal(search(b, q, 0)[0].p.id, person);
  assert.equal(history(b, person, "", tag).length, 1);
  assert.equal(search(b, "", 0)[0].p.name, "Amy");
  assert.equal(search(b, "", 1)[0].p.name, "Amy");
  assert.equal(search(b, "", 2)[0].p.name, "Zoe");
  s.term("labels", "Shade", label);
  s.term("tags", "Gallery", tag);
  assert.throws(() => s.term("tags", "gallery"));
  assert.throws(() => s.remove("labels", label));
  s.fact({ person, label, value: "Blue" }, b.facts[0].id);
  assert.equal(s.read().facts[0].value, "Blue");
  s.remove("facts", b.facts[0].id);
  s.remove("labels", label);
  s.remove("tags", tag);
  assert.equal(s.read().links.length, 1);
  s.note({ ...n, body: "New" }, [], id);
  assert.equal(s.read().notes[0].body, "New");
  s.remove("notes", id);
  assert.equal(s.read().notes.length, 1);
  s.remove("people", person);
  assert.equal(s.read().notes.length, 0);
});
test("encrypted round trip, tamper, wrong key, destructive restore rollback, wipe", () => {
  const { store: s } = setup();
  const person = s.person({ ...blank, name: "Sample", photo: "/9j/2Q==" });
  s.note({ person, title: "", body: "Private", at: 1 }, [
    s.term("tags", "Fun"),
  ]);
  const b = s.read(),
    { key, file } = seal(
      b,
      crypto.getRandomValues(new Uint8Array(32)),
      new Uint8Array(24),
    );
  assert.ok(!file.includes("Private"));
  for (const bad of [
    file.slice(0, -5),
    "PM2" + file.slice(3),
    file.slice(0, 40) + "!" + file.slice(41),
  ])
    assert.throws(() => open(bad, key));
  assert.throws(() => open(file, "0".repeat(64)));
  assert.throws(() => s.restore({ ...b, people: [] }));
  assert.throws(() => s.restore({}));
  assert.deepEqual(s.read(), b);
  s.clear();
  assert.ok(Object.values(s.read()).every((rows) => !rows.length));
  s.restore(open(file, key));
  assert.deepEqual(s.read(), b);
});
test("PIN length, failure cooldown and reset", () => {
  const bytes = new Uint8Array(32);
  assert.throws(() => pinRecord("1", bytes));
  let r = pinRecord("012345", bytes);
  for (let i = 0; i < 5; i++) r = attempt(r, "123456", 1).next;
  assert.throws(() => attempt(r, "012345", 10));
  assert.equal(attempt(r, "012345", 31000).next.tries, 0);
});

test("v1 records survive the generated history index migration", () => {
  const { store, sqlite } = setup(true);
  assert.equal(store.read().notes[0].body, "Earlier");
  assert.equal(store.read().people[0].name, "Ada");
  assert.ok(
    sqlite.prepare("SELECT name FROM sqlite_master WHERE name='recent'").get(),
  );
});
