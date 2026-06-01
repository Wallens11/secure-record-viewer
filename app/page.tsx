import { redirect } from "next/navigation"

// Root → always send to dashboard (dashboard will redirect to /login if unauthenticated)
export default function Home() {
  redirect("/dashboard")
}
