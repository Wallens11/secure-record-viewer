/**
 * GET /api/records?appId=X&query=...
 * Fetch record source records for the authenticated viewer.
 * Validates session cookie before proxying to record source.
 */
import { NextRequest, NextResponse } from "next/server"
import { decryptToken } from "@/src/lib/token"
import { getRecords } from "@/src/lib/record-source"

export async function GET(req: NextRequest) {
  // 1. Validate session
  const sessionToken = req.cookies.get("srv_session")?.value
  if (!sessionToken) return NextResponse.json({ error: "not authenticated" }, { status: 401 })

  const payload = decryptToken(sessionToken)
  if (!payload) return NextResponse.json({ error: "invalid session" }, { status: 401 })

  let session: { userId: string; appId: string; expiresAt: number }
  try { session = JSON.parse(payload) } catch {
    return NextResponse.json({ error: "malformed session" }, { status: 401 })
  }
  if (Date.now() > session.expiresAt) {
    return NextResponse.json({ error: "session expired" }, { status: 401 })
  }

  // 2. Fetch records from record source (server-side — credentials never reach client)
  const appId = req.nextUrl.searchParams.get("appId") ?? session.appId
  const query = req.nextUrl.searchParams.get("query") ?? ""

  // Restrict to the collection the user is authorized for
  if (appId !== session.appId) {
    return NextResponse.json({ error: "collection not authorized" }, { status: 403 })
  }

  try {
    const records = await getRecords(appId, query)
    return NextResponse.json({ records })
  } catch (err) {
    console.error("[records] source fetch failed:", err)
    return NextResponse.json({ error: "fetch failed" }, { status: 500 })
  }
}
