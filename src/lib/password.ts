import bcrypt from "bcryptjs";

const ROUNDS = 12;

export function hashPassword(plain: string) {
  return bcrypt.hash(plain, ROUNDS);
}

export function comparePassword(plain: string, hashed: string) {
  return bcrypt.compare(plain, hashed);
}
