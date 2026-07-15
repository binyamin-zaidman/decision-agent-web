import { hash, verify, Algorithm } from "@node-rs/argon2";

const options = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1
};

function hashPassword(plain: string): Promise<string> {
  return hash(plain, options);
}

function verifyPassword(hashString: string, plain: string): Promise<boolean> {
  return verify(hashString, plain);
}

export default {
  hashPassword,
  verifyPassword
};
