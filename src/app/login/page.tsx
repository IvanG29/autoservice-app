"use client";

import { Suspense, useActionState, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction, registerClientAction } from "@/app/auth-actions";
import Link from "next/link";

function LoginFormContent() {
    const searchParams = useSearchParams();
    const initialTab = searchParams.get("tab") === "register" ? "register" : "login";

    const [tab, setTab] = useState<"login" | "register">(initialTab);
    const [loginState, loginFormAction, isLoginPending] = useActionState(loginAction, null);
    const [regState, regFormAction, isRegPending] = useActionState(registerClientAction, null);

    useEffect(() => {
        if (searchParams.get("tab") === "register") {
            setTab("register");
        }
    }, [searchParams]);

    return (
        <div className="w-full max-w-md bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 space-y-6 shadow-2xl">
            {/* Переключатель со скользящей изумрудной подложкой */}
            <div className="relative grid grid-cols-2 bg-[#0B0E11] border border-[#1E2530] rounded-xl p-1 text-xs font-medium">
                <div
                    className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-emerald-500 transition-transform duration-300 ease-out ${tab === "register" ? "translate-x-full" : "translate-x-0"
                        }`}
                />

                <button
                    type="button"
                    onClick={() => setTab("login")}
                    className={`relative z-10 py-2 rounded-lg transition-colors duration-200 ${tab === "login" ? "text-[#0B0E11] font-semibold" : "text-zinc-400 hover:text-zinc-200"
                        }`}
                >
                    Вход в систему
                </button>

                <button
                    type="button"
                    onClick={() => setTab("register")}
                    className={`relative z-10 py-2 rounded-lg transition-colors duration-200 ${tab === "register" ? "text-[#0B0E11] font-semibold" : "text-zinc-400 hover:text-zinc-200"
                        }`}
                >
                    Регистрация клиента
                </button>
            </div>

            {/* Плавная смена содержимого формы через key={tab} */}
            <div key={tab} className="animate-page-in">
                {tab === "login" ? (
                    <form action={loginFormAction} className="space-y-4 text-xs">
                        <div className="text-zinc-400 leading-relaxed">
                            Войдите как клиент для записи на ремонт или как сотрудник автосервиса.
                        </div>

                        {loginState?.error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 animate-page-in">
                                {loginState.error}
                            </div>
                        )}

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Телефон или Email</label>
                            <input
                                name="login"
                                required
                                placeholder="+7 (999) 000-00-00"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Пароль</label>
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
                            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-[#0B0E11] font-bold disabled:opacity-50"
                        >
                            {isLoginPending ? "Вход..." : "Войти"}
                        </button>
                    </form>
                ) : (
                    <form action={regFormAction} className="space-y-4 text-xs">
                        <div className="text-zinc-400 leading-relaxed">
                            Создайте аккаунт клиента, чтобы записать автомобиль на обслуживание.
                        </div>

                        {regState?.error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 animate-page-in">
                                {regState.error}
                            </div>
                        )}

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Ваше имя и фамилия</label>
                            <input
                                name="fullName"
                                required
                                placeholder="Иван Петров"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Номер телефона</label>
                            <input
                                name="phone"
                                required
                                placeholder="+7 (999) 123-45-67"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Придумайте пароль</label>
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
                            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-[#0B0E11] font-bold disabled:opacity-50"
                        >
                            {isRegPending ? "Регистрация..." : "Зарегистрироваться и перейти к записи"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-[#0B0E11] text-zinc-100 flex flex-col items-center justify-center p-4">
            <Link href="/" className="flex items-center gap-2.5 mb-8 hover:opacity-90">
                <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-[#0B0E11] font-black text-sm">
                    ⚙
                </div>
                <span className="text-lg font-bold tracking-wide">СТО-КОНТРОЛЬ</span>
            </Link>

            <Suspense fallback={<div className="text-xs text-zinc-500">Загрузка...</div>}>
                <LoginFormContent />
            </Suspense>
        </div>
    );
}
