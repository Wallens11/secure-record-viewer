import { Suspense } from "react"
import LoginForm from "./LoginForm"

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">S</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Secure Record Viewer</span>
          </div>
          <p className="text-sm text-gray-500">Enter your access token to view records</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <Suspense
            fallback={
              <div className="space-y-4">
                <div className="h-9 bg-gray-100 rounded-lg animate-pulse" />
                <div className="h-9 bg-gray-100 rounded-lg animate-pulse" />
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Tokens are issued by your administrator.
        </p>
      </div>
    </main>
  )
}
