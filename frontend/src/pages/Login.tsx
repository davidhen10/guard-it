import { useState } from "react";
import api from "../services/api";

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("access_token", response.data.access_token);
      onLogin();
    } catch {
      setError("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  const field =
    "w-full rounded-lg border border-white/[0.25] bg-[#f8fafb] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#2433e0] focus:ring-4 focus:ring-[#2433e0]/15";

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      <section className="relative flex min-h-[220px] flex-col justify-between overflow-hidden bg-[#2433e0] p-8 text-[#fff] sm:p-12">
        <span className="status-pulse h-3 w-3 rounded-full bg-[#ff5a1f]" aria-hidden="true" />
        <div>
          <h1 className="wordmark-reveal text-[clamp(56px,11vw,150px)] font-black leading-[0.9] tracking-tight [font-stretch:150%]">
            Guard
            <br />
            IT
          </h1>
          <p className="mt-6 max-w-sm text-base text-[#fff]/80">
            Watch every device, alert and security event from one screen.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center bg-[#e9edf0] px-6 py-12">
        <div className="w-full max-w-[380px]">
          <h2 className="text-3xl font-black text-white">Sign in</h2>
          <p className="mb-8 mt-2 text-sm text-slate-400">
            Use the account your administrator created for you.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-300">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={field}
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-300">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={field}
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium text-red-400">
                {error} Check both and try again.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#2433e0] py-3 text-sm font-bold text-[#fff] transition hover:bg-[#1b27b8] disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
