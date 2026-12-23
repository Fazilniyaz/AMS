import { AuthGate } from "@/components/AuthGate";
import { Nav } from "@/components/Nav";

/**
 * Everything in this group is behind the passcode. /login sits outside it, so
 * the gate never has to special-case its own sign-in screen.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col">
      <Nav />
      <AuthGate>
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
          {children}
        </main>
      </AuthGate>
    </div>
  );
}
