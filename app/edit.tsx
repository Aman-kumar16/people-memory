import { useState } from "react";
import { View, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Contact, requestPermissionsAsync } from "expo-contacts";
import { launchImageLibraryAsync } from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File, Paths } from "expo-file-system";
import { useBook } from "../src/context";
import { duplicate } from "../src/search";
import { blank } from "../src/store";
import { s, Button, Field, Page, Avatar, confirm } from "../src/ui";
const avatarPixels = 320;
const jpegQuality = 0.8;
export default function Edit() {
  const { b, store, save } = useBook();
  const id = Number(useLocalSearchParams().id) || undefined;
  const person = b.people.find((p) => p.id === id);
  const [form, set] = useState(() => {
    if (!person) return blank;
    const { name, phone, email, birthday, category, description, photo, star } =
      person;
    return { name, phone, email, birthday, category, description, photo, star };
  });
  async function pick() {
    try {
      if (!(await requestPermissionsAsync()).granted) {
        Alert.alert(
          "Contacts access denied",
          "Allow access in system settings or enter details manually.",
        );
        return;
      }
      const c = await Contact.presentPicker();
      if (!c) return;
      const name = await c.getFullName(),
        phone = (await c.getPhones())[0]?.number ?? "",
        email = (await c.getEmails())[0]?.address ?? "";
      set((f) => ({ ...f, name, phone, email }));
    } catch {
      Alert.alert(
        "Contact unavailable",
        "Check permission for the chosen contact or enter details manually.",
      );
    }
  }
  async function photo() {
    const cache: string[] = [];
    try {
      const result = await launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1],
        mediaTypes: ["images"],
      });
      if (result.canceled) return;
      const file = result.assets[0];
      cache.push(file.uri);
      const img = await ImageManipulator.manipulate(file.uri)
        .resize({ width: avatarPixels, height: avatarPixels })
        .renderAsync();
      const jpeg = await img.saveAsync({
        format: SaveFormat.JPEG,
        compress: jpegQuality,
        base64: true,
      });
      cache.push(jpeg.uri);
      if (!jpeg.base64) throw Error();
      set((f) => ({ ...f, photo: jpeg.base64! }));
    } catch {
      Alert.alert("Could not load photo");
    } finally {
      for (const uri of cache) {
        if (!uri.startsWith(Paths.cache.uri.replace(/\/$/, "") + "/")) continue;
        try {
          const temp = new File(uri);
          if (temp.exists) temp.delete();
        } catch {
          Alert.alert("Could not clear the temporary photo");
        }
      }
    }
  }
  function submit() {
    function apply() {
      let saved = 0;
      save(
        () => {
          saved = store.person(form, id);
        },
        () =>
          id
            ? router.back()
            : router.replace({ pathname: "/person", params: { id: saved } }),
      );
    }
    if (duplicate(b.people, form, id))
      confirm(
        "A name, phone or email matches another person.",
        apply,
        "Save anyway",
      );
    else apply();
  }
  return (
    <Page>
      {!id && <Button title="Import from contacts" onPress={pick} />}
      <View style={s.wrap}>
        <Avatar p={form} size={64} />
        <Button title="Choose photo" onPress={photo} />
        {!!form.photo && (
          <Button title="Remove" onPress={() => set({ ...form, photo: "" })} />
        )}
      </View>
      {(
        [
          "name",
          "category",
          "phone",
          "email",
          "birthday",
          "description",
        ] as const
      ).map((k) => (
        <Field
          key={k}
          label={
            {
              name: "Name *",
              category: "Relationship",
              phone: "Phone",
              email: "Email",
              birthday: "Birthday",
              description: "Description",
            }[k]
          }
          keyboardType={
            k === "email"
              ? "email-address"
              : k === "phone"
                ? "phone-pad"
                : "default"
          }
          autoCapitalize={k === "email" ? "none" : "sentences"}
          multiline={k === "description"}
          value={form[k]}
          onChangeText={(v) => set({ ...form, [k]: v })}
        />
      ))}
      <Button
        title="Save person"
        disabled={!form.name.trim()}
        mode="main"
        onPress={submit}
      />
      {id && (
        <Button
          mode="danger"
          title="Delete person"
          onPress={() =>
            confirm(
              "Delete this person, their conversations and personal details?",
              () =>
                save(
                  () => store.remove("people", id),
                  () => router.dismissAll(),
                ),
            )
          }
        />
      )}
    </Page>
  );
}
