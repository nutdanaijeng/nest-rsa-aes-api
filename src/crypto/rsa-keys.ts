import { readFileSync } from 'fs';
import { resolve } from 'path';

export const RSA_KEYS = Symbol('RSA_KEYS');

export interface RsaKeys {
  privateKey: string;
  publicKey: string;
}

export function loadRsaKeysFromFiles(): RsaKeys {
  const privatePath = resolve(process.env.PRIVATE_KEY_PATH ?? 'keys/private.pem');
  const publicPath = resolve(process.env.PUBLIC_KEY_PATH ?? 'keys/public.pem');
  try {
    return {
      privateKey: readFileSync(privatePath, 'utf8'),
      publicKey: readFileSync(publicPath, 'utf8'),
    };
  } catch {
    throw new Error(
      `Cannot read RSA keys. Put them at ${privatePath} and ${publicPath} ` +
        '(generate at https://cryptotools.net/rsagen or run "npm run generate-keys").',
    );
  }
}
