import { readFileSync, writeFileSync } from "node:fs";
const read = (name) => readFileSync("drizzle/" + name, "utf8");
writeFileSync(
  "src/migrations.json",
  JSON.stringify(
    JSON.parse(read("meta/_journal.json")).entries.map(({ tag }) =>
      read(tag + ".sql").replaceAll("\r\n", "\n"),
    ),
    null,
    2,
  ) + "\n",
);
