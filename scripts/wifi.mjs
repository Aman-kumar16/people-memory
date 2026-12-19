// Windows Node process. Close the listener when the WSL parent exits.
import { connect, createServer } from "node:net";
const [host, mask, port, wifiPort] = process.argv.slice(2);
process.stdin.resume();
process.stdin.once("end", () => process.exit());
function subnet(ip) {
  return ip
    .split(".")
    .map((octet, i) => Number(octet) & Number(mask.split(".")[i]))
    .join(".");
}
const relay = createServer((client) => {
  if (!client.remoteAddress || subnet(client.remoteAddress) !== subnet(host)) {
    client.destroy();
    return;
  }
  const metro = connect(Number(port), "127.0.0.1");
  const close = () => {
    client.destroy();
    metro.destroy();
  };
  for (const s of [client, metro]) {
    s.on("error", close);
    s.on("close", close);
  }
  client.pipe(metro).pipe(client);
});
relay.once("error", (error) => {
  console.error("Windows Wi-Fi listener failed:", error.message);
  process.exit(1);
});
relay.listen(Number(wifiPort), host, () => console.log("ready"));
