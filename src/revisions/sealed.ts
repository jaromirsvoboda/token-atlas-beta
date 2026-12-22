// The sealed change log: PBKDF2-SHA-256 to an AES-256-GCM key, shared by the
// page and by scripts/revisions.ts (node strips the types, so: no imports and
// erasable syntax only).

export const ITERATIONS = 600_000

export interface Sealed {
  v: 1
  kdf: 'PBKDF2-SHA-256'
  iterations: number
  salt: string
  iv: string
  data: string
}

export class WrongPassword extends Error {
  constructor() {
    super('wrong password')
    this.name = 'WrongPassword'
  }
}

function toBase64(bytes: Uint8Array): string {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function seal(plaintext: string, password: string): Promise<Sealed> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(password, salt, ITERATIONS)
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext))
  return {
    v: 1,
    kdf: 'PBKDF2-SHA-256',
    iterations: ITERATIONS,
    salt: toBase64(salt),
    iv: toBase64(iv),
    data: toBase64(new Uint8Array(data)),
  }
}

export async function unseal(sealed: Sealed, password: string): Promise<string> {
  if (sealed.v !== 1 || sealed.kdf !== 'PBKDF2-SHA-256') throw new Error('unknown sealed log format')
  const key = await deriveKey(password, fromBase64(sealed.salt), sealed.iterations)
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(sealed.iv) }, key, fromBase64(sealed.data))
    return new TextDecoder().decode(plain)
  } catch (e) {
    // GCM's tag check: a wrong password and a damaged file look the same.
    if ((e as Error).name === 'OperationError') throw new WrongPassword()
    throw e
  }
}
