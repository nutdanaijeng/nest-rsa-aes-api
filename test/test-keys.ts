import { generateKeyPairSync } from 'crypto';
import { RsaKeys } from '../src/crypto/rsa-keys';

export function createTestKeys(): RsaKeys {
  return generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
}
