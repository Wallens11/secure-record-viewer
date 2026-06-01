"use client"
import { useState, useMemo } from "react"
import type { ColumnDef } from "@/src/lib/config"

type Props = {
  records: Record<string, unknown>[]
  columns: ColumnDef[]
  totalCount?: number
}

/** Extract the display value from a record source field object { value: ... } */
function cellValue(record: Record<string, unknown>, fieldCode: string): string {
  const field = record[fieldCode] as { value?: unknown } | undefined
  if (!field) return "—"
  const v = field.value
  if (v === null || v === undefined || v === "") return "—"
  if (Array.isArray(v)) return v.join(", ") || "—"
  return String(v)
}

export default function RecordsTable({ records, columns, totalCount }: Props) {
  const [search, setSearch] = useState("")

  // If no column config provided, auto-detect from first record (skip system fields)
  const cols: ColumnDef[] = useMemo(() => {
    if (columns.length > 0) return columns
    const sample = records[0] ?? {}
    return Object.keys(sample)
      .filter((k) => !["$id", "$revision"].includes(k))
      .slice(0, 8)
      .map((k) => ({ fieldCode: k, label: k }))
  }, [columns, records])

  const filtered = useMemo(() => {
    if (!search.trim()) return records
    const q = search.toLowerCase()
    return records.filter((r) =>
      cols.some((c) => cellValue(r, c.fieldCode).toLowerCase().includes(q))
    )
  }, [records, cols, search])

  if (records.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
        <p className="text-sm text-gray-400">No records found</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="flex items-center justify-between gap-4">
        <input
          type="search"
          placeholder="Search records…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-300"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="text-xs text-gray-400 hover:text-gray-700 transition-colors shrink-0"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {cols.map((c) => (
                  <th
                    key={c.fieldCode}
                    className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap bg-gray-50/50"
                  >
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((record, i) => (
                <tr
                  key={i}
                  className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors last:border-0"
                >
                  {cols.map((c) => (
                    <td
                      key={c.fieldCode}
                      className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap"
                    >
                      {cellValue(record, c.fieldCode)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-gray-50 bg-gray-50/50 flex items-center justify-between">
          <p className="text-xs text-gray-400">
            {search
              ? `${filtered.length} of ${records.length} records`
              : `${records.length} record${records.length !== 1 ? "s" : ""}${
                  totalCount && totalCount > records.length
                    ? ` (${totalCount} total)`
                    : ""
                }`}
          </p>
          <p className="text-xs text-gray-300">
            {cols.length} column{cols.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>
    </div>
  )
}
