/**
 * Secure Record Viewer config loader.
 * Reads viewer.config.json (gitignored). Falls back to viewer.config.example.json in dev.
 */
import { readFileSync } from "fs"
import { join } from "path"

export type ColumnDef = {
  fieldCode: string
  label: string
}

export type AppConfig = {
  id: string
  label: string
  defaultQuery: string
  columns: ColumnDef[]
}

type ViewerConfig = { apps: AppConfig[] }

let _cache: ViewerConfig | null = null

export function getViewerConfig(): ViewerConfig {
  if (_cache) return _cache

  for (const filename of ["viewer.config.json", "viewer.config.example.json"]) {
    try {
      const raw = readFileSync(join(process.cwd(), filename), "utf-8")
      _cache = JSON.parse(raw) as ViewerConfig
      return _cache
    } catch {
      // try next candidate
    }
  }

  return { apps: [] }
}

export function getAppConfig(appId: string): AppConfig | undefined {
  return getViewerConfig().apps.find((a) => a.id === appId)
}
