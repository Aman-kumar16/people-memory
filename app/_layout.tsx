import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Data } from "../src/context";
import { green, paper } from "../src/ui";
import { Gate } from "../src/gate";
export default function Layout() {
  return (
    <Gate>
      <StatusBar style="dark" />
      <Data>
        <Stack
          screenOptions={{
            headerTintColor: green,
            headerShadowVisible: false,
            headerStyle: { backgroundColor: paper },
            contentStyle: { backgroundColor: paper },
            headerBackButtonDisplayMode: "minimal",
          }}
        >
          {Object.entries({
            index: "People",
            person: "Profile",
            edit: "Person",
            conversation: "Conversation",
            record: "Record conversation",
            fact: "Personal detail",
            settings: "Settings",
            terms: "Manage",
            backup: "Encrypted backup",
          }).map(([name, title]) => (
            <Stack.Screen
              key={name}
              name={name}
              options={{ title, headerShown: name !== "index" }}
            />
          ))}
        </Stack>
      </Data>
    </Gate>
  );
}
