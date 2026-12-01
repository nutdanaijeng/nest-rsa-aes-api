import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import {
  constants,
  createCipheriv,
  createDecipheriv,
  privateEncrypt,
  publicDecrypt,
  randomBytes,
} from 'crypto';
import { AppException } from '../common/app-exception';
import { ErrorCode } from '../common/error-codes';
import { RSA_KEYS, RsaKeys } from './rsa-keys';

const AES_ALGORITHM = 'aes-256-gcm';
const AES_KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 12; // recommended IV size for GCM
const AUTH_TAG_LENGTH = 16;

export interface EncryptedData {
  data1: string; // AES key encrypted with the RSA private key (base64)
  data2: string; // payload encrypted with the AES key: base64(iv | authTag | ciphertext)
}

@Injectable()
export class CryptoService {
  constructor(@Inject(RSA_KEYS) private readonly keys: RsaKeys) {}

  encrypt(payload: string): EncryptedData {
    try {
      // Step 2: create AES key from random bytes
      const aesKey = randomBytes(AES_KEY_LENGTH);

      // Step 3: data2 = payload encrypted with the AES key
      const iv = randomBytes(IV_LENGTH);
      const cipher = createCipheriv(AES_ALGORITHM, aesKey, iv);
      const ciphertext = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
      const authTag = cipher.getAuthTag();
      const data2 = Buffer.concat([iv, authTag, ciphertext]).toString('base64');

      // Step 4: data1 = AES key encrypted with the private key
      const data1 = privateEncrypt(
        { key: this.keys.privateKey, padding: constants.RSA_PKCS1_PADDING },
        aesKey,
      ).toString('base64');

      return { data1, data2 };
    } catch {
      throw new AppException(ErrorCode.ENCRYPT_FAILED, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  decrypt(data1: string, data2: string): string {
    try {
      // Step 2: get the AES key by decrypting data1 with the public key
      const aesKey = publicDecrypt(
        { key: this.keys.publicKey, padding: constants.RSA_PKCS1_PADDING },
        Buffer.from(data1, 'base64'),
      );
      if (aesKey.length !== AES_KEY_LENGTH) {
        throw new Error('Invalid AES key length');
      }

      // Step 3: get the payload by decrypting data2 with the AES key
      const raw = Buffer.from(data2, 'base64');
      if (raw.length < IV_LENGTH + AUTH_TAG_LENGTH) {
        throw new Error('data2 is too short');
      }
      const iv = raw.subarray(0, IV_LENGTH);
      const authTag = raw.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
      const ciphertext = raw.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

      const decipher = createDecipheriv(AES_ALGORITHM, aesKey, iv);
      decipher.setAuthTag(authTag);
      return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    } catch {
      throw new AppException(ErrorCode.DECRYPT_FAILED, HttpStatus.BAD_REQUEST);
    }
  }
}
