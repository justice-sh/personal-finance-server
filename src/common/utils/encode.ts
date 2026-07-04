import { randomBytes, scrypt as _scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(_scrypt);
const KEYLEN = 64;
const SALT_SIZE = 16;

type HashValue = `${string}:${string}`;

async function hash(value: string): Promise<HashValue> {
  const salt = randomBytes(SALT_SIZE).toString('hex');
  const derivedKey = (await scrypt(value, salt, KEYLEN)) as Buffer;

  return `${salt}:${derivedKey.toString('hex')}`;
}

async function verifyHash(value: string, hashedValue: string): Promise<boolean> {
  const [salt, storedHash] = hashedValue.split(':');
  if (!salt || !storedHash) return false;

  const derivedKey = (await scrypt(value, salt, KEYLEN)) as Buffer;
  const storedBuffer = Buffer.from(storedHash, 'hex');

  if (storedBuffer.length !== derivedKey.length) return false;

  return timingSafeEqual(storedBuffer, derivedKey);
}

export const encode = {
  hash,
  verifyHash,
};
