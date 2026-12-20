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
  Alert: {
    alert: (_title: string, message: string, buttons: Action[] = []) => {
      prompt = { message, buttons };
    },
  },
  Linking: {
    openSettings: async () => {
      settingsOpened++;
    },
  },
  FlatList: "FlatList",
  StyleSheet: { create: (x: unknown) => x },
  Platform: { OS: "ios" },
  View: "View",
  Text: "Text",
  TextInput: "TextInput",
  Pressable: "Pressable",
  ScrollView: "ScrollView",
});
mock("react-native-safe-area-context", {
  SafeAreaView: "SafeAreaView",
  useSafeAreaInsets: () => ({ bottom: 0 }),
});
for (const id of [
  "expo-image-picker",
  "expo-image-manipulator",
  "expo-file-system",
])
  mock(id, {});
mock("expo-router", {
  router: { replace: (route: unknown) => calls.push(route) },
  useLocalSearchParams: () => params,
});
mock("../src/context", {
  Star: "Star",
  useBook: () => ({
    b: book,
    store: {
      remove: (kind: string, id: number) => removed.push([kind, id]),
      person: (p: unknown) => {
        calls.push(p);
        return 4;
      },
    },
    save: (fn: () => void, after: () => void) => {
      fn();
      after?.();
    },
  }),
});
const book = {
  people: [{ ...blank, id: 9, name: "Test" }],
  notes: [{ id: 7, person: 9, at: 1, body: "Test" }],
  tags: [],
  links: [],
};
let params: { id?: string } = {};
const removed: unknown[] = [];
type Action = { text: string; onPress?: () => void };
let prompt: { message: string; buttons: Action[] };
let settingsOpened = 0;
let permission = {
  granted: false,
  canAskAgain: true,
  accessPrivileges: "none",
};
const steps: string[] = [];
let cancel = false;
mock("expo-contacts", {
  getPermissionsAsync: async () => {
    steps.push("check");
    return permission;
  },
  requestPermissionsAsync: async () => {
    steps.push("ask");
    return permission;
  },
  Contact: {
    presentPicker: async () => {
      steps.push("pick");
      return cancel
        ? null
        : {
            getFullName: async () => "Sample",
            getPhones: async () => [],
            getEmails: async () => [],
          };
    },
  },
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
test("import only checks on tap, respects denial, opens settings and rechecks limited access", async () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- load after native mocks
  const Edit = require("../app/edit").default;
  let tree: ReturnType<typeof create>;
  await act(() => {
    tree = create(React.createElement(Edit));
  });
  const pick = () =>
    act(async () => {
      await tree.root.findAllByType("Pressable")[0].props.onPress();
    });
  const name = () => tree.root.findByProps({ accessibilityLabel: "Name *" });
  await act(() => name().props.onChangeText("Draft"));
  assert.equal(steps.length, 0);
  await pick();
  assert.deepEqual(steps.splice(0), ["check", "ask"]);
  assert.equal(prompt.buttons.length, 0);
  permission.canAskAgain = false;
  await pick();
  assert.deepEqual(steps.splice(0), ["check"]);
  await prompt.buttons.find((b) => b.text === "Open Settings")!.onPress!();
  assert.equal(settingsOpened, 1);
  permission = {
    granted: true,
    canAskAgain: false,
    accessPrivileges: "limited",
  };
  cancel = true;
  await pick();
  assert.equal(name().props.value, "Draft");
  cancel = false;
  await pick();
  assert.equal(name().props.value, "Sample");
  permission.accessPrivileges = "all";
  await pick();
  assert.deepEqual(steps.splice(0), [
    "check",
    "pick",
    "check",
    "pick",
    "check",
    "pick",
  ]);
  await act(() => tree.unmount());
});
test("long presses require confirmation for the selected person and conversation", async () => {
  params = { id: "9" };
  for (const [route, kind, id] of [
    ["index", "people", 9],
    ["person", "notes", 7],
  ] as const) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- load after native mocks
    const Screen = require("../app/" + route).default;
    let tree: ReturnType<typeof create>;
    await act(() => {
      tree = create(React.createElement(Screen));
    });
    if (route === "index") {
      const list = tree!.root.findByType("FlatList").props;
      await act(() =>
        tree.update(list.renderItem({ item: list.data[0], index: 0 })),
      );
    }
    const row = tree!.root
      .findAllByType("Pressable")
      .find((x) => x.props.onLongPress)!;
    row.props.onLongPress();
    assert.match(prompt.message, /conversation/i);
    assert.doesNotMatch(prompt.message, /[.-]/);
    assert.deepEqual(
      prompt.buttons.map((b) => b.text),
      ["Cancel", "Delete"],
    );
    prompt.buttons[0].onPress?.();
    assert.equal(removed.length, 0);
    row.props.onLongPress();
    assert.equal(removed.length, 0);
    prompt.buttons[1].onPress!();
    assert.deepEqual(removed.splice(0), [[kind, id]]);
    await act(() => tree.unmount());
  }
});
