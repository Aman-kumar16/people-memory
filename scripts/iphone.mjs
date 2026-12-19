import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:net";
import { networkInterfaces } from "node:os";

// Avoid Expo's wildcard-to-specific rebind sequence on WSL Consomme.
// Run Metro on loopback and let Windows own the Wi-Fi listener.
const routes = JSON.parse(
  execFileSync("ip", ["-j", "-4", "route", "show", "default"], {
    encoding: "utf8",
  }),
);
const lan = networkInterfaces()[routes[0]?.dev]?.find(
  (a) => a.family === "IPv4" && !a.internal,
);
if (!lan) throw Error("No default IPv4 interface. Check WSL networking.");
const wifiPort = "8181";
const maxWorkers = "2";
const url = lan.address + ":" + wifiPort;
const port = "18081";
const probe = createServer();
probe.on("error", () => {
  console.error(`Metro port ${port} is busy. Check for an existing server.`);
  process.exitCode = 1;
});
probe.listen(Number(port), "127.0.0.1", () => probe.close(start));
function start() {
  const script = execFileSync(
    "wslpath",
    ["-w", process.cwd() + "/scripts/wifi.mjs"],
    { encoding: "utf8" },
  ).trim();
  const relay = spawn(
    "node.exe",
    [script, lan.address, lan.netmask, port, wifiPort],
    {
      stdio: ["pipe", "pipe", "inherit"],
    },
  );
  let expo;
  relay.on("error", () => {
    console.error("Windows node.exe is required on PATH.");
    process.exitCode = 1;
  });
  relay.once("exit", () => {
    if (expo) expo.kill();
    process.exitCode = 1;
  });
  relay.stdout.once("data", () => {
    console.log("Expo Go: exp://" + url + " (trusted Wi-Fi only)");
    expo = spawn(
      "expo",
      [
        "start",
        "--go",
        "--localhost",
        "--port",
        port,
        "--max-workers",
        maxWorkers,
      ],
      {
        stdio: "inherit",
        env: { ...process.env, EXPO_PACKAGER_PROXY_URL: "http://" + url },
      },
    );
    expo.once("exit", (code) => {
      relay.stdin.end();
      process.exit(code ?? 1);
    });
  });
  for (const sig of ["SIGINT", "SIGTERM"])
    process.once(sig, () => {
      relay.stdin.end();
      expo?.kill(sig);
    });
}
