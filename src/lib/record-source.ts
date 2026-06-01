/** Server-side client for a generic record source API. */

export type SourceField = { value: unknown; type?: string }
export type SourceRecord = Record<string, SourceField | unknown>

function apiBase() {
  const base = process.env.SOURCE_API_BASE_URL
  if (!base) throw new Error("SOURCE_API_BASE_URL not set")
  return base.replace(/\/$/, "")
}

function headers(): HeadersInit {
  const token = process.env.SOURCE_API_TOKEN
  if (token) return { Authorization: `Bearer ${token}` }

  const user = process.env.SOURCE_BASIC_USERNAME
  const pass = process.env.SOURCE_BASIC_PASSWORD
  if (user && pass) {
    return { Authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString("base64")}` }
  }

  return {}
}

export async function getRecords(
  collectionId: string,
  query = "",
  fields: string[] = []
): Promise<SourceRecord[]> {
  const params = new URLSearchParams()
  if (query) params.set("query", query)
  if (fields.length) params.set("fields", fields.join(","))

  const url = `${apiBase()}/collections/${encodeURIComponent(collectionId)}/records${
    params.toString() ? `?${params}` : ""
  }`
  const res = await fetch(url, { headers: headers() })
  if (!res.ok) throw new Error(`Record source getRecords failed: ${res.status}`)
  const data = await res.json()
  return (data.records ?? data) as SourceRecord[]
}

export async function getRecord(collectionId: string, recordId: string): Promise<SourceRecord> {
  const res = await fetch(
    `${apiBase()}/collections/${encodeURIComponent(collectionId)}/records/${encodeURIComponent(recordId)}`,
    { headers: headers() }
  )
  if (!res.ok) throw new Error(`Record source getRecord failed: ${res.status}`)
  const data = await res.json()
  return (data.record ?? data) as SourceRecord
}

export function fieldValue(record: SourceRecord, code: string): string {
  const field = record[code]
  if (field && typeof field === "object" && "value" in field) {
    return String((field as { value: unknown }).value ?? "")
  }
  return String(field ?? "")
}
