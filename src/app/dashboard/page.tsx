import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { RevenueLineChart, type ChartPoint } from "@/components/modules/revenue-line-chart";
import {
    DashboardPeriodPicker,
    type DashboardPeriod,
} from "@/components/modules/dashboard-period-picker";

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

function getPeriodRange(period: DashboardPeriod, now: Date) {
    const monthShort = now.toLocaleDateString("ru-RU", { month: "short" }).replace(".", "");
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    if (period === "today") {
        return {
            start: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0),
            end: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59),
            label: now.toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" }),
        };
    }

    if (period === "week") {
        const start = new Date(now);
        start.setDate(now.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        return {
            start,
            end: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59),
            label: "Последние 7 дней",
        };
    }

    if (period === "prev_month") {
        const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0);
        const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
        const prevMonthName = prevStart.toLocaleDateString("ru-RU", { month: "short" }).replace(".", "");
        return {
            start: prevStart,
            end: prevEnd,
            label: `1–${prevEnd.getDate()} ${prevMonthName}. ${prevStart.getFullYear()}`,
        };
    }

    if (period === "all") {
        return {
            start: new Date(2000, 0, 1),
            end: new Date(2100, 0, 1),
            label: "За всё время",
        };
    }

    return {
        start: new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0),
        end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59),
        label: `1–${daysInMonth} ${monthShort}. ${now.getFullYear()}`,
    };
}

