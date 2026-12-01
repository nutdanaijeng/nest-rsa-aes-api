# nest-rsa-aes-api

NestJS API service that encrypts and decrypts data with hybrid encryption
(AES-256-GCM for the payload, RSA for the AES key).

- `POST /get-encrypt-data` — encrypt a payload
- `POST /get-decrypt-data` — decrypt it back
- `GET /api-docs` — Swagger API document

## Requirements

- Node.js 18 or later
- npm

## How to start the service

### 1. Install dependencies

```bash
npm install
```

### 2. Add the RSA key pair

Generate a key pair at https://cryptotools.net/rsagen (2048 bit) and save them as

```
keys/private.pem
keys/public.pem
```

Or generate them locally:

```bash
npm run generate-keys
```

Key paths can be changed with environment variables (see `.env.example`):

| Variable | Default |
|---|---|
| `PORT` | `3000` |
| `PRIVATE_KEY_PATH` | `keys/private.pem` |
| `PUBLIC_KEY_PATH` | `keys/public.pem` |

### 3. Start

Development:

```bash
npm start
```

Production build:

```bash
npm run build
npm run start:prod
```

Then open:

- API: http://localhost:3000
- Swagger: http://localhost:3000/api-docs

## How to run unit tests

```bash
npm test
```

With coverage:

```bash
npm run test:cov
```

Tests generate their own RSA key pair, so no key files are needed to run them.

- `src/crypto/crypto.service.spec.ts` — unit tests for the encryption logic
- `test/app.e2e-spec.ts` — tests through the NestJS HTTP server with supertest
  (Swagger, both APIs, validation and error responses)

## API

All responses follow the same format:

```json
{ "successful": true, "error_code": "", "data": { } }
```

On error, `successful` is `false`, `error_code` is set and `data` is `null`.

### POST /get-encrypt-data

Request:

```json
{ "payload": "hello world" }
```

`payload` is required, must be a string, 0 - 2000 characters.

Steps:

1. Validate the request payload
2. Create an AES-256 key from random bytes
3. `data2` = payload encrypted with the AES key (AES-256-GCM)
4. `data1` = AES key encrypted with the RSA private key
5. Respond with `data1` and `data2`

Response:

```json
{
  "successful": true,
  "error_code": "",
  "data": { "data1": "<base64>", "data2": "<base64>" }
}
```

### POST /get-decrypt-data

Request: the `data1` and `data2` returned by `/get-encrypt-data` (both required strings).

```json
{ "data1": "<base64>", "data2": "<base64>" }
```

Steps:

1. Validate the request payload
2. Get the AES key by decrypting `data1` with the RSA public key
3. Get the payload by decrypting `data2` with the AES key
4. Respond with the payload

Response:

```json
{ "successful": true, "error_code": "", "data": { "payload": "hello world" } }
```

### Example with curl

```bash
curl -X POST http://localhost:3000/get-encrypt-data \
  -H "Content-Type: application/json" \
  -d '{"payload":"hello world"}'
```

### Error codes

| HTTP | error_code | When |
|---|---|---|
| 400 | `INVALID_REQUEST` | Request body does not match the spec |
| 400 | `DECRYPT_FAILED` | `data1` / `data2` cannot be decrypted (wrong key, tampered or mismatched data) |
| 404 | `NOT_FOUND` | Unknown route |
| 500 | `ENCRYPT_FAILED` | Encryption failed (for example an invalid private key) |
| 500 | `INTERNAL_ERROR` | Unexpected error |

## Design notes

- `data2` format: base64 of `iv (12 bytes) | auth tag (16 bytes) | ciphertext`.
  AES-GCM is used so that a modified `data2` is detected and rejected instead of
  returning wrong data.
- A new AES key and IV are generated for every request.
- `data1` uses RSA PKCS#1 v1.5 padding, because encrypting with the private key
  and decrypting with the public key (as the spec requires) is a signature-style
  RSA operation, which Node.js supports with this padding.
- Encrypting with the private key means anyone with the public key can read the
  AES key. This proves the data came from this service, but does not keep it
  secret from public key holders. To keep data confidential from clients, the
  usual design is the reverse: encrypt with the public key, decrypt with the
  private key. This project follows the given spec.
