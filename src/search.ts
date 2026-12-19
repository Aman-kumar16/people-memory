import type { Book, Note, Person } from "./store";
export function noteTags(b: Book, n: Note) {
  return b.tags.filter((t) =>
    b.links.some((l) => l.tag === t.id && l.note === n.id),
  );
}
const matches = (q: string, ...parts: string[]) =>
  parts.join(" ").toLowerCase().includes(q.trim().toLowerCase());
export function history(b: Book, id: number, q = "", tag = 0) {
  return b.notes.filter((n) => {
    if (n.person !== id) return false;
    if (!q && !tag) return true;
    const terms = noteTags(b, n);
    return (
      (!tag || terms.some((t) => t.id === tag)) &&
      matches(q, n.title, n.body, ...terms.map((t) => t.name))
    );
  });
}
export function label(b: Book, id: number) {
  return b.labels.find((t) => t.id === id)?.name ?? "";
}
export const sorts = ["name", "added", "interacted"] as const;
export type SortOrder = (typeof sorts)[number];
export const sortLabels: Record<SortOrder, string> = {
  name: "A–Z",
  added: "Added",
  interacted: "Interacted",
};
export function nextSort(order: SortOrder): SortOrder {
  return sorts[(sorts.indexOf(order) + 1) % sorts.length];
}
export function search(b: Book, q: string, sort: SortOrder) {
  return b.people
    .map((p) => {
      const latest = history(b, p.id)[0];
      const found = q ? history(b, p.id, q)[0] : latest;
      const detail =
        q &&
        b.facts.find(
          (f) => f.person === p.id && matches(q, label(b, f.label), f.value),
        );
      const match =
        !q ||
        found ||
        detail ||
        matches(
          q,
          p.name,
          p.description,
          p.category,
          p.email,
          p.phone,
          p.birthday,
        );
      return {
        p,
        match,
        latest,
        found,
        preview: detail
          ? label(b, detail.label) + " · " + detail.value
          : (found ?? latest)?.body || p.description || p.phone || p.email,
      };
    })
    .filter((x) => x.match)
    .sort(
      (a, b) =>
        (sort === "added"
          ? b.p.created - a.p.created || b.p.id - a.p.id
          : sort === "interacted"
            ? (b.latest?.at ?? -Infinity) - (a.latest?.at ?? -Infinity)
            : 0) || a.p.name.localeCompare(b.p.name),
    );
}
export function duplicate(
  list: Person[],
  p: { name: string; phone: string; email: string },
  id?: number,
) {
  const digits = (s: string) => s.replace(/\D/g, "");
  return list.some(
    (x) =>
      x.id !== id &&
      (x.name.toLowerCase() === p.name.trim().toLowerCase() ||
        (!!p.email.trim() &&
          x.email.toLowerCase() === p.email.trim().toLowerCase()) ||
        (!!digits(p.phone) && digits(p.phone) === digits(x.phone))),
  );
}
