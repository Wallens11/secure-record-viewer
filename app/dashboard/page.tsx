/**
 * Dashboard — server component.
 * Validates session server-side, fetches record source records directly,
 * then passes everything to client components for rendering.
 */
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { decryptToken } from "@/src/lib/token"
import { getRecords } from "@/src/lib/record-source"
import { getAppConfig } from "@/src/lib/config"
import RecordsTable from "@/src/components/RecordsTable"
import LogoutButton from "@/src/components/LogoutButton"

export default async function DashboardPage() {
  // 1. Auth check
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get("srv_session")?.value
  if (!sessionToken) redirect("/login")

  const payload = decryptToken(sessionToken)
  if (!payload) redirect("/login")

  let session: { userId: string; appId: string; expiresAt: number }
  try {
    session = JSON.parse(payload)
  } catch {
    redirect("/login")
  }

  if (Date.now() > session.expiresAt) redirect("/login")

  // 2. Config
  const appConfig = getAppConfig(session.appId)

  // 3. Fetch records (server-side — record source credentials never leave the server)
  let records: Record<string, unknown>[] = []
  let fetchError: string | null = null

  try {
    records = await getRecords(session.appId, appConfig?.defaultQuery ?? "")
  } catch (err) {
    fetchError = err instanceof Error ? err.message : "Failed to load records"
  }

  const appLabel = appConfig?.label ?? `App ${session.appId}`

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                <span className="text-white text-xs font-bold">S</span>
              </div>
              <span className="font-semibold text-gray-900 text-sm">Secure Record Viewer</span>
            </div>
            <span className="text-gray-300 text-sm">/</span>
            <span className="text-sm text-gray-600 truncate">{appLabel}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:block text-xs text-gray-400 font-mono truncate max-w-32">
              {session.userId}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats row */}
        <div className="mb-6 flex items-end gap-8">
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
              Records
            </p>
            <p className="text-3xl font-bold text-gray-900 tabular-nums">
              {fetchError ? "—" : records.length}
            </p>
          </div>

          {appConfig?.defaultQuery && (
            <div className="pb-0.5">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
                Filter
              </p>
              <code className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded font-mono">
                {appConfig.defaultQuery}
              </code>
            </div>
          )}

          <div className="pb-0.5 ml-auto">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
              Collection
            </p>
            <code className="text-xs text-gray-500 font-mono">{session.appId}</code>
          </div>
        </div>

        {/* Error */}
        {fetchError ? (
          <div className="rounded-2xl bg-red-50 border border-red-100 px-5 py-4">
            <p className="text-sm font-medium text-red-700 mb-1">Failed to load records</p>
            <p className="text-xs text-red-500 font-mono">{fetchError}</p>
          </div>
        ) : (
          <RecordsTable
            records={records}
            columns={appConfig?.columns ?? []}
          />
        )}
      </main>
    </div>
  )
}
