# Local architecture

Expo Router stack → shared native controls and forms → synchronous repository → Drizzle on Expo SQLite. One connection enables foreign keys before migrations. A small personal address book fits in memory. Refresh a snapshot after writes, derive previews, filtering and ordering in JS. IDs are local integers. People own conversations and facts by cascading foreign keys. Facts reference reusable labels, with deletion restricted until reassigned or removed. Conversations and tags join through a composite key. Tag deletion cascades only to links. Index history by person and timestamp and reverse tag and label lookups. Store compressed JPEGs as base64 alongside people for atomic replacement. This trades memory for simpler backup consistency.

Use generated SQL with a bundled journal, applied once in order inside a transaction. Validate decrypted snapshots before replacing rows in a single transaction. PIN state is device-only and survives restore. No cloud dependency.
