import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { act, create } from "react-test-renderer";
import { blank } from "../src/store";
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
// Only native hosts and route dependencies are replaced. Exercise the real form.
const mock = (id: string, exports: unknown) => {
  const filename = require.resolve(id);
  require.cache[filename] = {
    filename,
    loaded: true,
    exports,
  } as NodeJS.Module;
};
const calls: unknown[] = [];
mock("react-native", {
  StyleSheet: { create: (x: unknown) => x },
  Platform: { OS: "ios" },
  View: "View",
  Text: "Text",
  TextInput: "TextInput",
  Pressable: "Pressable",
  ScrollView: "ScrollView",
});
mock("react-native-safe-area-context", {
  useSafeAreaInsets: () => ({ bottom: 0 }),
});
for (const id of [
  "expo-contacts",
  "expo-image-picker",
  "expo-image-manipulator",
  "expo-file-system",
])
  mock(id, {});
mock("expo-router", {
  router: { replace: (route: unknown) => calls.push(route) },
  useLocalSearchParams: () => ({}),
});
mock("../src/context", {
  useBook: () => ({
    b: { people: [] },
    store: {
      person: (p: unknown) => {
        calls.push(p);
        return 4;
      },
    },
    save: (fn: () => void, after: () => void) => {
      fn();
      after();
    },
  }),
});
test("person editor blocks whitespace and navigates to newly saved profile", async () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- load after native mocks
  const Edit = require("../app/edit").default;
  let tree: ReturnType<typeof create>;
  await act(() => {
    tree = create(React.createElement(Edit));
  });
  const name = () => tree.root.findByProps({ accessibilityLabel: "Name *" });
  const button = () => tree.root.findAllByType("Pressable").at(-1);
  assert.ok(button().props.disabled);
  await act(() => name().props.onChangeText(" "));
  assert.ok(button().props.disabled);
  await act(() => name().props.onChangeText("Sam"));
  assert.equal(button().props.disabled, false);
  await act(() => button().props.onPress());
  assert.deepEqual(calls, [
    { ...blank, name: "Sam" },
    { pathname: "/person", params: { id: 4 } },
  ]);
  await act(() => tree.unmount());
});
