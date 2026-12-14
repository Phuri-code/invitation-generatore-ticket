"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";

interface AuthValues {
  fullName: string;
  email: string;
  password: string;
}

export function AuthForm({
  mode,
  nextPath = "/dashboard",
}: {
  mode: "login" | "register";
  nextPath?: string;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthValues>({
    defaultValues: { fullName: "", email: "", password: "" },
  });

  const submit = async (values: AuthValues) => {
    setServerError(null);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "register"
            ? values
            : { email: values.email, password: values.password },
        ),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setServerError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.replace(mode === "register" ? "/dashboard/new" : nextPath);
      router.refresh();
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    }
  };

  const signInDemo = async () => {
    setServerError(null);
    setDemoLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "demo@khmervows.com", password: "Demo1234!" }),
      });
      if (!response.ok) {
        setServerError("The demo account is unavailable. Try registering instead.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      {mode === "register" && (
        <div>
          <label className="field-label" htmlFor="fullName">Full name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
            <input
              id="fullName"
              className="field pl-10"
              placeholder="Sok Dara"
              autoComplete="name"
              {...register("fullName", {
                required: "Please enter your full name",
                minLength: { value: 2, message: "Please enter your full name" },
              })}
            />
          </div>
          {errors.fullName && <p className="field-hint text-wine-600">{errors.fullName.message}</p>}
        </div>
      )}

      <div>
        <label className="field-label" htmlFor="email">Email address</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
          <input
            id="email"
            type="email"
            className="field pl-10"
            placeholder="you@example.com"
            autoComplete="email"
            {...register("email", {
              required: "Please enter your email",
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" },
            })}
          />
        </div>
        {errors.email && <p className="field-hint text-wine-600">{errors.email.message}</p>}
      </div>

      <div>
        <label className="field-label" htmlFor="password">Password</label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/30" />
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            className="field pl-10 pr-11"
            placeholder={mode === "register" ? "At least 8 characters" : "Your password"}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            {...register("password", {
              required: "Please enter your password",
              minLength: mode === "register" ? { value: 8, message: "Use at least 8 characters" } : undefined,
            })}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-ink/40 hover:text-ink"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && <p className="field-hint text-wine-600">{errors.password.message}</p>}
        {mode === "register" && !errors.password && (
          <p className="field-hint">Use at least 8 characters with a letter and a number.</p>
        )}
      </div>

      {serverError && (
        <div className="rounded-xl border border-wine-200 bg-wine-50 px-3.5 py-2.5 text-xs text-wine-700">
          {serverError}
        </div>
      )}

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {mode === "register" ? "Create my account" : "Sign in"}
      </button>

      {mode === "login" && (
        <>
          <div className="flex items-center gap-3 py-1 text-[10px] uppercase tracking-[0.2em] text-ink/30">
            <span className="h-px flex-1 bg-black/10" /> or <span className="h-px flex-1 bg-black/10" />
          </div>
          <button
            type="button"
            onClick={signInDemo}
            disabled={demoLoading}
            className="btn-outline w-full"
          >
            {demoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Explore the demo account"}
          </button>
          <p className="text-center text-[10px] text-ink/35">
            Demo: demo@khmervows.com · Demo1234!
          </p>
        </>
      )}

      <p className="pt-2 text-center text-xs text-ink/50">
        {mode === "register" ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-gold-700 hover:underline">Sign in</Link>
          </>
        ) : (
          <>
            New to Khmer Vows?{" "}
            <Link href="/register" className="font-semibold text-gold-700 hover:underline">
              Create an account
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
