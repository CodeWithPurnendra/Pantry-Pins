"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
    const isLogin = mode === "login";
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await fetch(`/api/auth/${mode}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error ?? "Something went wrong");
                return;
            }
            router.push("/");
            router.refresh();
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    const inputClass =
        "w-full rounded-xl border border-[#e6d9cc] bg-[#fffaf4] px-4 py-3 text-base text-[#2a1a14] outline-none transition placeholder:text-[#a8998c] focus:border-[#e8553d] focus:ring-4 focus:ring-[#e8553d]/15";

    return (
        <main className="flex min-h-[calc(100vh-72px)] items-center justify-center px-4 py-10">
            <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
                {/* Left panel with photo (hidden on phones) */}
                <div className="relative hidden min-h-[560px] md:block">
                    <Image
                        src="/auth-bg.jpg"
                        alt="Fresh tomatoes held in brown paper"
                        fill
                        priority
                        sizes="(min-width: 768px) 440px, 0px"
                        className="object-cover object-center"
                    />
                    {/* Dark gradient so the text stays readable */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />

                    <div className="relative flex h-full flex-col justify-between p-10">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8553d] text-lg font-bold text-white">
                            PP
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold leading-tight text-white">
                                Start from what is already in your kitchen.
                            </h2>
                            <div className="mt-5 flex flex-wrap gap-2">
                                {["Chicken", "Tomato", "Garlic", "Rice", "Onions", "Ginger"].map((item) => (
                                    <span
                                        key={item}
                                        className="rounded-full bg-white/90 px-3 py-1 text-sm font-medium text-[#2a1a14]"
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="p-8 sm:p-12">
                    <h1 className="text-3xl font-bold text-[#2a1a14]">
                        {isLogin ? "Welcome back" : "Create your account"}
                    </h1>
                    <p className="mt-2 text-[#6f5f55]">
                        {isLogin ? "Log in to see your pantry and boards." : "Save recipes and match them with your pantry."}
                    </p>

                    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
                        <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2a1a14]">
                            Email
                            <input
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                                className={inputClass}
                            />
                        </label>

                        <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#2a1a14]">
                            Password
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder={isLogin ? "Your password" : "At least 8 characters"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={isLogin ? undefined : 8}
                                    autoComplete={isLogin ? "current-password" : "new-password"}
                                    className={`${inputClass} pr-16`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((s) => !s)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-[#6f5f55] hover:text-[#2a1a14]"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </label>

                        {error && (
                            <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700" role="alert">
                                {error}
                            </p>
                        )}

                        <button
                            disabled={loading}
                            className="rounded-xl bg-[#e8553d] py-3.5 text-base font-semibold text-white transition hover:bg-[#d4452e] disabled:opacity-60"
                        >
                            {loading ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
                        </button>
                    </form>

                    <p className="mt-6 text-sm text-[#6f5f55]">
                        {isLogin ? "New here? " : "Already have an account? "}
                        <Link href={isLogin ? "/register" : "/login"} className="font-semibold text-[#e8553d] hover:underline">
                            {isLogin ? "Create an account" : "Log in"}
                        </Link>
                    </p>
                </div>
            </div>
        </main>
    );
}