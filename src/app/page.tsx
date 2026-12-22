import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import Link from "next/link";

export default async function PublicLandingPage() {
    const [session, services, bays] = await Promise.all([
        getSession(),
        prisma.service.findMany({ orderBy: { name: "asc" } }),
        prisma.bay.findMany({ orderBy: { name: "asc" } }),
    ]);

    const freeBaysCount = bays.filter((b) => !b.isOccupied).length;

    return (
        <div className="min-h-screen bg-[#0B0E11] text-zinc-100 flex flex-col">
            {/* Публичная шапка */}
            <header className="border-b border-[#1E2530] bg-[#0B0E11]/90 backdrop-blur-xs sticky top-0 z-20">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-[#0B0E11] font-black text-sm">
                            ⚙
                        </div>
                        <span className="text-base font-bold tracking-wide">СТО-КОНТРОЛЬ</span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                        {session ? (
                            <Link
                                href={session.role === "CLIENT" ? "/portal" : "/dashboard"}
                                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold transition"
                            >
                                Перейти в кабинет ({session.fullName}) →
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="px-4 py-2 rounded-lg bg-[#11161D] border border-[#1E2530] hover:border-zinc-700 text-zinc-200 font-medium transition"
                                >
                                    Войти
                                </Link>
                                <Link
                                    href="/login?tab=register"
                                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold transition"
                                >
                                    Записаться на сервис
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Главный экран (Hero) */}
            <section className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span>
                            {bays.length > 0
                                ? `Сейчас свободно постов: ${freeBaysCount} из ${bays.length}`
                                : "Онлайн-запись на обслуживание открыта"}
                        </span>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                        Техническое обслуживание и ремонт авто без очередей
                    </h1>

                    <p className="text-sm md:text-base text-zinc-400 leading-relaxed">
                        Записывайтесь онлайн на удобное время, отслеживайте статус выполнения заказ-наряда в
                        реальном времени и согласовывайте смету в личном кабинете клиента.
                    </p>

                    <div className="flex flex-wrap gap-3 pt-2">
                        <Link
                            href={session ? "/portal" : "/login?tab=register"}
                            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-bold text-sm transition"
                        >
                            Записаться онлайн
                        </Link>
                        <Link
                            href="/login"
                            className="px-6 py-3 rounded-xl bg-[#11161D] border border-[#1E2530] hover:border-zinc-700 text-zinc-200 font-medium text-sm transition"
                        >
                            Вход для сотрудников и клиентов
                        </Link>
                    </div>
                </div>

                {/* Блок доступных услуг из БД */}
                <div className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#1E2530] pb-3">
                        <h2 className="text-base font-bold text-zinc-100">Популярные услуги СТО</h2>
                        <span className="text-xs text-zinc-500">Прайс-лист</span>
                    </div>

                    {services.length > 0 ? (
                        <div className="space-y-2.5">
                            {services.map((s) => (
                                <div
                                    key={s.id}
                                    className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#1E2530] flex items-center justify-between"
                                >
                                    <div>
                                        <div className="text-sm font-semibold text-zinc-100">{s.name}</div>
                                        <div className="text-xs text-zinc-500 mt-0.5">
                                            Длительность: ~{s.defaultDurationMin} мин.
                                        </div>
                                    </div>
                                    <div className="text-sm font-bold text-emerald-400">
                                        {Number(s.laborPrice).toLocaleString("ru-RU")} ₽
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-8 text-center text-xs text-zinc-500">
                            Список услуг появится после добавления их администратором в разделе «Настройки».
                        </div>
                    )}

                    <div className="pt-2">
                        <Link
                            href={session ? "/portal" : "/login?tab=register"}
                            className="block w-full py-2.5 rounded-lg bg-[#161C24] hover:bg-[#1D2530] border border-[#1E2530] text-center text-xs text-zinc-200 font-medium transition"
                        >
                            Зарегистрироваться и выбрать время →
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
