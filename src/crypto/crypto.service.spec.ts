import { constants, publicDecrypt } from 'crypto';
import { AppException } from '../common/app-exception';
import { ErrorCode } from '../common/error-codes';
import { createTestKeys } from '../../test/test-keys';
import { CryptoService } from './crypto.service';

describe('CryptoService', () => {
  const keys = createTestKeys();
  const service = new CryptoService(keys);

  const expectErrorCode = (fn: () => unknown, code: string) => {
    let error: unknown;
    try {
      fn();
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(AppException);
    expect((error as AppException).getResponse()).toEqual({ successful: false, error_code: code, data: null });
  };

  it.each([
    ['plain text', 'hello world'],
    ['empty string', ''],
    ['Thai and emoji', 'สวัสดีครับ 👋'],
    ['2000 characters', 'a'.repeat(2000)],
  ])('encrypts and decrypts back (%s)', (_label, payload) => {
    const { data1, data2 } = service.encrypt(payload);
    expect(service.decrypt(data1, data2)).toBe(payload);
  });

  it('data1 is a 256-bit AES key encrypted with the private key', () => {
    const { data1 } = service.encrypt('test');
    const aesKey = publicDecrypt(
      { key: keys.publicKey, padding: constants.RSA_PKCS1_PADDING },
      Buffer.from(data1, 'base64'),
    );
    expect(aesKey).toHaveLength(32);
  });

  it('uses a new random AES key and IV on every call', () => {
    const a = service.encrypt('same payload');
    const b = service.encrypt('same payload');
    expect(a.data1).not.toBe(b.data1);
    expect(a.data2).not.toBe(b.data2);
  });

  it('does not put the plain payload in the output', () => {
    const { data1, data2 } = service.encrypt('secret-value');
    expect(Buffer.from(data2, 'base64').toString('utf8')).not.toContain('secret-value');
    expect(data1).not.toContain('secret-value');
  });

  it('fails when data2 was tampered with', () => {
    const { data1, data2 } = service.encrypt('hello');
    const raw = Buffer.from(data2, 'base64');
    raw[raw.length - 1] ^= 0xff;
    expectErrorCode(() => service.decrypt(data1, raw.toString('base64')), ErrorCode.DECRYPT_FAILED);
  });

  it('fails when data1 and data2 come from different requests', () => {
    const a = service.encrypt('first');
    const b = service.encrypt('second');
    expectErrorCode(() => service.decrypt(a.data1, b.data2), ErrorCode.DECRYPT_FAILED);
  });

  it('fails when data1 was encrypted by another key pair', () => {
    const other = new CryptoService(createTestKeys());
    const { data1, data2 } = other.encrypt('hello');
    expectErrorCode(() => service.decrypt(data1, data2), ErrorCode.DECRYPT_FAILED);
  });

  it('fails on input that is not valid ciphertext', () => {
    expectErrorCode(() => service.decrypt('not-base64!!', 'abc'), ErrorCode.DECRYPT_FAILED);
  });

  it('returns ENCRYPT_FAILED when the private key is invalid', () => {
    const broken = new CryptoService({ privateKey: 'invalid', publicKey: keys.publicKey });
    expectErrorCode(() => broken.encrypt('hello'), ErrorCode.ENCRYPT_FAILED);
  });
});
