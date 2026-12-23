import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import {
    Cog,
    ShieldCheck,
    Clock,
    Layers,
    CalendarCheck2,
    UserPlus,
    CheckCircle2,
    ArrowRight,
    PhoneCall,
} from "lucide-react";
import { LandingFeatures } from "@/components/modules/landing-features";
import { PricingCalculator } from "@/components/modules/pricing-calculator";

export default async function PublicLandingPage() {
    const [session, bays, techCount, partsCount] = await Promise.all([
        getSession(),
        prisma.bay.findMany({ orderBy: { name: "asc" } }),
        prisma.technician.count({ where: { isActive: true } }),
        prisma.sparePart.count(),
    ]);

    const freeBaysCount = bays.filter((b) => !b.isOccupied).length;

    return (
        <div className="min-h-screen bg-[#0B0E11] text-zinc-100 flex flex-col selection:bg-emerald-500 selection:text-[#0B0E11]">
            {/* 1. Фиксированная шапка навигации */}
            <header className="border-b border-[#1E2530] bg-[#0B0E11]/90 backdrop-blur-md sticky top-0 z-30">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                    <Link href="/" className="flex items-center gap-2.5 shrink-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-[#0B0E11]">
                            <Cog className="w-5 h-5 stroke-[2.4]" />
                        </div>
                        <div>
                            <span className="text-base font-bold tracking-wide block leading-none">
                                СТО-КОНТРОЛЬ
                            </span>
                            <span className="text-[10px] text-zinc-500 tracking-wider uppercase">
                                CRM для автосервиса
                            </span>
                        </div>
                    </Link>

                    <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-400">
                        <a href="#features" className="hover:text-zinc-100 transition">
                            Возможности
                        </a>
                        <a href="#pricing" className="hover:text-zinc-100 transition">
                            Тарифы и внедрение
                        </a>
                        <a href="#how-it-works" className="hover:text-zinc-100 transition">
                            Запуск за 3 шага
                        </a>
                        <a href="#contacts" className="hover:text-zinc-100 transition">
                            Контакты
                        </a>
                    </nav>

                    <div className="flex items-center gap-2.5 text-xs">
                        {session ? (
                            <Link
                                href={session.role === "CLIENT" ? "/portal" : "/dashboard"}
                                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold transition flex items-center gap-1.5"
                            >
                                <span>Перейти в систему ({session.fullName.split(" ")[0]})</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login?tab=register"
                                    className="hidden sm:inline-block px-3.5 py-2 rounded-lg bg-[#11161D] border border-[#1E2530] hover:border-zinc-700 text-zinc-300 font-medium transition"
                                >
                                    Запись для клиентов СТО
                                </Link>
                                <Link
                                    href="/login"
                                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold transition"
                                >
                                    Войти в CRM
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* 2. Главный экран (Hero Section для владельцев СТО) */}
            <section className="border-b border-[#1E2530] bg-gradient-to-b from-[#0E1319] to-[#0B0E11]">
                <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    {/* Левая колонка: B2B УТП */}
                    <div className="lg:col-span-6 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#11161D] border border-[#1E2530] text-xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-zinc-300">
                                Облачная система управления автосервисом и автомойкой
                            </span>
                        </div>

                        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-zinc-100">
                            Программа CRM для полного учёта и роста прибыли СТО
                        </h1>

                        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                            Объедините запись клиентов, загрузку ремонтных постов, заказ-наряды, складской учёт
                            запчастей и управленческую аналитику в одном быстром веб-приложении без сложных
                            настроек.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                href={session ? "/dashboard" : "/login"}
                                className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-bold text-sm transition flex items-center gap-2 shadow-lg shadow-emerald-500/15"
                            >
                                <span>Открыть демо-стенд CRM</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <a
                                href="#pricing"
                                className="px-5 py-3.5 rounded-xl bg-[#11161D] border border-[#1E2530] hover:border-zinc-700 text-zinc-200 font-medium text-sm transition"
                            >
                                Рассчитать тариф
                            </a>
                        </div>

                        {/* 3 ключевых преимущества */}
                        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#1E2530] text-xs">
                            <div className="flex items-start gap-2">
                                <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                <div>
                                    <div className="font-semibold text-zinc-100">Запуск за 1 день</div>
                                    <div className="text-zinc-500 mt-0.5">Без установки на сервер</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                <div>
                                    <div className="font-semibold text-zinc-100">Защита от накладок</div>
                                    <div className="text-zinc-500 mt-0.5">Контроль постов и смен</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <Layers className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                <div>
                                    <div className="font-semibold text-zinc-100">Всё в одном окне</div>
                                    <div className="text-zinc-500 mt-0.5">Календарь, склад и касса</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Правая колонка: Живой превью-экран работающей системы */}
                    <div className="lg:col-span-6">
                        <div className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-5 shadow-2xl space-y-4">
                            <div className="flex items-center justify-between border-b border-[#1E2530] pb-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                                    <span className="ml-2 text-[11px] font-mono text-zinc-500">
                                        app.sto-control.ru / dashboard
                                    </span>
                                </div>
                                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold">
                                    Live-данные стенда
                                </span>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#1E2530]">
                                    <div className="text-[11px] text-zinc-500">Постов в системе</div>
                                    <div className="text-xl font-bold text-zinc-100 mt-1">{bays.length}</div>
                                    <div className="text-[10px] text-emerald-400 mt-0.5">
                                        Свободно: {freeBaysCount}
                                    </div>
                                </div>
                                <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#1E2530]">
                                    <div className="text-[11px] text-zinc-500">Активных мастеров</div>
                                    <div className="text-xl font-bold text-zinc-100 mt-1">{techCount}</div>
                                    <div className="text-[10px] text-zinc-400 mt-0.5">Учёт графика смен</div>
                                </div>
                                <div className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#1E2530]">
                                    <div className="text-[11px] text-zinc-500">Позиций на складе</div>
                                    <div className="text-xl font-bold text-zinc-100 mt-1">{partsCount}</div>
                                    <div className="text-[10px] text-emerald-400 mt-0.5">Автосписание в наряд</div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                                    Мониторинг загруженности ремзоны
                                </div>
                                {bays.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                        {bays.slice(0, 4).map((bay) => (
                                            <div
                                                key={bay.id}
                                                className="p-3 rounded-xl bg-[#0B0E11] border border-[#1E2530] flex items-center justify-between text-xs"
                                            >
                                                <span className="font-medium text-zinc-200 truncate">{bay.name}</span>
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${bay.isOccupied
                                                            ? "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                                                            : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                        }`}
                                                >
                                                    {bay.isOccupied ? "В работе" : "Свободен"}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#1E2530] text-xs text-zinc-500 text-center">
                                        Система готова к настройке боксов и приёму заказов
                                    </div>
                                )}
                            </div>

                            <div className="pt-1 flex gap-2">
                                <Link
                                    href={session ? "/dashboard" : "/login"}
                                    className="flex-1 py-2.5 rounded-xl bg-[#161C24] hover:bg-emerald-500 hover:text-[#0B0E11] border border-[#1E2530] text-xs font-semibold text-zinc-200 transition flex items-center justify-center gap-2"
                                >
                                    <span>Войти как руководитель СТО</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Интерактивные модули системы */}
            <LandingFeatures isAuthenticated={Boolean(session)} />

            {/* 4. Интерактивный калькулятор тарифов и услуги внедрения (как на STOCRM) */}
            <PricingCalculator isAuthenticated={Boolean(session)} />

            {/* 5. Внедрение за 3 шага */}
            <section id="how-it-works" className="max-w-6xl mx-auto px-6 py-20 space-y-10">
                <div className="text-center max-w-xl mx-auto space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                        Быстрый старт
                    </div>
                    <h2 className="text-3xl font-bold text-zinc-100">Внедрение «СТО-КОНТРОЛЬ» за 3 шага</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 space-y-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                            <UserPlus className="w-5 h-5" />
                        </div>
                        <div className="text-xs font-mono text-zinc-500">ШАГ 01</div>
                        <h3 className="text-base font-bold text-zinc-100">Разбираемся в процессах</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Настраиваем структуру ремонтных боксов, постов автомойки, роли сотрудников и график
                            смен бригад под ваш автосервис.
                        </p>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 space-y-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                            <CalendarCheck2 className="w-5 h-5" />
                        </div>
                        <div className="text-xs font-mono text-zinc-500">ШАГ 02</div>
                        <h3 className="text-base font-bold text-zinc-100">Переносим вашу базу</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Загружаем справочник клиентов, автомобили, складские остатки запчастей и прайс-лист
                            работ из Excel или 1С без потери данных.
                        </p>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 space-y-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div className="text-xs font-mono text-zinc-500">ШАГ 03</div>
                        <h3 className="text-base font-bold text-zinc-100">Запускаем работу команды</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Мастера-приёмщики ведут календарь и заказ-наряды, а руководитель контролирует выручку
                            и прибыль в реальном времени.
                        </p>
                    </div>
                </div>
            </section>

            {/* 6. Финальный CTA-блок */}
            <section className="max-w-6xl mx-auto px-6 pb-20 w-full">
                <div className="bg-gradient-to-r from-[#13221D] via-[#11161D] to-[#11161D] border border-emerald-500/30 rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-2 max-w-xl">
                        <h2 className="text-2xl font-bold text-zinc-100">
                            Оцените «СТО-КОНТРОЛЬ» в работе прямо сейчас
                        </h2>
                        <p className="text-xs sm:text-sm text-zinc-400">
                            Войдите в панель управления под ролью администратора или зарегистрируйтесь как
                            автовладелец, чтобы протестировать онлайн-запись клиента.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3 shrink-0">
                        <Link
                            href="/login"
                            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-bold text-xs transition"
                        >
                            Войти в CRM
                        </Link>
                        <Link
                            href="/login?tab=register"
                            className="px-5 py-3 rounded-xl bg-[#0B0E11] border border-[#1E2530] hover:border-zinc-700 text-zinc-200 font-medium text-xs transition"
                        >
                            Регистрация клиента
                        </Link>
                    </div>
                </div>
            </section>

            {/* 7. Структурированный футер */}
            <footer id="contacts" className="border-t border-[#1E2530] bg-[#090C0F] text-xs text-zinc-400">
                <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-zinc-100 font-bold text-sm">
                            <Cog className="w-4 h-4 text-emerald-400" />
                            <span>СТО-КОНТРОЛЬ</span>
                        </div>
                        <p className="text-zinc-500 leading-relaxed">
                            Современная облачная платформа для автоматизации автосервисов, детейлинг-центров и
                            автомоек.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <div className="font-semibold text-zinc-200">Продукт</div>
                        <ul className="space-y-1.5 text-zinc-500">
                            <li>
                                <a href="#features" className="hover:text-zinc-300">
                                    Календарь и загрузка постов
                                </a>
                            </li>
                            <li>
                                <a href="#features" className="hover:text-zinc-300">
                                    Заказ-наряды и склад
                                </a>
                            </li>
                            <li>
                                <a href="#pricing" className="hover:text-zinc-300">
                                    Тарифы и калькулятор
                                </a>
                            </li>
                            <li>
                                <a href="#how-it-works" className="hover:text-zinc-300">
                                    Внедрение и перенос базы
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div className="space-y-2">
                        <div className="font-semibold text-zinc-200">Доступ к системе</div>
                        <ul className="space-y-1.5 text-zinc-500">
                            <li>
                                <Link href="/login" className="hover:text-zinc-300">
                                    Вход для сотрудников СТО
                                </Link>
                            </li>
                            <li>
                                <Link href="/login?tab=register" className="hover:text-zinc-300">
                                    Портал онлайн-записи клиентов
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard" className="hover:text-zinc-300">
                                    Панель управления
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="space-y-2">
                        <div className="font-semibold text-zinc-200">Отдел продаж и поддержки</div>
                        <div className="flex items-center gap-2 text-zinc-300 font-medium pt-1">
                            <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                            <span>+7 (495) 000-00-01</span>
                        </div>
                        <div className="text-zinc-500">sales@sto-control.ru</div>
                        <div className="text-zinc-500">Поддержка 24/7 для клиентов</div>
                    </div>
                </div>

                <div className="border-t border-[#1E2530] py-4 text-center text-[11px] text-zinc-600">
                    © {new Date().getFullYear()} СТО-КОНТРОЛЬ. Платформа автоматизации автосервисного
                    бизнеса.
                </div>
            </footer>
        </div>
    );
}
