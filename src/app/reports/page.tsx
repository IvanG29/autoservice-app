import { prisma } from "@/lib/prisma";

export default async function ReportsPage() {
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
    const totalProfit = workOrders.reduce((sum, w) => sum + Number(w.grossProfit), 0);
    const averageCheck = workOrders.length > 0 ? totalRevenue / workOrders.length : 0;

    return (
        <div className="space-y-6">
            <div>
                <div className="text-xs text-zinc-500">Главная / Отчеты</div>
                <h1 className="text-2xl font-bold text-zinc-100 mt-1">Аналитика и отчеты СТО</h1>
            </div>

            {/* Сводные показатели */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
                    <div className="text-xs text-zinc-400">Средний чек заказ-наряда</div>
                    <div className="text-2xl font-bold text-zinc-100 mt-2">
                        {Math.round(averageCheck).toLocaleString("ru-RU")} ₽
                    </div>
                    <div className="text-xs text-zinc-500 mt-1">По всем нарядам ({workOrders.length} шт.)</div>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
                    <div className="text-xs text-zinc-400">Закрытые заказ-наряды</div>
                    <div className="text-2xl font-bold text-emerald-400 mt-2">{closedOrders.length}</div>
                    <div className="text-xs text-zinc-500 mt-1">Из {workOrders.length} открытых в системе</div>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
                    <div className="text-xs text-zinc-400">Рентабельность (Валовая прибыль)</div>
                    <div className="text-2xl font-bold text-blue-400 mt-2">
                        {totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0}%
                    </div>
                    <div className="text-xs text-zinc-500 mt-1">
                        Прибыль: {totalProfit.toLocaleString("ru-RU")} ₽
                    </div>
                </div>
            </div>

            {/* Выработка по автомеханикам */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-zinc-800">
                    <h2 className="text-base font-semibold text-zinc-100">Выработка и загрузка мастеров</h2>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-900/80 border-b border-zinc-800 text-xs text-zinc-400 uppercase">
                        <tr>
                            <th className="p-4">Мастер</th>
                            <th className="p-4">Специализация</th>
                            <th className="p-4">Выполнено заказов</th>
                            <th className="p-4 text-right">Выручка по работам</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                        {technicians.map((tech) => {
                            const ordersWithWo = tech.appointments.filter((a) => a.workOrder);
                            const laborSum = ordersWithWo.reduce(
                                (sum, a) => sum + Number(a.workOrder?.laborTotal ?? 0),
                                0
                            );

                            return (
                                <tr key={tech.id} className="hover:bg-zinc-900/40">
                                    <td className="p-4 font-semibold text-zinc-100">{tech.fullName}</td>
                                    <td className="p-4 text-zinc-400">{tech.specialty}</td>
                                    <td className="p-4 font-mono text-zinc-200">{ordersWithWo.length}</td>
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
    );
}
