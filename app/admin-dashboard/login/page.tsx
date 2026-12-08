"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import "./adminlogin.component.css";

export default function AdminLogin() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error ?? "Invalid email or password.");
        return;
      }
      router.push("/admin-dashboard/car-details");
    } catch {
      setErrorMessage("Could not sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center w-full justify-center bg-gray-50 font-[sans-serif]">
      <div className="flex min-h-screen flex-col items-center justify-center px-4 py-6">
        <div className="w-full max-w-md">
          <div className="rounded-2xl bg-white p-8 shadow">
            <h2 className="text-center text-2xl font-bold text-gray-800">
              Login to Admin Dashboard
            </h2>
            <form onSubmit={handleLogin} className="mt-8 space-y-4">
              {errorMessage && (
                <p className="text-red-500 text-sm text-center">
                  {errorMessage}
                </p>
              )}
              <div>
                <label className="mb-2 block text-sm text-gray-800">
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-md border border-gray-300 px-4 py-3 text-sm text-gray-800 outline-none"
                  placeholder="Enter email"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-800">
                  Password
                </label>
                <div className="flex items-center rounded-md border border-gray-300 px-4 py-3 space-x-2">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full text-sm text-gray-800 outline-none"
                    placeholder="Enter password"
                  />
                  <div
                    className="cursor-pointer"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <Visibility className="icon-gray" />
                    ) : (
                      <VisibilityOff className="icon-gray" />
                    )}
                  </div>
                </div>
              </div>

              <div className="!mt-8">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-[#5E8EFF] px-4 py-3 text-sm tracking-wide text-white hover:bg-blue-700 focus:outline-none disabled:opacity-60"
                >
                  {submitting ? "Signing in…" : "Login"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
