import { randomBytes } from 'crypto';

export function generateSecureToken(bytes = 32): string {
  return randomBytes(bytes).toString('hex');
}

export function generateOtp(digits = 6): string {
  const max = 10 ** digits - 1;
  const otp = randomBytes(4).readUInt32BE(0) % (max + 1);
  return otp.toString().padStart(digits, '0');
}
