import { useState } from "react";
import { Alert, Text, View } from "react-native";
import { getRandomBytesAsync } from "expo-crypto";
import { getDocumentAsync } from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
import { router } from "expo-router";
import { useBook } from "../src/context";
import { inspectBackup, summary } from "../src/store";
import {
  seal,
  open,
  maxFileBytes,
  maxBackupMiB,
  validKey,
  keyBytes,
  nonceBytes,
} from "../src/security";
import { s, Page, Button, Field, confirm } from "../src/ui";
export default function Backup() {
  const { b, save, store } = useBook();
  const [secret, set] = useState(""),
    [backup, show] = useState<ReturnType<typeof seal>>(),
    [busy, wait] = useState(false);
  async function run(task: () => Promise<void>) {
    wait(true);
    try {
      await task();
    } catch {
      Alert.alert(
        "Backup operation failed",
        `Check the key, file version, available space and size. The backup limit is ${maxBackupMiB} MiB before Base64 encoding.`,
      );
    } finally {
      wait(false);
    }
  }
  async function prepare() {
    show(
      seal(
        b,
        await getRandomBytesAsync(keyBytes),
        await getRandomBytesAsync(nonceBytes),
      ),
    );
  }
  async function share() {
    if (!backup) return;
    const file = new File(Paths.cache, "people-" + Date.now() + ".memory");
    try {
      file.create();
      file.write(backup.file);
      await shareAsync(file.uri, {
        mimeType: "application/octet-stream",
        UTI: "public.data",
      });
    } finally {
      if (file.exists) file.delete();
    }
  }
  async function restore() {
    const result = await getDocumentAsync({
      type: "*/*",
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    const f = new File(result.assets[0].uri);
    try {
      if (!f.size || f.size > maxFileBytes) throw Error();
      const data = inspectBackup(open(await f.text(), secret.trim()));
      if (b.people.length && !data.people.length) {
        Alert.alert(
          "Empty backup",
          "This file contains no people. Your records have been kept.",
        );
        return;
      }
      confirm(
        `On this device\n${summary(b)}\n\nIn this backup\n${summary(data)}\n\nRestoring replaces all records, labels and tags. Your PIN stays in place.`,
        () =>
          save(
            () => store.restore(data),
            () => {
              set("");
              router.dismissAll();
              Alert.alert("Backup restored");
            },
          ),
        "Replace data",
      );
    } finally {
      if (
        f.exists &&
        f.uri.startsWith(Paths.cache.uri.replace(/\/$/, "") + "/")
      )
        f.delete();
    }
  }
  return (
    <Page>
      <View style={s.card}>
        <Text style={s.title}>Export a copy</Text>
        <Text style={s.body}>
          Includes all records and profile pictures, except your PIN. Each file
          has a new recovery key.
        </Text>
        {backup ? (
          <>
            <Text style={s.strong}>Save this key separately</Text>
            <Text style={s.muted}>
              Select and copy to a password manager before sharing the file.
              Without this key the backup is unrecoverable.
            </Text>
            <Text selectable style={[s.meta, { fontSize: 16 }]}>
              {backup.key}
            </Text>
            <Button
              mode="main"
              disabled={busy}
              title="Share encrypted file"
              onPress={() => run(share)}
            />
            <Button
              title="Forget this key"
              disabled={busy}
              onPress={() => show(undefined)}
            />
          </>
        ) : (
          <Button
            mode="main"
            title="Prepare backup"
            disabled={busy}
            onPress={() => run(prepare)}
          />
        )}
      </View>
      <View style={s.card}>
        <Text style={s.title}>Restore</Text>
        <Text style={s.muted}>
          Moving from another preview or device? Export there first. Review the
          counts here before replacing your records.
        </Text>
        <Field
          label="Recovery key"
          autoCorrect={false}
          autoCapitalize="none"
          secureTextEntry
          value={secret}
          onChangeText={set}
        />
        <Button
          title="Choose backup file"
          disabled={busy || !validKey(secret.trim())}
          onPress={() => run(restore)}
        />
      </View>
    </Page>
  );
}
