import { prisma } from "@/lib/prisma";
import Link from "next/link";

const weeklyBars = [
    { label: "1–7 июн", labor: 6800, parts: 2200 },
    { label: "8–14 июн", labor: 8100, parts: 2150 },
    { label: "15–21 июн", labor: 8900, parts: 2270 },
    { label: "22–30 июн", labor: 9660, parts: 2780 },
];

const statusBadgeMap: Record<string, { text: string; cls: string }> = {
    CONFIRMED: {
        text: "Подтверждено",
        cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    },
    IN_PROGRESS: {
        text: "В работе",
        cls: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    },
    PARTS_HOLD: {
        text: "Ожидание запчастей",
        cls: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    },
    CANCELLED: {
        text: "Отменено",
        cls: "bg-zinc-800 text-zinc-400 border-zinc-700",
    },
};

export default async function DashboardPage() {
    const [bays, appointments, workOrders, lowStockParts, automations, activeTechCount] =
        await Promise.all([
            prisma.bay.findMany(),
            prisma.appointment.findMany({
                orderBy: { startTime: "asc" },
                take: 5,
                include: { customer: true, vehicle: true, service: true, technician: true },
            }),
            prisma.workOrder.findMany(),
            prisma.sparePart.findMany({
                where: { stockQuantity: { lte: 10 } },
                orderBy: { stockQuantity: "asc" },
                take: 4,
            }),
            prisma.automation.findMany(),
            prisma.technician.count({ where: { isActive: true } }),
        ]);

    const totalRevenue = workOrders.reduce(
        (acc, w) => acc + Number(w.laborTotal) + Number(w.partsTotal),
        0
    );
    const partsRevenue = workOrders.reduce((acc, w) => acc + Number(w.partsTotal), 0);
    const grossProfit = workOrders.reduce((acc, w) => acc + Number(w.grossProfit), 0);

    const occupiedBaysCount = bays.filter((b) => b.isOccupied).length;
    const totalBaysCount = Math.max(bays.length, 1);
    const occupancyPercent = Math.round((occupiedBaysCount / totalBaysCount) * 100);

    const awaitingApproval = workOrders.filter((w) => w.status === "AWAITING_APPROVAL").length;
    const readyPickup = workOrders.filter((w) => w.status === "READY_FOR_PICKUP").length;

    const maxBar = 15000;

    return (
        <div className="min-h-full flex flex-col">
            {/* Верхний топбар */}
            <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                <div className="text-zinc-400">
                    Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                    <span className="text-zinc-200 font-medium">Дашборд</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-md bg-[#11161D] border border-[#1E2530] text-zinc-300">
                        Демо-данные
                    </span>
                    <span className="text-zinc-400">Вт, 30 июн.</span>
                    <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-[11px]">
                        АМ
                    </div>
                </div>
            </header>

            <div className="p-6 space-y-5 flex-1">
                {/* Заголовок + кнопки */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-100">Дашборд автосервиса</h1>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            Работа сервиса, финансы и планы на одном экране.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <div className="px-3 py-1.5 rounded-lg bg-[#11161D] border border-[#1E2530] text-xs text-zinc-300">
                            1–30 июн. 2026 ▾
                        </div>
                        <Link
                            href="/appointments"
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold text-xs transition"
                        >
                            + Новый заказ
                        </Link>
                    </div>
                </div>

                {/* 6 KPI карточек */}
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-4">
                        <div className="text-[11px] text-zinc-400">Выручка / оборот</div>
                        <div className="text-xl font-bold text-zinc-100 mt-2">
                            {totalRevenue.toLocaleString("ru-RU")} ₽
                        </div>
                        <div className="text-[11px] text-emerald-400 mt-1.5">↑ 12,4% к прошлому месяцу</div>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-4">
                        <div className="text-[11px] text-zinc-400">Продажи · закрытые заказы</div>
                        <div className="text-xl font-bold text-zinc-100 mt-2">{workOrders.length}</div>
                        <div className="text-[11px] text-zinc-500 mt-1.5">
                            средний чек:{" "}
                            {workOrders.length > 0
                                ? Math.round(totalRevenue / workOrders.length).toLocaleString("ru-RU")
                                : 0}{" "}
                            ₽
                        </div>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-4">
                        <div className="text-[11px] text-zinc-400">Продажи запчастей</div>
                        <div className="text-xl font-bold text-zinc-100 mt-2">
                            {partsRevenue.toLocaleString("ru-RU")} ₽
                        </div>
                        <div className="text-[11px] text-zinc-500 mt-1.5">
                            {totalRevenue > 0 ? Math.round((partsRevenue / totalRevenue) * 100) : 0}% от всей
                            выручки
                        </div>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-4">
                        <div className="text-[11px] text-zinc-400">Валовая прибыль</div>
                        <div className="text-xl font-bold text-zinc-100 mt-2">
                            {grossProfit.toLocaleString("ru-RU")} ₽
                        </div>
                        <div className="text-[11px] text-emerald-400 mt-1.5">
                            {totalRevenue > 0 ? Math.round((grossProfit / totalRevenue) * 100) : 0}% валовой маржи
                        </div>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-4">
                        <div className="text-[11px] text-zinc-400">Записи на сегодня</div>
                        <div className="text-xl font-bold text-zinc-100 mt-2">{appointments.length}</div>
                        <div className="text-[11px] text-zinc-500 mt-1.5">
                            активных мастеров: {activeTechCount}
                        </div>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-4">
                        <div className="text-[11px] text-zinc-400">Оборачиваемость склада</div>
                        <div className="text-xl font-bold text-zinc-100 mt-2">4,2×</div>
                        <div className="text-[11px] text-zinc-500 mt-1.5">за последние 12 месяцев</div>
                    </div>
                </div>

                {/* Средний ряд: Структура выручки + Загрузка автосервиса */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* График структуры выручки */}
                    <div className="lg:col-span-2 bg-[#11161D] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between">
                        <div className="flex items-start justify-between">
                            <div>
                                <h2 className="text-sm font-semibold text-zinc-100">Структура выручки</h2>
                                <p className="text-xs text-zinc-500">Работы и запчасти · итоги по неделям</p>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-zinc-400">
                                <span className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />
                                    Работы
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-sm bg-indigo-400" />
                                    Запчасти
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-4 gap-6 items-end h-44 pt-6 border-b border-[#1E2530] px-4">
                            {weeklyBars.map((bar) => {
                                const total = bar.labor + bar.parts;
                                const laborH = Math.round((bar.labor / maxBar) * 130);
                                const partsH = Math.round((bar.parts / maxBar) * 130);
                                return (
                                    <div key={bar.label} className="flex flex-col items-center gap-2">
                                        <span className="text-[11px] font-semibold text-zinc-200">
                                            {total.toLocaleString("ru-RU")} ₽
                                        </span>
                                        <div className="w-8 flex flex-col rounded-t overflow-hidden">
                                            <div style={{ height: `${partsH}px` }} className="bg-indigo-400 w-full" />
                                            <div style={{ height: `${laborH}px` }} className="bg-emerald-400 w-full" />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="grid grid-cols-4 gap-6 text-center pt-2 text-[11px] text-zinc-500 px-4">
                            {weeklyBars.map((bar) => (
                                <span key={bar.label}>{bar.label}</span>
                            ))}
                        </div>
                    </div>

                    {/* Загрузка автосервиса */}
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-zinc-100">Загрузка автосервиса</h2>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-medium">
                                Сейчас
                            </span>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span className="text-zinc-300">
                                        Занято {occupiedBaysCount} из {bays.length} постов
                                    </span>
                                    <span className="text-zinc-400 font-mono">{occupancyPercent}%</span>
                                </div>
                                <div className="w-full h-2 bg-[#1A202C] rounded-full overflow-hidden">
                                    <div
                                        style={{ width: `${occupancyPercent}%` }}
                                        className="h-full bg-emerald-400 rounded-full"
                                    />
                                </div>
                            </div>

                            <div className="pt-2 border-t border-[#1E2530] space-y-2 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-zinc-400">Загрузка мастеров</span>
                                    <span className="font-semibold text-zinc-100">86%</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-zinc-400">Средний срок ремонта</span>
                                    <span className="font-semibold text-zinc-100">1,8 дня</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#1E2530]">
                                <div className="text-lg font-bold text-amber-400">{awaitingApproval}</div>
                                <div className="text-[11px] text-zinc-400 mt-0.5">Ждут согласования</div>
                            </div>
                            <div className="p-3 rounded-lg bg-[#0B0E11] border border-[#1E2530]">
                                <div className="text-lg font-bold text-emerald-400">{readyPickup}</div>
                                <div className="text-[11px] text-zinc-400 mt-0.5">Готовы к выдаче</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Нижний ряд: Записи на сегодня + Запчасти */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2 bg-[#11161D] border border-[#1E2530] rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-sm font-semibold text-zinc-100">Записи на сегодня</h2>
                                <p className="text-xs text-zinc-500">Ближайшие визиты в расписании</p>
                            </div>
                            <Link href="/appointments" className="text-xs text-emerald-400 hover:underline">
                                Открыть расписание ›
                            </Link>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="text-[10px] text-zinc-500 uppercase border-b border-[#1E2530]">
                                    <tr>
                                        <th className="pb-2.5">Время</th>
                                        <th className="pb-2.5">Клиент / Авто</th>
                                        <th className="pb-2.5">Услуга</th>
                                        <th className="pb-2.5">Статус</th>
                                        <th className="pb-2.5 text-right">Мастер</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#1E2530]/60">
                                    {appointments.map((appt) => {
                                        const badge = statusBadgeMap[appt.status] ?? statusBadgeMap.CONFIRMED;
                                        return (
                                            <tr key={appt.id} className="hover:bg-[#151B24]">
                                                <td className="py-3 font-mono text-zinc-300">
                                                    {new Date(appt.startTime).toLocaleTimeString("ru-RU", {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}
                                                </td>
                                                <td className="py-3">
                                                    <div className="font-semibold text-zinc-100">{appt.customer.fullName}</div>
                                                    <div className="text-[11px] text-zinc-500">
                                                        {appt.vehicle.makeModel} · {appt.vehicle.licensePlate}
                                                    </div>
                                                </td>
                                                <td className="py-3 text-zinc-300">{appt.service.name}</td>
                                                <td className="py-3">
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${badge.cls}`}
                                                    >
                                                        {badge.text}
                                                    </span>
                                                </td>
                                                <td className="py-3 text-right text-zinc-300">
                                                    {appt.technician.fullName.split(" ")[0]}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Запчасти на исходе */}
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between space-y-4">
                        <div>
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-zinc-100">Запчасти</h2>
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-medium">
                                    {lowStockParts.length} позиции на исходе
                                </span>
                            </div>
                            <p className="text-xs text-zinc-500 mt-0.5">
                                Закажите запчасти, чтобы не задержать ремонт.
                            </p>

                            <div className="mt-4 space-y-2.5">
                                {lowStockParts.map((part) => (
                                    <div
                                        key={part.id}
                                        className="flex items-center justify-between p-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs"
                                    >
                                        <span className="font-medium text-zinc-200">{part.name}</span>
                                        <span className="text-amber-400 font-mono text-[11px]">
                                            Осталось {part.stockQuantity} / мин. {part.minStockThreshold}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Link
                            href="/inventory"
                            className="w-full py-2 rounded-lg bg-[#161C24] hover:bg-[#1D2530] border border-[#1E2530] text-center text-xs text-zinc-200 font-medium transition"
                        >
                            Смотреть заказы поставщикам →
                        </Link>
                    </div>
                </div>

                {/* Нижняя полоса автоматизаций */}
                <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center text-xs">
                    <div>
                        <div className="font-semibold text-zinc-100">Автоматизации</div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                            Помогают сервису работать без сбоев
                        </div>
                        <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px]">
                            {automations.filter((a) => a.isActive).length} активны
                        </span>
                    </div>

                    <div className="border-l border-[#1E2530] pl-4">
                        <div className="font-medium text-zinc-200">• Напоминания о записях</div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                            14 SMS в очереди · за 24 ч до визита
                        </div>
                        <Link href="/automations" className="text-emerald-400 text-[11px] mt-1 inline-block">
                            Настроить правило →
                        </Link>
                    </div>

                    <div className="border-l border-[#1E2530] pl-4">
                        <div className="font-medium text-zinc-200">• Счета и платежи</div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                            Не оплачено · напоминание вкл.
                        </div>
                        <Link href="/invoices" className="text-emerald-400 text-[11px] mt-1 inline-block">
                            Настроить правило →
                        </Link>
                    </div>

                    <div className="border-l border-[#1E2530] pl-4">
                        <div className="font-medium text-zinc-200">• Пополнение склада</div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                            3 черновика заказа · нужно согласование
                        </div>
                        <Link href="/inventory" className="text-emerald-400 text-[11px] mt-1 inline-block">
                            Смотреть черновики →
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
