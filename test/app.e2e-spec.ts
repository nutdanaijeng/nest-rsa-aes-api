import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { RSA_KEYS } from '../src/crypto/rsa-keys';
import { setupApp } from '../src/setup-app';
import { createTestKeys } from './test-keys';

describe('HTTP server (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(RSA_KEYS)
      .useValue(createTestKeys())
      .compile();
    app = moduleRef.createNestApplication({ logger: false });
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  describe('GET /api-docs', () => {
    it('serves the Swagger UI', async () => {
      const res = await http().get('/api-docs').redirects(1);
      expect(res.status).toBe(200);
      expect(res.text.toLowerCase()).toContain('swagger');
    });

    it('documents both APIs', async () => {
      const res = await http().get('/api-docs-json');
      expect(res.status).toBe(200);
      expect(Object.keys(res.body.paths).sort()).toEqual(['/get-decrypt-data', '/get-encrypt-data']);
    });
  });

  describe('POST /get-encrypt-data', () => {
    it('returns data1 and data2', async () => {
      const res = await http().post('/get-encrypt-data').send({ payload: 'hello world' });
      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        successful: true,
        error_code: '',
        data: { data1: expect.any(String), data2: expect.any(String) },
      });
    });

    it('accepts an empty payload (0 characters)', async () => {
      const res = await http().post('/get-encrypt-data').send({ payload: '' });
      expect(res.status).toBe(200);
      expect(res.body.successful).toBe(true);
    });

    it('accepts exactly 2000 characters', async () => {
      const res = await http().post('/get-encrypt-data').send({ payload: 'x'.repeat(2000) });
      expect(res.status).toBe(200);
    });

    it.each([
      ['missing payload', {}],
      ['payload is null', { payload: null }],
      ['payload is not a string', { payload: 123 }],
      ['payload longer than 2000 characters', { payload: 'x'.repeat(2001) }],
    ])('rejects %s', async (_label, body) => {
      const res = await http().post('/get-encrypt-data').send(body);
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ successful: false, error_code: 'INVALID_REQUEST', data: null });
    });
  });

  describe('POST /get-decrypt-data', () => {
    it('returns the original payload from data1 and data2', async () => {
      const payload = 'สวัสดี PRIMO 🎉';
      const enc = await http().post('/get-encrypt-data').send({ payload });
      const res = await http().post('/get-decrypt-data').send(enc.body.data);
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ successful: true, error_code: '', data: { payload } });
    });

    it.each([
      ['missing data1', { data2: 'abc' }],
      ['missing data2', { data1: 'abc' }],
      ['empty data1', { data1: '', data2: 'abc' }],
      ['data2 is not a string', { data1: 'abc', data2: 1 }],
    ])('rejects %s', async (_label, body) => {
      const res = await http().post('/get-decrypt-data').send(body);
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ successful: false, error_code: 'INVALID_REQUEST', data: null });
    });

    it('returns DECRYPT_FAILED for data that cannot be decrypted', async () => {
      const res = await http().post('/get-decrypt-data').send({ data1: 'aGVsbG8=', data2: 'd29ybGQ=' });
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ successful: false, error_code: 'DECRYPT_FAILED', data: null });
    });
  });

  it('returns the response format for unknown routes', async () => {
    const res = await http().get('/unknown');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ successful: false, error_code: 'NOT_FOUND', data: null });
  });
});
