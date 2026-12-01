import { generateKeyPairSync } from 'crypto';
import { mkdirSync, writeFileSync } from 'fs';

// Alternative to https://cryptotools.net/rsagen for local setup.
const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});
mkdirSync('keys', { recursive: true });
writeFileSync('keys/private.pem', privateKey);
writeFileSync('keys/public.pem', publicKey);
console.log('Created keys/private.pem and keys/public.pem');
