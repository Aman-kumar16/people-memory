import { xchacha20poly1305 } from "@noble/ciphers/chacha.js";
import {
  bytesToHex,
  hexToBytes,
  equalBytes,
  concatBytes,
} from "@noble/ciphers/utils.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { fromByteArray, toByteArray } from "base64-js";
const encode = (s: string) => new TextEncoder().encode(s);
export const limit = 16 * 1024 * 1024;
export function seal(book: unknown, key: Uint8Array, nonce: Uint8Array) {
  const bytes = encode(JSON.stringify(book));
  if (bytes.length > limit - 40) throw Error("Backup exceeds 16 MiB");
  const payload = xchacha20poly1305(key, nonce).encrypt(bytes);
  return {
    key: bytesToHex(key),
    file: "PM1." + fromByteArray(concatBytes(nonce, payload)),
  };
}
export function open(file: string, secret: string) {
  if (
    !file.startsWith("PM1.") ||
    file.length > 4 + 4 * Math.ceil(limit / 3) ||
    !/^[a-f0-9]{64}$/i.test(secret)
  )
    throw Error("Invalid format");
  const bytes = toByteArray(file.slice(4));
  if (bytes.length > limit || fromByteArray(bytes) !== file.slice(4))
    throw Error("Invalid encoding");
  const plain = xchacha20poly1305(
    hexToBytes(secret),
    bytes.slice(0, 24),
  ).decrypt(bytes.slice(24));
  return JSON.parse(new TextDecoder().decode(plain)) as unknown;
}
export function pinRecord(pin: string, pepper: Uint8Array) {
  if (!/^\d{6}$/.test(pin)) throw Error("Use six digits");
  return {
    pepper: bytesToHex(pepper),
    hash: bytesToHex(sha256(concatBytes(pepper, encode(pin)))),
    tries: 0,
    until: 0,
  };
}
export type Pin = ReturnType<typeof pinRecord>;
export function attempt(record: Pin, pin: string, now: number) {
  if (now < record.until) throw Error("Locked");
  const ok =
    /^\d{6}$/.test(pin) &&
    equalBytes(
      hexToBytes(record.hash),
      hexToBytes(pinRecord(pin, hexToBytes(record.pepper)).hash),
    );
  const tries = ok ? 0 : record.tries + 1;
  return {
    ok,
    next: {
      ...record,
      tries,
      until: tries < 5 ? 0 : now + Math.min(300000, 30000 * 2 ** (tries - 5)),
    },
  };
}
