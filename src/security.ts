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
// PM1 uses an authenticated ciphertext with a prepended nonce.
const prefix = "PM1.";
export const keyBytes = 32;
export const nonceBytes = xchacha20poly1305.nonceLength;
const overhead = nonceBytes + xchacha20poly1305.tagLength;
export const maxBackupMiB = 16;
const limit = maxBackupMiB * 1024 ** 2;
// Each block of three bytes becomes four Base64 characters.
export const maxFileBytes = prefix.length + 4 * Math.ceil(limit / 3);
export const validKey = (s: string) =>
  s.length === keyBytes * 2 && /^[a-f0-9]+$/i.test(s);
export const pinDigits = 6;
export const pinSaltBytes = 32;
const validPin = (pin: string) => pin.length === pinDigits && /^\d+$/.test(pin);
const lockAfter = 5;
const initialDelayMs = 30_000;
const maxDelayMs = 300_000;
export function seal(book: unknown, key: Uint8Array, nonce: Uint8Array) {
  const bytes = encode(JSON.stringify(book));
  if (bytes.length > limit - overhead) throw Error("Backup too large");
  const payload = xchacha20poly1305(key, nonce).encrypt(bytes);
  return {
    key: bytesToHex(key),
    file: prefix + fromByteArray(concatBytes(nonce, payload)),
  };
}
export function open(file: string, secret: string) {
  if (
    !file.startsWith(prefix) ||
    file.length > maxFileBytes ||
    !validKey(secret)
  )
    throw Error("Invalid format");
  const bytes = toByteArray(file.slice(prefix.length));
  if (
    bytes.length < overhead ||
    bytes.length > limit ||
    fromByteArray(bytes) !== file.slice(prefix.length)
  )
    throw Error("Invalid encoding");
  const plain = xchacha20poly1305(
    hexToBytes(secret),
    bytes.slice(0, nonceBytes),
  ).decrypt(bytes.slice(nonceBytes));
  return JSON.parse(new TextDecoder().decode(plain)) as unknown;
}
export function pinRecord(pin: string, pepper: Uint8Array) {
  if (!validPin(pin)) throw Error("Use six digits");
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
    validPin(pin) &&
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
      until:
        tries < lockAfter
          ? 0
          : now +
            Math.min(maxDelayMs, initialDelayMs * 2 ** (tries - lockAfter)),
    },
  };
}
