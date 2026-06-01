/**
 * POST /api/auth
 * Exchange a Secure Record Viewer access token for a session.
 * Token is validated against Supabase, then a short-lived session cookie is set.
 */
import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { decryptToken } from "@/src/lib/token"

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceRoleKey) {
    throw new Error("Supabase environment is not configured")
  }
  return createClient(url, serviceRoleKey)
}

export async function POST(req: NextRequest) {
  const { token } = await req.json()
  if (!token) return NextResponse.json({ error: "token required" }, { status: 400 })

  // 1. Decrypt token payload
  const payload = decryptToken(token)
  if (!payload) return NextResponse.json({ error: "invalid token" }, { status: 401 })

  let parsed: { userId: string; appId: string; expiresAt: number }
  try {
    parsed = JSON.parse(payload)
  } catch {
    return NextResponse.json({ error: "malformed token" }, { status: 401 })
  }

  // 2. Check expiry
  if (Date.now() > parsed.expiresAt) {
    return NextResponse.json({ error: "token expired" }, { status: 401 })
  }

  // 3. Verify token exists in Supabase (allows revocation)
  const { data, error } = await getSupabase()
    .from("secure_record_viewer_tokens")
    .select("id, revoked")
    .eq("user_id", parsed.userId)
    .eq("app_id", parsed.appId)
    .single()

  if (error || !data || data.revoked) {
    return NextResponse.json({ error: "token not found or revoked" }, { status: 401 })
  }

  // 4. Set session cookie
  const res = NextResponse.json({ ok: true, userId: parsed.userId, appId: parsed.appId })
  res.cookies.set("srv_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 hours
  })
  return res
}
