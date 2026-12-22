import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
    addScheduleAction,
    createBayAction,
    createServiceAction,
    createTechnicianAction,
    toggleTechnicianStatusAction,
} from "@/app/actions";

export default async function SettingsPage() {
    const session = await getSession();
    if (!session) redirect("/login");
    if (session.role === "CLIENT") redirect("/portal");

    const [technicians, bays, services] = await Promise.all([
        prisma.technician.findMany({
            orderBy: { fullName: "asc" },
            include: { schedules: { orderBy: { workDate: "asc" } } },
        }),
        prisma.bay.findMany({ orderBy: { name: "asc" } }),
        prisma.service.findMany({ orderBy: { name: "asc" } }),
    ]);

    return (
        <div className="min-h-full flex flex-col">
            {/* Верхний топбар */}
            <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                <div className="text-zinc-400">
                    Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                    <span className="text-zinc-200 font-medium">Настройки</span>
                </div>
                <span className="text-zinc-400">{session.fullName}</span>
            </header>

            <div className="p-6 space-y-6 flex-1">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-100">
                        Настройки автосервиса и управление персоналом
                    </h1>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        Добавление автомехаников, настройка графика смен, постов обслуживания и прайс-листа.
                    </p>
                </div>

                {/* БЛОК 1: Добавление и список автомехаников */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-[#11161D] border border-[#1E2530] rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold text-zinc-100">
                                Штат автомехаников ({technicians.length})
                            </h2>
                            <span className="text-xs text-zinc-500">
                                Активных: {technicians.filter((t) => t.isActive).length}
                            </span>
                        </div>

                        {technicians.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {technicians.map((tech) => (
                                    <div
                                        key={tech.id}
                                        className="p-4 rounded-xl bg-[#0B0E11] border border-[#1E2530] flex items-center justify-between gap-3"
                                    >
                                        <div>
                                            <div className="font-semibold text-sm text-zinc-100">{tech.fullName}</div>
                                            <div className="text-xs text-zinc-400 mt-0.5">{tech.specialty}</div>
                                            <div className="mt-2">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${tech.isActive
                                                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                            : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                                                        }`}
                                                >
                                                    <span
                                                        className={`w-1.5 h-1.5 rounded-full ${tech.isActive ? "bg-emerald-400" : "bg-zinc-500"
                                                            }`}
                                                    />
                                                    {tech.isActive ? "В штате (активен)" : "Неактивен"}
                                                </span>
                                            </div>
                                        </div>

                                        <form
                                            action={async () => {
                                                "use server";
                                                await toggleTechnicianStatusAction(tech.id, tech.isActive);
                                            }}
                                        >
                                            <button
                                                type="submit"
                                                className="px-2.5 py-1.5 rounded-lg bg-[#161C24] hover:bg-[#1D2530] border border-[#1E2530] text-[11px] text-zinc-300"
                                            >
                                                {tech.isActive ? "Отключить" : "Активировать"}
                                            </button>
                                        </form>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-10 text-center text-xs text-zinc-500 border border-dashed border-[#1E2530] rounded-xl">
                                Мастера еще не добавлены. Заполните форму справа, чтобы добавить первого сотрудника.
                            </div>
                        )}
                    </div>

                    {/* Форма добавления нового мастера */}
                    <form
                        action={createTechnicianAction}
                        className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 space-y-4 h-fit text-xs"
                    >
                        <div>
                            <h2 className="text-base font-semibold text-zinc-100">+ Добавить мастера</h2>
                            <p className="text-zinc-500 mt-0.5">
                                Появится в календаре записей и выборе исполнителя.
                            </p>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-zinc-400 mb-1">ФИО мастера *</label>
                                <input
                                    name="fullName"
                                    required
                                    placeholder="Смирнов Андрей"
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                                />
                            </div>

                            <div>
                                <label className="block text-zinc-400 mb-1">Специализация *</label>
                                <input
                                    name="specialty"
                                    required
                                    placeholder="Моторист / Диагност"
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                                />
                            </div>

                            <div className="pt-2 border-t border-[#1E2530]">
                                <div className="text-[11px] text-zinc-400 mb-2">
                                    Доступ в систему (необязательно):
                                </div>
                                <div className="space-y-2.5">
                                    <input
                                        name="phone"
                                        placeholder="Телефон для входа: +7 (999) 111-22-33"
                                        className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                                    />
                                    <input
                                        name="password"
                                        type="password"
                                        placeholder="Пароль для входа (от 4 символов)"
                                        className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 focus:outline-none focus:border-emerald-500"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold transition"
                        >
                            Добавить мастера
                        </button>
                    </form>
                </div>

                {/* БЛОК 2: График смен автомехаников (таблица SCHEDULES) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-[#11161D] border border-[#1E2530] rounded-xl p-5 space-y-4">
                        <h2 className="text-base font-semibold text-zinc-100">Рабочие смены персонала</h2>
                        {technicians.length > 0 ? (
                            <div className="space-y-3">
                                {technicians.map((tech) => (
                                    <div
                                        key={tech.id}
                                        className="p-4 rounded-xl bg-[#0B0E11] border border-[#1E2530] space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-sm text-zinc-100">{tech.fullName}</span>
                                            <span className="text-xs text-zinc-500">{tech.specialty}</span>
                                        </div>

                                        <div className="flex flex-wrap gap-2 pt-1">
                                            {tech.schedules.length > 0 ? (
                                                tech.schedules.map((s) => (
                                                    <span
                                                        key={s.id}
                                                        className="px-2.5 py-1 rounded-lg bg-[#15221E] border border-emerald-500/30 text-xs text-emerald-300 font-mono"
                                                    >
                                                        {new Date(s.workDate).toLocaleDateString("ru-RU", {
                                                            day: "2-digit",
                                                            month: "2-digit",
                                                        })}{" "}
                                                        • {s.shiftStart}–{s.shiftEnd}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-xs text-zinc-500">Смены не назначены</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-xs text-zinc-500">Сначала добавьте хотя бы одного мастера</div>
                        )}
                    </div>

                    <form
                        action={addScheduleAction}
                        className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 space-y-4 h-fit text-xs"
                    >
                        <h2 className="text-base font-semibold text-zinc-100">+ Назначить смену мастеру</h2>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-zinc-400 mb-1">Автомеханик</label>
                                <select
                                    name="technicianId"
                                    required
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                >
                                    {technicians.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.fullName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-zinc-400 mb-1">Дата смены</label>
                                <input
                                    name="workDate"
                                    type="date"
                                    required
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-zinc-400 mb-1">Начало</label>
                                    <input
                                        name="shiftStart"
                                        type="time"
                                        defaultValue="09:00"
                                        required
                                        className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-zinc-400 mb-1">Окончание</label>
                                    <input
                                        name="shiftEnd"
                                        type="time"
                                        defaultValue="21:00"
                                        required
                                        className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={technicians.length === 0}
                            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold transition disabled:opacity-40"
                        >
                            Сохранить смену
                        </button>
                    </form>
                </div>

                {/* БЛОК 3: Боксы и Каталог услуг */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 space-y-4">
                        <h2 className="text-base font-semibold text-zinc-100">Боксы и посты ({bays.length})</h2>
                        <div className="space-y-2 text-xs">
                            {bays.map((b) => (
                                <div
                                    key={b.id}
                                    className="flex justify-between items-center p-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530]"
                                >
                                    <span className="font-medium text-zinc-200">{b.name}</span>
                                    <span className="text-zinc-400">
                                        {b.bayType === "REPAIR" ? "Слесарный пост" : "Автомойка"}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <form action={createBayAction} className="flex gap-2 pt-2">
                            <input
                                name="name"
                                placeholder="Бокс 1 (Подъемник)"
                                required
                                className="flex-1 px-3 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs text-zinc-100"
                            />
                            <select
                                name="bayType"
                                className="px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs text-zinc-100"
                            >
                                <option value="REPAIR">Ремонт</option>
                                <option value="WASH">Мойка</option>
                            </select>
                            <button
                                type="submit"
                                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold text-xs"
                            >
                                + Бокс
                            </button>
                        </form>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 space-y-4">
                        <h2 className="text-base font-semibold text-zinc-100">
                            Прайс-лист услуг ({services.length})
                        </h2>
                        <div className="space-y-2 text-xs">
                            {services.map((s) => (
                                <div
                                    key={s.id}
                                    className="flex justify-between items-center p-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530]"
                                >
                                    <span className="font-medium text-zinc-200">
                                        {s.name} ({s.defaultDurationMin} мин)
                                    </span>
                                    <span className="font-semibold text-emerald-400">
                                        {Number(s.laborPrice).toLocaleString("ru-RU")} ₽
                                    </span>
                                </div>
                            ))}
                        </div>

                        <form action={createServiceAction} className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2">
                            <input
                                name="name"
                                placeholder="Название услуги"
                                required
                                className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs text-zinc-100"
                            />
                            <input
                                name="defaultDurationMin"
                                type="number"
                                defaultValue={60}
                                min={15}
                                placeholder="Мин"
                                className="px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs text-zinc-100"
                            />
                            <div className="flex gap-1.5">
                                <input
                                    name="laborPrice"
                                    type="number"
                                    placeholder="Цена ₽"
                                    required
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs text-zinc-100"
                                />
                                <button
                                    type="submit"
                                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold text-xs shrink-0"
                                >
                                    +
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
