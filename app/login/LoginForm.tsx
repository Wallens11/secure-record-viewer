"use client"
import { useSearchParams, useRouter } from "next/navigation"
import { useEffect, useState, useRef } from "react"

export default function LoginForm() {
  const params = useSearchParams()
  const router = useRouter()
  const [token, setToken] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const submitted = useRef(false)

  async function submit(t: string) {
    if (!t.trim() || submitted.current) return
    submitted.current = true
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: t.trim() }),
      })

      if (res.ok) {
        router.push("/dashboard")
      } else {
        const data = await res.json()
        setError(data.error ?? "Authentication failed")
        submitted.current = false
      }
    } catch {
      setError("Network error. Please try again.")
      submitted.current = false
    } finally {
      setLoading(false)
    }
  }

  // Auto-submit when token is in URL query param
  useEffect(() => {
    const t = params.get("token")
    if (t) {
      setToken(t)
      submit(t)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); submit(token) }}
      className="space-y-4"
    >
      <div>
        <label htmlFor="token" className="block text-sm font-medium text-gray-700 mb-1.5">
          Access Token
        </label>
        <input
          id="token"
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste your token here"
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-300 font-mono"
          disabled={loading}
          autoFocus
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      {error && (
        <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
          <span className="mt-0.5">⚠</span>
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !token.trim()}
        className="w-full py-2.5 px-4 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Verifying…
          </span>
        ) : (
          "Sign in"
        )}
      </button>
    </form>
  )
}