export default async function DashboardPage({
    searchParams,
}: {
    searchParams: Promise<{ period?: string }>;
}) {
    const session = await getSession();
    if (!session) redirect("/login");
    if (session.role === "CLIENT") redirect("/portal");

    const resolvedParams = await searchParams;
    const validPeriods: DashboardPeriod[] = ["today", "week", "month", "prev_month", "all"];
    const period: DashboardPeriod = validPeriods.includes(resolvedParams.period as DashboardPeriod)
        ? (resolvedParams.period as DashboardPeriod)
        : "month";

    const now = new Date();
    const { start: rangeStart, end: rangeEnd, label: periodLabel } = getPeriodRange(period, now);

    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    const [
        bays,
        todayAppointments,
        allWorkOrders,
        allParts,
        unpaidInvoicesCount,
        automations,
        activeTechCount,
    ] = await Promise.all([
        prisma.bay.findMany({ orderBy: { name: "asc" } }),
        prisma.appointment.findMany({
            where: { startTime: { gte: startOfDay, lte: endOfDay } },
            orderBy: { startTime: "asc" },
            take: 6,
            include: { customer: true, vehicle: true, service: true, technician: true },
        }),
        prisma.workOrder.findMany({
            include: { appointment: true },
        }),
        prisma.sparePart.findMany({
            orderBy: { stockQuantity: "asc" },
        }),
        prisma.invoice.count({ where: { isPaid: false } }),
        prisma.automation.findMany(),
        prisma.technician.count({ where: { isActive: true } }),
    ]);

    // Фильтрация заказ-нарядов по выбранному периоду
    const filteredWorkOrders = allWorkOrders.filter((wo) => {
        const date = wo.closedAt ?? wo.appointment.startTime;
        return date >= rangeStart && date <= rangeEnd;
    });

    // Финансовые метрики за период
    const totalRevenue = filteredWorkOrders.reduce(
        (acc, w) => acc + Number(w.laborTotal) + Number(w.partsTotal),
        0
    );
    const partsRevenue = filteredWorkOrders.reduce((acc, w) => acc + Number(w.partsTotal), 0);
    const grossProfit = filteredWorkOrders.reduce((acc, w) => acc + Number(w.grossProfit), 0);
    const closedOrdersCount = filteredWorkOrders.filter((w) => w.status === "CLOSED").length;

    // Точный расчет текущей загрузки боксов и мастеров
    const activeBayIds = new Set([
        ...bays.filter((b) => b.isOccupied).map((b) => b.id),
        ...todayAppointments.filter((a) => a.status === "IN_PROGRESS").map((a) => a.bayId),
    ]);

    const occupiedBaysCount = activeBayIds.size;
    const occupancyPercent =
        bays.length > 0 ? Math.round((occupiedBaysCount / bays.length) * 100) : 0;

    const repairBays = bays.filter((b) => b.bayType === "REPAIR");
    const washBays = bays.filter((b) => b.bayType === "WASH");

    const busyRepair = repairBays.filter((b) => activeBayIds.has(b.id)).length;
    const repairPct = repairBays.length > 0 ? Math.round((busyRepair / repairBays.length) * 100) : 0;

    const busyWash = washBays.filter((b) => activeBayIds.has(b.id)).length;
    const washPct = washBays.length > 0 ? Math.round((busyWash / washBays.length) * 100) : 0;

    const inProgressOrdersCount = allWorkOrders.filter((w) => w.status === "OPEN").length;
    const activeWorkCount = Math.max(inProgressOrdersCount, occupiedBaysCount);
    const techLoadPercent =
        activeTechCount > 0 ? Math.min(100, Math.round((activeWorkCount / activeTechCount) * 100)) : 0;

    const awaitingApproval = allWorkOrders.filter((w) => w.status === "AWAITING_APPROVAL").length;
    const readyPickup = allWorkOrders.filter((w) => w.status === "READY_FOR_PICKUP").length;

    // Дефицитные позиции склада
    const lowStockParts = allParts
        .filter((p) => p.stockQuantity <= p.minStockThreshold)
        .slice(0, 4);

    // Формирование точек по дням для интерактивного линейного графика shadcn
    const targetMonthDate =
        period === "prev_month"
            ? new Date(now.getFullYear(), now.getMonth() - 1, 1)
            : new Date(now.getFullYear(), now.getMonth(), 1);

    const chartDaysInMonth = new Date(
        targetMonthDate.getFullYear(),
        targetMonthDate.getMonth() + 1,
        0
    ).getDate();

    const dailyMap = new Map<string, ChartPoint>();
    for (let d = 1; d <= chartDaysInMonth; d++) {
        const dateObj = new Date(targetMonthDate.getFullYear(), targetMonthDate.getMonth(), d);
        const key = dateObj.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
        dailyMap.set(key, { date: key, labor: 0, parts: 0 });
    }

    for (const wo of filteredWorkOrders) {
        const dateObj = wo.closedAt ?? wo.appointment.startTime;
        const key = dateObj.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
        const existing = dailyMap.get(key);
        if (existing) {
            existing.labor += Number(wo.laborTotal);
            existing.parts += Number(wo.partsTotal);
        }
    }

    const chartData = Array.from(dailyMap.values());

    // Счетчики автоматизаций
    const smsQueueCount =
        automations.find((a) => a.ruleType === "APPOINTMENT_REMINDER")?.queuedCount ?? 0;
    const reorderDraftsCount =
        automations.find((a) => a.ruleType === "PARTS_REORDER")?.queuedCount ?? lowStockParts.length;

    const initials = session.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const todayFormatted = now.toLocaleDateString("ru-RU", {
        weekday: "short",
        day: "numeric",
        month: "short",
    });

    return (
        <div className="min-h-full flex flex-col">
            {/* Верхний топбар */}
            <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                <div className="text-zinc-400">
                    Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                    <span className="text-zinc-200 font-medium">Дашборд</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-zinc-400 capitalize">{todayFormatted}</span>
                    <div
                        title={session.fullName}
                        className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-[11px]"
                    >
                        {initials || "АД"}
                    </div>
                </div>
            </header>

            <div className="p-6 space-y-5 flex-1">
                {/* Заголовок + выбор периода */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-100">Дашборд автосервиса</h1>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            Работа сервиса, финансы и планы на одном экране.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <DashboardPeriodPicker currentPeriod={period} currentLabel={periodLabel} />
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
                        <div className="text-[11px] text-zinc-500 mt-1.5">
                            {filteredWorkOrders.length > 0
                                ? `по ${filteredWorkOrders.length} нарядам`
                                : "нет заказов за период"}
                        </div>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-4">
                        <div className="text-[11px] text-zinc-400">Продажи · закрытые заказы</div>
                        <div className="text-xl font-bold text-zinc-100 mt-2">{closedOrdersCount}</div>
                        <div className="text-[11px] text-zinc-500 mt-1.5">
                            средний чек:{" "}
                            {filteredWorkOrders.length > 0
                                ? Math.round(totalRevenue / filteredWorkOrders.length).toLocaleString("ru-RU")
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
                        <div className="text-xl font-bold text-zinc-100 mt-2">{todayAppointments.length}</div>
                        <div className="text-[11px] text-zinc-500 mt-1.5">
                            активных мастеров: {activeTechCount}
                        </div>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-4">
                        <div className="text-[11px] text-zinc-400">Позиций на складе</div>
                        <div className="text-xl font-bold text-zinc-100 mt-2">{allParts.length}</div>
                        <div className="text-[11px] text-zinc-500 mt-1.5">
                            дефицитных: {lowStockParts.length} шт.
                        </div>
                    </div>
                </div>

                {/* Средний ряд: Интерактивный линейный график shadcn + Загрузка с Progress shadcn */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <RevenueLineChart data={chartData} />

                    {/* Карточка загрузки автосервиса на компонентах shadcn Progress */}
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-zinc-100">Загрузка автосервиса</h2>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-medium">
                                Сейчас
                            </span>
                        </div>

                        <div className="space-y-4">
                            {/* 1. Общая загрузка постов (shadcn Progress + сегменты) */}
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span className="text-zinc-300">
                                        Занято {occupiedBaysCount} из {bays.length} постов
                                    </span>
                                    <span className="text-zinc-300 font-mono font-semibold">{occupancyPercent}%</span>
                                </div>
                                <Progress
                                    value={occupancyPercent}
                                    className="h-2 bg-[#1A202C] [&>div]:bg-emerald-400"
                                />
                                {bays.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {bays.map((bay) => {
                                            const busy = activeBayIds.has(bay.id);
                                            return (
                                                <span
                                                    key={bay.id}
                                                    className={`px-2 py-0.5 rounded text-[10px] border ${busy
                                                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                                                            : "bg-[#0B0E11] border-[#1E2530] text-zinc-500"
                                                        }`}
                                                >
                                                    {bay.name}
                                                </span>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* 2. Загрузка мастеров (shadcn Progress) */}
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span className="text-zinc-400">Загрузка мастеров</span>
                                    <span className="font-mono font-semibold text-zinc-200">{techLoadPercent}%</span>
                                </div>
                                <Progress
                                    value={techLoadPercent}
                                    className="h-1.5 bg-[#1A202C] [&>div]:bg-indigo-400"
                                />
                            </div>

                            {/* 3. Раздельные шкалы: Слесарный цех и Автомойка */}
                            <div className="pt-2 border-t border-[#1E2530] grid grid-cols-2 gap-3 text-[11px]">
                                <div>
                                    <div className="flex justify-between text-zinc-400 mb-1">
                                        <span>Слесарные боксы</span>
                                        <span className="font-mono text-zinc-300">
                                            {busyRepair}/{repairBays.length}
                                        </span>
                                    </div>
                                    <Progress
                                        value={repairPct}
                                        className="h-1.5 bg-[#1A202C] [&>div]:bg-emerald-400"
                                    />
                                </div>

                                <div>
                                    <div className="flex justify-between text-zinc-400 mb-1">
                                        <span>Посты мойки</span>
                                        <span className="font-mono text-zinc-300">
                                            {busyWash}/{washBays.length}
                                        </span>
                                    </div>
                                    <Progress value={washPct} className="h-1.5 bg-[#1A202C] [&>div]:bg-sky-400" />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-1">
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

                {/* Нижний ряд: Записи на сегодня + Запчасти с прогресс-барами остатков */}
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

                        {todayAppointments.length > 0 ? (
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
                                        {todayAppointments.map((appt) => {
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
                                                        <div className="font-semibold text-zinc-100">
                                                            {appt.customer.fullName}
                                                        </div>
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
                        ) : (
                            <div className="py-10 text-center text-xs text-zinc-500 border border-dashed border-[#1E2530] rounded-xl">
                                На сегодня записей пока нет. Нажмите «+ Новый заказ», чтобы добавить визит.
                            </div>
                        )}
                    </div>

                    {/* Виджет склада со шкалой остатка shadcn Progress */}
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between space-y-4">
                        <div>
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-zinc-100">Запчасти</h2>
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-medium">
                                    {lowStockParts.length} позиций на исходе
                                </span>
                            </div>
                            <p className="text-xs text-zinc-500 mt-0.5">
                                Закажите запчасти, чтобы не задержать ремонт.
                            </p>

                            {lowStockParts.length > 0 ? (
                                <div className="mt-4 space-y-2.5">
                                    {lowStockParts.map((part) => {
                                        const ratio =
                                            part.minStockThreshold > 0
                                                ? Math.min(100, Math.round((part.stockQuantity / part.minStockThreshold) * 100))
                                                : 0;

                                        return (
                                            <div
                                                key={part.id}
                                                className="p-2.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs space-y-1.5"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-medium text-zinc-200 truncate">{part.name}</span>
                                                    <span className="text-amber-400 font-mono text-[11px] shrink-0">
                                                        {part.stockQuantity} / {part.minStockThreshold}
                                                    </span>
                                                </div>
                                                <Progress
                                                    value={ratio}
                                                    className="h-1 bg-[#1A202C] [&>div]:bg-amber-400"
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="mt-4 py-8 text-center text-xs text-zinc-500 border border-dashed border-[#1E2530] rounded-xl">
                                    Дефицитных позиций на складе нет
                                </div>
                            )}
                        </div>

                        <Link
                            href="/inventory"
                            className="w-full py-2 rounded-lg bg-[#161C24] hover:bg-[#1D2530] border border-[#1E2530] text-center text-xs text-zinc-200 font-medium transition"
                        >
                            Перейти на склад →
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
                            {smsQueueCount} SMS в очереди · за 24 ч до визита
                        </div>
                        <Link href="/automations" className="text-emerald-400 text-[11px] mt-1 inline-block">
                            Настроить правило →
                        </Link>
                    </div>

                    <div className="border-l border-[#1E2530] pl-4">
                        <div className="font-medium text-zinc-200">• Счета и платежи</div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                            Не оплачено: {unpaidInvoicesCount} шт.
                        </div>
                        <Link href="/invoices" className="text-emerald-400 text-[11px] mt-1 inline-block">
                            Настроить правило →
                        </Link>
                    </div>

                    <div className="border-l border-[#1E2530] pl-4">
                        <div className="font-medium text-zinc-200">• Пополнение склада</div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                            {reorderDraftsCount} черновиков заказа
                        </div>
                        <Link href="/inventory" className="text-emerald-400 text-[11px] mt-1 inline-block">
                            Смотреть склад →
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
