import { Alert, Linking } from "react-native";
import {
  Contact,
  getPermissionsAsync,
  requestPermissionsAsync,
} from "expo-contacts";

function settings(message: string) {
  Alert.alert("Contact access", message, [
    { text: "Cancel", style: "cancel" },
    {
      text: "Open Settings",
      onPress: () =>
        Linking.openSettings().catch(() =>
          Alert.alert(
            "Could not open Settings",
            "You can enter the contact manually.",
          ),
        ),
    },
  ]);
}

export async function pickContact() {
  let limited = false;
  try {
    let access = await getPermissionsAsync();
    if (!access.granted && access.canAskAgain) {
      access = await requestPermissionsAsync();
    }
    // iOS reports restricted access as denied through Expo.
    if (!access.granted || access.accessPrivileges === "none") {
      if (access.canAskAgain) {
        Alert.alert(
          "Contact access denied",
          "Try importing again or enter the contact manually.",
        );
      } else {
        settings(
          "Check contact access in Settings or enter the contact manually. Your device may restrict access.",
        );
      }
      return;
    }
    limited = access.accessPrivileges === "limited";
    const contact = await Contact.presentPicker();
    if (!contact) return;
    return {
      name: await contact.getFullName(),
      phone: (await contact.getPhones())[0]?.number ?? "",
      email: (await contact.getEmails())[0]?.address ?? "",
    };
  } catch {
    if (limited) {
      settings(
        "Choose a contact you have allowed or change your selection in Settings.",
      );
    } else {
      Alert.alert(
        "Contact unavailable",
        "Try again or enter the contact manually.",
      );
    }
  }
}
