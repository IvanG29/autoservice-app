"use client";

import { useActionState, useState } from "react";
import { loginAction, registerClientAction } from "@/app/auth-actions";
import Link from "next/link";

export default function LoginPage() {
    const [tab, setTab] = useState<"login" | "register">("login");
    const [loginState, loginFormAction, isLoginPending] = useActionState(loginAction, null);
    const [regState, regFormAction, isRegPending] = useActionState(registerClientAction, null);

    return (
        <div className="min-h-screen bg-[#0B0E11] text-zinc-100 flex flex-col items-center justify-center p-4">
            <Link href="/" className="flex items-center gap-2.5 mb-8">
                <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-[#0B0E11] font-black text-sm">
                    ⚙
                </div>
                <span className="text-lg font-bold tracking-wide">СТО-КОНТРОЛЬ</span>
            </Link>

            <div className="w-full max-w-md bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 space-y-6">
                {/* Переключатель Вход / Регистрация */}
                <div className="grid grid-cols-2 bg-[#0B0E11] border border-[#1E2530] rounded-xl p-1 text-xs font-medium">
                    <button
                        type="button"
                        onClick={() => setTab("login")}
                        className={`py-2 rounded-lg transition ${tab === "login"
                                ? "bg-emerald-500 text-[#0B0E11] font-semibold"
                                : "text-zinc-400 hover:text-zinc-200"
                            }`}
                    >
                        Вход в систему
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab("register")}
                        className={`py-2 rounded-lg transition ${tab === "register"
                                ? "bg-emerald-500 text-[#0B0E11] font-semibold"
                                : "text-zinc-400 hover:text-zinc-200"
                            }`}
                    >
                        Регистрация клиента
                    </button>
                </div>

                {tab === "login" ? (
                    <form action={loginFormAction} className="space-y-4 text-xs">
                        <div className="text-zinc-400">
                            Войдите как клиент для записи на ремонт или как сотрудник автосервиса.
                        </div>

                        {loginState?.error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
                                {loginState.error}
                            </div>
                        )}

                        <div>
                            <label className="block text-zinc-400 mb-1">Телефон или Email</label>
                            <input
                                name="login"
                                required
                                placeholder="+7 (999) 000-00-00"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1">Пароль</label>
                            <input
                                name="password"
                                type="password"
                                required
                                placeholder="••••••••"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoginPending}
                            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-bold transition disabled:opacity-50"
                        >
                            {isLoginPending ? "Вход..." : "Войти"}
                        </button>
                    </form>
                ) : (
                    <form action={regFormAction} className="space-y-4 text-xs">
                        <div className="text-zinc-400">
                            Создайте аккаунт клиента, чтобы записать автомобиль на обслуживание.
                        </div>

                        {regState?.error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
                                {regState.error}
                            </div>
                        )}

                        <div>
                            <label className="block text-zinc-400 mb-1">Ваше имя и фамилия</label>
                            <input
                                name="fullName"
                                required
                                placeholder="Иван Петров"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1">Номер телефона</label>
                            <input
                                name="phone"
                                required
                                placeholder="+7 (999) 123-45-67"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1">Придумайте пароль</label>
                            <input
                                name="password"
                                type="password"
                                required
                                placeholder="Минимум 4 символа"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isRegPending}
                            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-bold transition disabled:opacity-50"
                        >
                            {isRegPending ? "Регистрация..." : "Зарегистрироваться и перейти к записи"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
