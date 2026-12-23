"use client";

import { Suspense, startTransition, useActionState, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction, registerClientAction } from "@/app/auth-actions";
import { ArrowLeft, Cog } from "lucide-react";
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

    const handleQuickDemoLogin = () => {
        const fd = new FormData();
        fd.set("login", "+7 (999) 000-00-99");
        fd.set("password", "demo123");
        startTransition(() => {
            loginFormAction(fd);
        });
    };


    return (
        <div className="w-full max-w-md bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 space-y-6 shadow-2xl">
            {/* Переключатель вкладок со скользящей изумрудной подложкой */}
            <div className="relative grid grid-cols-2 bg-[#0B0E11] border border-[#1E2530] rounded-xl p-1 text-xs font-medium">
                <div
                    className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-emerald-500 transition-transform duration-500 ease-out ${tab === "register" ? "translate-x-full" : "translate-x-0"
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

            {/* Плавная смена формы при переключении */}
            <div key={tab} className="animate-page-in">
                {tab === "login" ? (
                    <form action={loginFormAction} className="space-y-4 text-xs">
                        <div className="text-zinc-400 leading-relaxed">
                            Войдите как клиент для записи на ремонт или как сотрудник автосервиса.
                        </div>

                        {loginState?.error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
                                {loginState.error}
                            </div>
                        )}

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Телефон или Email</label>
                            <input
                                name="login"
                                required
                                placeholder="+7 (999) 000-00-01"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Пароль</label>
                            <input
                                name="password"
                                type="password"
                                required
                                placeholder="••••••••"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoginPending}
                            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-[#0B0E11] font-bold transition disabled:opacity-50"
                        >
                            {isLoginPending ? "Вход..." : "Войти"}
                        </button>

                        {/* Быстрый демо-вход в один клик */}
                        <div className="pt-3 border-t border-[#1E2530]">
                            <button
                                type="button"
                                disabled={isLoginPending}
                                onClick={handleQuickDemoLogin}
                                className="w-full py-2.5 rounded-lg bg-[#0B0E11] hover:bg-[#161C24] border border-[#1E2530] hover:border-emerald-500/40 text-zinc-300 font-medium transition flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                <span>Быстрый вход в демо-стенд (Руководитель СТО)</span>
                            </button>
                        </div>
                    </form>
                ) : (
                    <form action={regFormAction} className="space-y-4 text-xs">
                        <div className="text-zinc-400 leading-relaxed">
                            Создайте аккаунт клиента, чтобы записать автомобиль на обслуживание.
                        </div>

                        {regState?.error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
                                {regState.error}
                            </div>
                        )}

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Ваше имя и фамилия</label>
                            <input
                                name="fullName"
                                required
                                placeholder="Иван Петров"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Номер телефона</label>
                            <input
                                name="phone"
                                required
                                placeholder="+7 (999) 123-45-67"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1.5">Придумайте пароль</label>
                            <input
                                name="password"
                                type="password"
                                required
                                placeholder="Минимум 4 символа"
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isRegPending}
                            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-[#0B0E11] font-bold transition disabled:opacity-50"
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
            <div className="w-full max-w-md flex items-center justify-between mb-6">
                <Link
                    href="/"
                    className="text-xs text-zinc-400 hover:text-zinc-200 transition inline-flex items-center gap-1.5"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>На главную</span>
                </Link>

                <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-[#0B0E11]">
                        <Cog className="w-4 h-4 stroke-[2.4]" />
                    </div>
                    <span className="text-base font-bold tracking-wide">СТО-КОНТРОЛЬ</span>
                </Link>
            </div>

            <Suspense fallback={<div className="text-xs text-zinc-500">Загрузка...</div>}>
                <LoginFormContent />
            </Suspense>
        </div>
    );
}
