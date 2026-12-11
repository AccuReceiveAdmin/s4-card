# s4-card

Static PWA that fetches `payload.enc.json`, decrypts it in the browser with a
capability key (from the URL hash `#key=...` or pasted), and renders the HTML.
The key is stored in `localStorage` and removed from the URL after first use.

## Payload format
Common fields: `v`, `updated_at`, `nonce` (b64), `ct` (b64).

- **v1 (legacy)**: key = SHA-256(keyString); `encKey`/`macKey` = HMAC(key, "enc|"/"mac|"+nonce);
  `tag` (hex) = HMAC(macKey, nonce+ct); keystream = HMAC(encKey, nonce+uint32be(counter)).
- **v2 (recommended)**: PBKDF2-SHA256 (`salt` b64, `iter` >= 600000) -> AES-256-GCM,
  `nonce` = 12-byte IV, `ct` includes the GCM tag.

The generator is not in this repo; it must be switched to v2 to benefit from it.
Keys should be long random values (>= 32 random bytes). Treat each email link as a credential and
rotate the key if one leaks. `robots.txt`/`noindex` are not access control.
