/**
 * Token-based access control for Secure Record Viewer.
 * Tokens are issued server-side, encrypted, and stored in Supabase.
 * No record source credentials are ever exposed to the client.
 */
import crypto from "crypto"

const ALGORITHM = "aes-256-gcm"

function encryptionKey(): Buffer | null {
  const raw = process.env.SECURE_RECORD_VIEWER_TOKEN_ENCRYPTION_KEY ?? ""
  if (!raw) return null
  return Buffer.from(raw, "hex")
}

/** Encrypt a plain-text token payload */
export function encryptToken(payload: string): string {
  const key = encryptionKey()
  if (!key) throw new Error("SECURE_RECORD_VIEWER_TOKEN_ENCRYPTION_KEY must be set")
  const iv  = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)
  const encrypted = Buffer.concat([cipher.update(payload, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return [iv.toString("hex"), encrypted.toString("hex"), tag.toString("hex")].join(".")
}

/** Decrypt a token. Returns null if invalid or tampered. */
export function decryptToken(token: string): string | null {
  try {
    const key = encryptionKey()
    if (!key) return null
    const [ivHex, encHex, tagHex] = token.split(".")
    const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(ivHex, "hex"))
    decipher.setAuthTag(Buffer.from(tagHex, "hex"))
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encHex, "hex")),
      decipher.final(),
    ])
    return decrypted.toString("utf8")
  } catch {
    return null
  }
}

/** Generate a secure random token key (run once at setup) */
export function generateKey(): string {
  return crypto.randomBytes(32).toString("hex")
}
