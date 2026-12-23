"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Star, CheckCircle2, Headphones, Database, Rocket } from "lucide-react";

const plans = [
    {
        id: "start",
        name: "Старт",
        basePrice: 590,
        description: "Календарь постов, онлайн-запись клиентов, база авто и базовые заказ-наряды",
    },
    {
        id: "pro",
        name: "Профи",
        basePrice: 790,
        description: "Полный учёт: заказ-наряды, склад с контролем остатков, SMS-автоматизации и отчёты",
    },
    {
        id: "network",
        name: "Сеть СТО",
        basePrice: 990,
        description: "Мультифилиальность, аналитика по бригадам, расширенные права доступа и API",
    },
];

const seatOptions = [1, 3, 5, 10, 15, 20];

const termOptions = [
    { months: 3, label: "3 мес.", discount: 0 },
    { months: 6, label: "6 мес.", discount: 0.1 },
    { months: 12, label: "12 мес.", discount: 0.2 },
];

export function PricingCalculator({ isAuthenticated }: { isAuthenticated: boolean }) {
    const [selectedPlanId, setSelectedPlanId] = useState("pro");
    const [seats, setSeats] = useState(5);
    const [months, setMonths] = useState(3);

    const plan = plans.find((p) => p.id === selectedPlanId) ?? plans[1];
    const term = termOptions.find((t) => t.months === months) ?? termOptions[0];

    const pricePerUser = Math.round(plan.basePrice * (1 - term.discount));
    const totalAmount = pricePerUser * seats * term.months;

    return (
        <section id="pricing" className="border-y border-[#1E2530] bg-[#0E1319]/70 py-20">
            <div className="max-w-6xl mx-auto px-6 space-y-14">
                {/* Верхний блок: Оффер слева + Интерактивный калькулятор справа (как на STOCRM) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-6 space-y-6">
                        <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                            Тарифы и подключение
                        </div>

                        <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-100 leading-tight">
                            От 472 ₽ в месяц за пользователя
                        </h2>

                        <p className="text-sm text-zinc-400 leading-relaxed">
                            Платите только за тех сотрудников, кто работает в программе одновременно. Мастеров и
                            механиков заводите сколько угодно — хоть весь цех. Техподдержка, обновления и перенос
                            базы из 1С или Excel включены без доплат.
                        </p>

                        <div>
                            <Link
                                href={isAuthenticated ? "/dashboard" : "/login"}
                                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-bold text-xs sm:text-sm transition shadow-lg shadow-emerald-500/15"
                            >
                                <span>Запустить демо-доступ</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* Блок рейтинга и доверия */}
                        <div className="pt-4 border-t border-[#1E2530] flex flex-wrap items-center gap-6">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl font-extrabold text-zinc-100">4,9</span>
                                <div>
                                    <div className="flex items-center gap-0.5 text-amber-400">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                                        ))}
                                    </div>
                                    <div className="text-[11px] text-zinc-400 mt-0.5">
                                        Оценка владельцев СТО · 180+ внедрений
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Правая карточка калькулятора */}
                    <div className="lg:col-span-6 bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 md:p-7 space-y-6 shadow-2xl">
                        {/* Выбор тарифа */}
                        <div className="space-y-2.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                                Тариф
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {plans.map((p) => {
                                    const active = p.id === selectedPlanId;
                                    return (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => setSelectedPlanId(p.id)}
                                            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${active
                                                    ? "bg-emerald-500 text-[#0B0E11]"
                                                    : "bg-[#161C24] text-zinc-300 hover:bg-[#1D2530] border border-[#1E2530]"
                                                }`}
                                        >
                                            {p.name}
                                        </button>
                                    );
                                })}
                            </div>
                            <p className="text-xs text-zinc-400 pt-1">{plan.description}</p>
                        </div>

                        {/* Количество одновременных пользователей */}
                        <div className="space-y-2.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                                Одновременно в программе
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {seatOptions.map((count) => {
                                    const active = count === seats;
                                    return (
                                        <button
                                            key={count}
                                            type="button"
                                            onClick={() => setSeats(count)}
                                            className={`w-11 h-9 rounded-full text-xs font-semibold transition ${active
                                                    ? "bg-emerald-500 text-[#0B0E11]"
                                                    : "bg-[#161C24] text-zinc-300 hover:bg-[#1D2530] border border-[#1E2530]"
                                                }`}
                                        >
                                            {count === 20 ? "15+" : count}
                                        </button>
                                    );
                                })}
                            </div>
                            <p className="text-[11px] text-zinc-500">
                                Учётных записей сколько нужно. Платите только за активные сессии.
                            </p>
                        </div>

                        {/* Срок подписки */}
                        <div className="space-y-2.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                                Срок подписки
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {termOptions.map((t) => {
                                    const active = t.months === months;
                                    return (
                                        <button
                                            key={t.months}
                                            type="button"
                                            onClick={() => setMonths(t.months)}
                                            className={`px-4 py-2 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ${active
                                                    ? "bg-emerald-500 text-[#0B0E11]"
                                                    : "bg-[#161C24] text-zinc-300 hover:bg-[#1D2530] border border-[#1E2530]"
                                                }`}
                                        >
                                            <span>{t.label}</span>
                                            {t.discount > 0 && (
                                                <span
                                                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${active
                                                            ? "bg-[#0B0E11]/20 text-[#0B0E11]"
                                                            : "bg-emerald-500/15 text-emerald-400"
                                                        }`}
                                                >
                                                    -{t.discount * 100}%
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Итоговый расчет цены */}
                        <div className="pt-4 border-t border-[#1E2530] flex flex-wrap items-baseline justify-between gap-4">
                            <div>
                                <div className="text-3xl font-extrabold text-zinc-100">
                                    {pricePerUser.toLocaleString("ru-RU")} ₽
                                </div>
                                <div className="text-xs text-zinc-400 mt-0.5">/мес за пользователя</div>
                            </div>
                            <div className="text-right">
                                <div className="text-base font-bold text-emerald-400">
                                    {totalAmount.toLocaleString("ru-RU")} ₽ за {term.months} мес.
                                </div>
                                <div className="text-[11px] text-zinc-500">
                                    Для {seats === 20 ? "15+" : seats} рабочих мест
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Link
                                href={isAuthenticated ? "/dashboard" : "/login"}
                                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-bold text-xs transition flex items-center justify-center gap-2"
                            >
                                <span>Протестировать систему бесплатно</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <div className="text-center text-[11px] text-zinc-500">
                                Без привязки карты. Сначала настроим посты и прайс под ваш сервис.
                            </div>
                        </div>
                    </div>
                </div>

                {/* Нижний блок: Услуги внедрения и сопровождения для СТО */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-5 space-y-2.5">
                        <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                            <Database className="w-4 h-4" />
                            <span>Перенос базы под ключ</span>
                        </div>
                        <h3 className="text-sm font-bold text-zinc-100">Импорт из 1С, Excel и старых CRM</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Бесплатно перенесём справочник клиентов, автомобили с историей пробега, остатки
                            склада и ваш прайс-лист нормо-часов.
                        </p>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-5 space-y-2.5">
                        <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                            <Rocket className="w-4 h-4" />
                            <span>Запуск за 1 день</span>
                        </div>
                        <h3 className="text-sm font-bold text-zinc-100">Настройка ремзоны и обучение</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Настроим посты, графики смен мастеров, SMS-уведомления и обучим мастеров-приёмщиков за
                            40 минут без остановки работы СТО.
                        </p>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-5 space-y-2.5">
                        <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                            <Headphones className="w-4 h-4" />
                            <span>Поддержка 365 дней</span>
                        </div>
                        <h3 className="text-sm font-bold text-zinc-100">Персональный инженер внедрения</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Оперативная помощь в Telegram и по телефону, регулярные обновления системы и защита
                            данных на серверах в РФ.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
