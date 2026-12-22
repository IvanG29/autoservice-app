import { prisma } from "@/lib/prisma";
import { addScheduleAction, createBayAction, createServiceAction } from "@/app/actions";

export default async function SettingsPage() {
    const [technicians, bays, services] = await Promise.all([
        prisma.technician.findMany({
            include: { schedules: { orderBy: { workDate: "asc" } } },
        }),
        prisma.bay.findMany({ orderBy: { name: "asc" } }),
        prisma.service.findMany({ orderBy: { name: "asc" } }),
    ]);

    return (
        <div className="space-y-8">
            <div>
                <div className="text-xs text-zinc-500">Главная / Настройки</div>
                <h1 className="text-2xl font-bold text-zinc-100 mt-1">
                    Настройки автосервиса и график смен мастеров
                </h1>
            </div>

            {/* Блок 1: График смен автомехаников (таблица SCHEDULES) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                    <h2 className="text-base font-semibold text-zinc-100">Рабочие смены персонала</h2>
                    <div className="space-y-4">
                        {technicians.map((tech) => (
                            <div
                                key={tech.id}
                                className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-2.5"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="font-semibold text-sm text-zinc-100">{tech.fullName}</div>
                                        <div className="text-xs text-zinc-400">{tech.specialty}</div>
                                    </div>
                                    <span className="text-xs text-emerald-400">
                                        {tech.isActive ? "Активен" : "Неактивен"}
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-2 pt-1">
                                    {tech.schedules.length > 0 ? (
                                        tech.schedules.map((s) => (
                                            <span
                                                key={s.id}
                                                className="px-2.5 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-xs text-zinc-200 font-mono"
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
                </div>

                {/* Форма назначения смены */}
                <form
                    action={addScheduleAction}
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4 h-fit"
                >
                    <h2 className="text-base font-semibold text-zinc-100">+ Назначить смену мастеру</h2>

                    <div className="space-y-3 text-sm">
                        <div>
                            <label className="block text-xs text-zinc-400 mb-1">Автомеханик</label>
                            <select
                                name="technicianId"
                                required
                                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100"
                            >
                                {technicians.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.fullName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs text-zinc-400 mb-1">Дата смены</label>
                            <input
                                name="workDate"
                                type="date"
                                required
                                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1">Начало</label>
                                <input
                                    name="shiftStart"
                                    type="time"
                                    defaultValue="09:00"
                                    required
                                    className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-400 mb-1">Окончание</label>
                                <input
                                    name="shiftEnd"
                                    type="time"
                                    defaultValue="21:00"
                                    required
                                    className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition"
                    >
                        Сохранить смену
                    </button>
                </form>
            </div>

            {/* Блок 2: Боксы и Каталог услуг */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Боксы */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                    <h2 className="text-base font-semibold text-zinc-100">Боксы и посты ({bays.length})</h2>
                    <div className="space-y-2 text-xs">
                        {bays.map((b) => (
                            <div
                                key={b.id}
                                className="flex justify-between items-center p-2.5 rounded-lg bg-zinc-900 border border-zinc-800"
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
                            placeholder="Бокс 4 (Развал-схождение)"
                            required
                            className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
                        />
                        <select
                            name="bayType"
                            className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
                        >
                            <option value="REPAIR">Ремонт</option>
                            <option value="WASH">Мойка</option>
                        </select>
                        <button
                            type="submit"
                            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-100"
                        >
                            + Бокс
                        </button>
                    </form>
                </div>

                {/* Услуги */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                    <h2 className="text-base font-semibold text-zinc-100">
                        Прайс-лист услуг ({services.length})
                    </h2>
                    <div className="space-y-2 text-xs">
                        {services.map((s) => (
                            <div
                                key={s.id}
                                className="flex justify-between items-center p-2.5 rounded-lg bg-zinc-900 border border-zinc-800"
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
                            className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
                        />
                        <input
                            name="defaultDurationMin"
                            type="number"
                            defaultValue={60}
                            min={15}
                            placeholder="Мин"
                            className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
                        />
                        <div className="flex gap-1.5">
                            <input
                                name="laborPrice"
                                type="number"
                                placeholder="Цена ₽"
                                required
                                className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
                            />
                            <button
                                type="submit"
                                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-100 shrink-0"
                            >
                                +
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
