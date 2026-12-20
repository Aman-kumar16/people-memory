import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { Store, blank, inspectBackup, summary } from "../src/store";
import { duplicate, search, history } from "../src/search";
import { pinRecord, attempt, open, seal } from "../src/security";
import migrations from "../src/migrations.json";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
function setup(v1 = false, path = ":memory:") {
  const sqlite = new DatabaseSync(path);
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
  for (const q of ["zoe", "art", "rome", "pasta"])
    assert.equal(search(b, q, "name")[0].p.id, person);
  for (const q of ["colour", "BLACK"])
    assert.equal(search(b, q, "name").length, 0);
  assert.doesNotMatch(summary(b), /detail|label/);
  assert.equal(history(b, person, "", tag).length, 1);
  assert.equal(search(b, "", "name")[0].p.name, "Amy");
  assert.equal(search(b, "", "added")[0].p.name, "Amy");
  assert.equal(search(b, "", "interacted")[0].p.name, "Zoe");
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

test("upgrade, restart and transfer between independent databases preserve the full notebook", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "memory-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, "memory.db");
  const first = setup(true, path);
  const s = first.store;
  const person = s.person({
    ...blank,
    name: "Test",
    star: 1,
    photo: "/9j/2Q==",
  });
  s.fact({ person, label: s.term("labels", "Hobby"), value: "Painting" });
  s.note({ person, title: "Test", body: "画 🎨", at: 10 }, [
    s.term("tags", "Art"),
  ]);
  const before = s.read();
  first.sqlite.close();
  const reopened = setup(false, path);
  assert.deepEqual(reopened.store.read(), before);
  const backup = seal(
    before,
    crypto.getRandomValues(new Uint8Array(32)),
    crypto.getRandomValues(new Uint8Array(24)),
  );
  const fresh = setup();
  assert.equal(fresh.store.read().people.length, 0);
  const data = inspectBackup(open(backup.file, backup.key));
  assert.match(summary(data), /2 people .*1 photo/);
  fresh.store.restore(data);
  assert.deepEqual(fresh.reload().read(), before);
  fresh.sqlite.close();
  reopened.sqlite.close();
});
test("invalid relationships, empty replacement and SQLite errors leave records intact", () => {
  const { store: s } = setup();
  const empty = s.read();
  const person = s.person({ ...blank, name: "Kept" });
  s.note({ person, title: "", body: "Test", at: 1 }, [s.term("tags", "Trip")]);
  const b = s.read();
  assert.throws(() => s.restore(empty));
  assert.throws(() => inspectBackup({ ...b, notes: [] }));
  assert.throws(() =>
    inspectBackup({ ...b, people: [...b.people, ...b.people] }),
  );
  assert.throws(() => inspectBackup({ ...b, links: [...b.links, ...b.links] }));
  // Distinct IDs but conflicting SQLite unique names fail after DELETE inside the transaction.
  assert.throws(() =>
    s.restore({ ...b, tags: [...b.tags, { id: 20, name: "trip" }] }),
  );
  assert.deepEqual(s.read(), b);
  s.clear();
  assert.equal(s.read().people.length, 0);
});
test("profile edits retain hidden data and deletion only cascades to owned records", () => {
  const { store: s, reload } = setup();
  const person = s.person({ ...blank, name: "Test" });
  const other = s.person({ ...blank, name: "Other" });
  const label = s.term("labels", "Legacy");
  const tag = s.term("tags", "Shared");
  for (const id of [person, other]) {
    s.fact({ person: id, label, value: "Hidden" });
    s.note({ person: id, title: "", body: "Sample", at: id }, [tag]);
  }
  s.person({ ...blank, name: "Edited" }, person);
  assert.equal(reload().read().facts.length, 2);
  s.remove("people", person);
  const b = reload().read();
  assert.deepEqual(
    b.facts.map((f) => f.person),
    [other],
  );
  assert.deepEqual(
    b.notes.map((n) => n.person),
    [other],
  );
  assert.equal(b.links.length, 1);
  assert.ok(b.tags.some((t) => t.id === tag));
  assert.ok(b.labels.some((t) => t.id === label));
});
