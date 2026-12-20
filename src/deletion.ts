import { useBook } from "./context";
import { confirm } from "./ui";

export function useDeletion() {
  const { store, save } = useBook();
  return (kind: "people" | "notes", id: number, after?: () => void) =>
    confirm(
      kind === "people"
        ? "Delete this profile, its photo, saved details and all conversations?"
        : "Delete this conversation and its notes while keeping your tags?",
      () => save(() => store.remove(kind, id), after),
    );
}
