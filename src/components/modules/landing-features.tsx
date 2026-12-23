"use client";

import { useState } from "react";
import {
    CalendarDays,
    Wrench,
    Package,
    BarChart3,
    CheckCircle2,
    ArrowRight,
} from "lucide-react";
import Link from "next/link";

const modules = [
    {
        id: "calendar",
        tab: "Календарь и посты",
        icon: CalendarDays,
        title: "Умный календарь записи без накладок и простоев",
        description:
            "Распределяйте автомобили по ремонтным постам и автомойке в единой сетке. Система автоматически проверяет пересечение слотов и учитывает график смен каждого мастера.",
        bullets: [
            "Режимы просмотра «День / Неделя / Месяц» с цветовой индикацией статусов",
            "Автоматическая блокировка двойного бронирования поста на уровне БД",
            "Онлайн-запись автовладельцев через личный кабинет с привязкой авто",
            "Очередь SMS-напоминаний клиентам за 24 часа до визита",
        ],
        badge: "Загрузка ремзоны 100% под контролем",
        previewTitle: "Расписание постов · Боксы 1–4",
        previewItems: [
            { time: "09:00", title: "Замена тормозных колодок", car: "Toyota Camry", status: "В работе", color: "text-blue-400 bg-blue-500/10 border-blue-500/30" },
            { time: "11:00", title: "Плановое ТО-3", car: "Kia Sportage", status: "Подтверждено", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
            { time: "14:00", title: "Замена ступичного подшипника", car: "VW Tiguan", status: "Ожидание запчастей", color: "text-amber-400 bg-amber-500/10 border-amber-500/30" },
        ],
    },
    {
        id: "workorders",
        tab: "Заказ-наряды",
        icon: Wrench,
        title: "Оформление заказ-наряда за 30 секунд в один клик",
        description:
            "Любая подтверждённая запись из календаря мгновенно конвертируется в заказ-наряд #WO с автоматическим расчётом стоимости работ, деталей и валовой маржи.",
        bullets: [
            "Прямая конвертация записи в заказ-наряд без повторного ввода данных",
            "Подбор и списание запчастей со склада в атомарной транзакции",
            "Автоматический расчёт чистой прибыли по каждому закрытому наряду",
            "Мгновенное формирование счёта на оплату и освобождение бокса",
        ],
        badge: "Точный расчёт сметы без калькулятора",
        previewTitle: "Заказ-наряд #WO-1042 · В работе",
        previewItems: [
            { time: "Работа", title: "Замена передних колодок (1.5 н/ч)", car: "Мастер: Смирнов А.", status: "1 800 ₽", color: "text-zinc-200 bg-zinc-800/70 border-zinc-700" },
            { time: "Деталь", title: "Колодки тормозные Brembo (BP-118)", car: "Списано со склада: 1 шт.", status: "3 400 ₽", color: "text-zinc-200 bg-zinc-800/70 border-zinc-700" },
            { time: "Итого", title: "К оплате по заказ-наряду", car: "Смета согласована", status: "5 200 ₽", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
        ],
    },
    {
        id: "warehouse",
        tab: "Склад запчастей",
        icon: Package,
        title: "Складской учёт с контролем критических остатков",
        description:
            "Полная прозрачность по каждой позиции: от закупочной и розничной цены до автоматического формирования черновиков дозаказа при достижении минимального порога.",
        bullets: [
            "Учёт номенклатуры по артикулам (SKU), закупочным и розничным ценам",
            "Автоматическое уменьшение остатков при добавлении детали в ремонт",
            "Цветовая сигнализация дефицита на главном дашборде руководителя",
            "Быстрое оприходование новых поставок в один клик",
        ],
        badge: "Ноль простоев из-за забытых фильтров",
        previewTitle: "Мониторинг остатков · Критический порог",
        previewItems: [
            { time: "OF-204", title: "Фильтр масляный Mann W 712/95", car: "Мин. порог: 10 шт.", status: "Осталось 3 шт.", color: "text-amber-400 bg-amber-500/10 border-amber-500/30" },
            { time: "SHK-710", title: "Амортизатор передний KYB Excel-G", car: "Мин. порог: 2 шт.", status: "Осталось 2 шт.", color: "text-amber-400 bg-amber-500/10 border-amber-500/30" },
            { time: "OIL-5W30", title: "Масло синтетическое 5W-30 (4 л)", car: "Мин. порог: 6 шт.", status: "В наличии 18 шт.", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
        ],
    },
    {
        id: "analytics",
        tab: "Финансы и отчёты",
        icon: BarChart3,
        title: "Управленческая аналитика и выработка мастеров",
        description:
            "Владелец и управляющий видят реальную выручку по работам и запчастям, средний чек, валовую прибыль и вклад каждого автомеханика за любой период.",
        bullets: [
            "Интерактивные графики динамики выручки с детализацией по дням",
            "Фильтрация финансовых показателей (Сегодня / Неделя / Месяц / Всё время)",
            "Рейтинг выработки и доля каждого механика в общем фонде работ",
            "Контроль дебиторской задолженности по неоплаченным счетам",
        ],
        badge: "Прозрачные цифры бизнеса 24/7",
        previewTitle: "Финансовая сводка · Текущий месяц",
        previewItems: [
            { time: "Выручка", title: "Общий оборот по закрытым нарядам", car: "Работы + запчасти", status: "100% учёт", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
            { time: "Маржа", title: "Валовая прибыль автосервиса", car: "За вычетом себестоимости", status: "Высокая точность", color: "text-blue-400 bg-blue-500/10 border-blue-500/30" },
            { time: "Персонал", title: "Выработка по бригаде мастеров", car: "Контроль смен и загрузки", status: "Онлайн-отчёт", color: "text-zinc-200 bg-zinc-800/70 border-zinc-700" },
        ],
    },
];

export function LandingFeatures({ isAuthenticated }: { isAuthenticated: boolean }) {
    const [activeId, setActiveId] = useState("calendar");
    const current = modules.find((m) => m.id === activeId) ?? modules[0];

    return (
        <section id="features" className="max-w-6xl mx-auto px-6 py-20 space-y-10">
            <div className="max-w-2xl space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Единая экосистема управления СТО
                </div>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-100">
                    Всё, что нужно автосервису — от онлайн-записи до отчёта по прибыли
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                    Никаких разрозненных таблиц и бумажных журналов. Все отделы работают в едином контуре
                    данных в реальном времени.
                </p>
            </div>

            {/* Переключатель вкладок модулей */}
            <div className="flex flex-wrap gap-2 border-b border-[#1E2530] pb-4">
                {modules.map((mod) => {
                    const Icon = mod.icon;
                    const isActive = mod.id === activeId;
                    return (
                        <button
                            key={mod.id}
                            type="button"
                            onClick={() => setActiveId(mod.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300 ${isActive
                                    ? "bg-emerald-500 text-[#0B0E11] shadow-lg shadow-emerald-500/15"
                                    : "bg-[#11161D] text-zinc-400 hover:text-zinc-100 border border-[#1E2530]"
                                }`}
                        >
                            <Icon className="w-4 h-4" />
                            <span>{mod.tab}</span>
                        </button>
                    );
                })}
            </div>

            {/* Карточка выбранного модуля */}
            <div
                key={current.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 md:p-8 animate-page-in"
            >
                <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                            {current.badge}
                        </span>
                        <h3 className="text-2xl font-bold text-zinc-100 leading-snug">{current.title}</h3>
                        <p className="text-sm text-zinc-400 leading-relaxed">{current.description}</p>

                        <ul className="space-y-2.5 pt-2">
                            {current.bullets.map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="pt-2">
                        <Link
                            href={isAuthenticated ? "/dashboard" : "/login?tab=register"}
                            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition"
                        >
                            <span>Попробовать модуль в работе</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>

                {/* Визуальный виджет-превью справа */}
                <div className="lg:col-span-5 bg-[#0B0E11] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between space-y-4">
                    <div className="flex items-center justify-between border-b border-[#1E2530] pb-3">
                        <span className="text-xs font-semibold text-zinc-200">{current.previewTitle}</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    </div>

                    <div className="space-y-3">
                        {current.previewItems.map((row, i) => (
                            <div
                                key={i}
                                className="p-3.5 rounded-xl bg-[#11161D] border border-[#1E2530] flex items-center justify-between gap-3"
                            >
                                <div className="space-y-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-[11px] text-zinc-500">{row.time}</span>
                                        <span className="text-xs font-semibold text-zinc-100 truncate">
                                            {row.title}
                                        </span>
                                    </div>
                                    <div className="text-[11px] text-zinc-400 truncate">{row.car}</div>
                                </div>
                                <span
                                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold shrink-0 ${row.color}`}
                                >
                                    {row.status}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="text-[11px] text-zinc-500 pt-2 border-t border-[#1E2530] flex justify-between">
                        <span>Синхронизация с PostgreSQL</span>
                        <span className="text-emerald-400">● Активно</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
