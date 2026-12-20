Use native Windows with VS Code and Command Prompt for local development. Keep npm scripts portable to Ubuntu CI. Start Expo Go with npm start.
Keep People Memory local and Expo Go compatible. Never log records, secrets or backup contents. Use synthetic fixtures only.
Keep routes thin, share controls, and validate writes at the persistence boundary. Generate additive Drizzle migrations with npm run generate and inspect the SQL before committing. Never edit a released migration.
Run npm run check and export both native bundles before release. Track hardware-only checks separately in docs/testing.md.
Reviewed expo/skills at 759923e. Consult expo-native-ui and expo-router for layout/navigation, expo-dev-client and eas-update for distribution decisions. Avoid installing scripts or linking remote accounts automatically.
Use plain ASCII characters and straight quotes in English prose and comments. Use natural sentences or lists. Avoid double hyphens, long dashes, middle dots and periods as decorative separators.
