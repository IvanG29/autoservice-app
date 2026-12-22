import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { ReportsLineChart, type ReportChartPoint } from "@/components/modules/reports-line-chart";

export default async function ReportsPage() {
    const session = await getSession();
    if (!session) redirect("/login");
    if (session.role === "CLIENT") redirect("/portal");

    const [workOrders, technicians] = await Promise.all([
        prisma.workOrder.findMany({
            orderBy: { orderNumber: "desc" },
            include: {
                appointment: {
                    include: { customer: true, vehicle: true, technician: true, service: true },
                },
            },
        }),
        prisma.technician.findMany({
            include: {
                appointments: {
                    include: { workOrder: true },
                },
            },
        }),
    ]);

    const closedOrders = workOrders.filter((w) => w.status === "CLOSED");
    const totalRevenue = workOrders.reduce(
        (sum, w) => sum + Number(w.laborTotal) + Number(w.partsTotal),
        0
    );
    const totalLaborRevenue = workOrders.reduce((sum, w) => sum + Number(w.laborTotal), 0);
    const totalProfit = workOrders.reduce((sum, w) => sum + Number(w.grossProfit), 0);

    const averageCheck = workOrders.length > 0 ? totalRevenue / workOrders.length : 0;
    const maxCheck = workOrders.reduce(
        (max, w) => Math.max(max, Number(w.laborTotal) + Number(w.partsTotal)),
        0
    );

    const avgCheckPct = maxCheck > 0 ? Math.min(100, Math.round((averageCheck / maxCheck) * 100)) : 0;
    const closedPct =
        workOrders.length > 0 ? Math.round((closedOrders.length / workOrders.length) * 100) : 0;
    const marginPct =
        totalRevenue > 0 ? Math.min(100, Math.round((totalProfit / totalRevenue) * 100)) : 0;

    // Сбор статистики по дням за последние 30 дней для градиентного графика
    const now = new Date();
    const dailyMap = new Map<string, ReportChartPoint>();

    for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const dateKey = d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
        dailyMap.set(dateKey, { date: dateKey, labor: 0, parts: 0 });
    }

    for (const wo of workOrders) {
        const dateObj = wo.closedAt ?? wo.appointment.startTime;
        const dateKey = dateObj.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
        const existing = dailyMap.get(dateKey);
        if (existing) {
            existing.labor += Number(wo.laborTotal);
            existing.parts += Number(wo.partsTotal);
        }
    }

    const chartData = Array.from(dailyMap.values());

    return (
        <div className="min-h-full flex flex-col">
            {/* Верхний топбар */}
            <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                <div className="text-zinc-400">
                    Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                    <span className="text-zinc-200 font-medium">Отчеты</span>
                </div>
                <span className="text-zinc-400">{session.fullName}</span>
            </header>

            <div className="p-6 space-y-6 flex-1">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-100">Аналитика и отчеты СТО</h1>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        Финансовая эффективность, динамика выручки и вклад каждого мастера.
                    </p>
                </div>

                {/* 3 верхние карточки KPI */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between space-y-3">
                        <div>
                            <div className="text-xs text-zinc-400">Средний чек заказ-наряда</div>
                            <div className="text-2xl font-bold text-zinc-100 mt-2">
                                {Math.round(averageCheck).toLocaleString("ru-RU")} ₽
                            </div>
                            <div className="text-xs text-zinc-500 mt-1">
                                По всем нарядам ({workOrders.length} шт.)
                            </div>
                        </div>
                        <div className="space-y-1.5 pt-1">
                            <div className="flex justify-between text-[11px] text-zinc-500">
                                <span>От максимального чека ({maxCheck.toLocaleString("ru-RU")} ₽)</span>
                                <span className="font-mono text-zinc-300">{avgCheckPct}%</span>
                            </div>
                            <Progress value={avgCheckPct} className="h-1.5 bg-[#1A202C] [&>div]:bg-zinc-200" />
                        </div>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between space-y-3">
                        <div>
                            <div className="text-xs text-zinc-400">Закрытые заказ-наряды</div>
                            <div className="text-2xl font-bold text-emerald-400 mt-2">{closedOrders.length}</div>
                            <div className="text-xs text-zinc-500 mt-1">
                                Из {workOrders.length} открытых в системе
                            </div>
                        </div>
                        <div className="space-y-1.5 pt-1">
                            <div className="flex justify-between text-[11px] text-zinc-500">
                                <span>Доля завершенных работ</span>
                                <span className="font-mono text-emerald-400">{closedPct}%</span>
                            </div>
                            <Progress value={closedPct} className="h-1.5 bg-[#1A202C] [&>div]:bg-emerald-400" />
                        </div>
                    </div>

                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between space-y-3">
                        <div>
                            <div className="text-xs text-zinc-400">Рентабельность (Валовая прибыль)</div>
                            <div className="text-2xl font-bold text-blue-400 mt-2">{marginPct}%</div>
                            <div className="text-xs text-zinc-500 mt-1">
                                Прибыль: {totalProfit.toLocaleString("ru-RU")} ₽
                            </div>
                        </div>
                        <div className="space-y-1.5 pt-1">
                            <div className="flex justify-between text-[11px] text-zinc-500">
                                <span>Маржинальность выручки</span>
                                <span className="font-mono text-blue-400">{marginPct}%</span>
                            </div>
                            <Progress value={marginPct} className="h-1.5 bg-[#1A202C] [&>div]:bg-blue-400" />
                        </div>
                    </div>
                </div>

                {/* Градиентный Area Chart из shadcn/ui */}
                <ReportsLineChart data={chartData} />

                {/* Таблица выработки мастеров */}
                <div className="bg-[#11161D] border border-[#1E2530] rounded-xl overflow-hidden">
                    <div className="p-5 border-b border-[#1E2530] flex items-center justify-between">
                        <h2 className="text-base font-semibold text-zinc-100">Выработка и загрузка мастеров</h2>
                        <span className="text-xs text-zinc-500">
                            Общий фонд работ: {totalLaborRevenue.toLocaleString("ru-RU")} ₽
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#0E1319] border-b border-[#1E2530] text-[11px] text-zinc-400 uppercase">
                                <tr>
                                    <th className="p-4">Мастер</th>
                                    <th className="p-4">Специализация</th>
                                    <th className="p-4">Выполнено заказов</th>
                                    <th className="p-4 w-56">Доля в выручке</th>
                                    <th className="p-4 text-right">Выручка по работам</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#1E2530]/70">
                                {technicians.map((tech) => {
                                    const ordersWithWo = tech.appointments.filter((a) => a.workOrder);
                                    const laborSum = ordersWithWo.reduce(
                                        (sum, a) => sum + Number(a.workOrder?.laborTotal ?? 0),
                                        0
                                    );
                                    const sharePct =
                                        totalLaborRevenue > 0 ? Math.round((laborSum / totalLaborRevenue) * 100) : 0;

                                    return (
                                        <tr key={tech.id} className="hover:bg-[#151B24] transition">
                                            <td className="p-4 font-semibold text-zinc-100">{tech.fullName}</td>
                                            <td className="p-4 text-zinc-400 text-xs">{tech.specialty}</td>
                                            <td className="p-4 font-mono text-zinc-200">{ordersWithWo.length}</td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2.5">
                                                    <Progress
                                                        value={sharePct}
                                                        className="h-1.5 flex-1 bg-[#1A202C] [&>div]:bg-emerald-400"
                                                    />
                                                    <span className="font-mono text-xs text-zinc-400 w-9 text-right">
                                                        {sharePct}%
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-right font-semibold text-emerald-400">
                                                {laborSum.toLocaleString("ru-RU")} ₽
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
