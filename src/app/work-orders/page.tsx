import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { addPartToWorkOrderAction, closeWorkOrderAction } from "@/app/actions";

export default async function WorkOrdersPage() {
    const session = await getSession();
    if (!session) redirect("/login");
    if (session.role === "CLIENT") redirect("/portal");

    const [workOrders, parts] = await Promise.all([
        prisma.workOrder.findMany({
            orderBy: { orderNumber: "desc" },
            include: {
                appointment: {
                    include: { customer: true, vehicle: true, technician: true, bay: true, service: true },
                },
                parts: { include: { part: true } },
            },
        }),
        prisma.sparePart.findMany({ where: { stockQuantity: { gt: 0 } } }),
    ]);

    return (
        <div className="min-h-full flex flex-col">
            {/* Единый верхний топбар */}
            <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                <div className="text-zinc-400">
                    Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                    <span className="text-zinc-200 font-medium">Заказ-наряды</span>
                </div>
                <span className="text-zinc-400">{session.fullName}</span>
            </header>

            <div className="p-6 space-y-6 flex-1">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-100">Управление заказ-нарядами</h1>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        Калькуляция работ, списание запчастей со склада и закрытие ремонта.
                    </p>
                </div>

                {workOrders.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {workOrders.map((wo) => {
                            const total = Number(wo.laborTotal) + Number(wo.partsTotal);

                            return (
                                <div
                                    key={wo.id}
                                    className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 space-y-4"
                                >
                                    <div className="flex items-center justify-between border-b border-[#1E2530] pb-3">
                                        <div>
                                            <span className="font-mono font-bold text-emerald-400 text-base">
                                                #{wo.orderNumber}
                                            </span>
                                            <span className="ml-3 text-sm font-semibold text-zinc-100">
                                                {wo.appointment.vehicle.makeModel} ({wo.appointment.vehicle.licensePlate})
                                            </span>
                                        </div>
                                        <span className="px-2.5 py-0.5 rounded-full text-xs bg-[#0B0E11] border border-[#1E2530] text-zinc-300">
                                            {wo.status === "CLOSED" ? "Закрыт" : "В работе"}
                                        </span>
                                    </div>

                                    <div className="text-xs text-zinc-400 space-y-1">
                                        <div>Клиент: {wo.appointment.customer.fullName}</div>
                                        <div>
                                            Мастер: {wo.appointment.technician.fullName} • {wo.appointment.bay.name}
                                        </div>
                                    </div>

                                    <div className="bg-[#0B0E11] border border-[#1E2530] rounded-lg p-3.5 space-y-2 text-xs">
                                        <div className="flex justify-between text-zinc-300">
                                            <span>Работа: {wo.appointment.service.name}</span>
                                            <span>{Number(wo.laborTotal).toLocaleString("ru-RU")} ₽</span>
                                        </div>

                                        {wo.parts.map((item) => (
                                            <div key={item.id} className="flex justify-between text-zinc-400">
                                                <span>
                                                    Деталь: {item.part.name} × {item.quantity} шт.
                                                </span>
                                                <span>
                                                    {(Number(item.priceAtSale) * item.quantity).toLocaleString("ru-RU")} ₽
                                                </span>
                                            </div>
                                        ))}

                                        <div className="border-t border-[#1E2530] pt-2 flex justify-between font-bold text-sm text-zinc-100">
                                            <span>Итого к оплате:</span>
                                            <span>{total.toLocaleString("ru-RU")} ₽</span>
                                        </div>
                                    </div>

                                    {wo.status !== "CLOSED" && (
                                        <div className="flex flex-col sm:flex-row gap-3 pt-1">
                                            <form action={addPartToWorkOrderAction} className="flex-1 flex gap-2">
                                                <input type="hidden" name="workOrderId" value={wo.id} />
                                                <select
                                                    name="partId"
                                                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs text-zinc-100"
                                                >
                                                    {parts.map((p) => (
                                                        <option key={p.id} value={p.id}>
                                                            {p.name} ({p.stockQuantity} шт.) — {Number(p.unitPrice)} ₽
                                                        </option>
                                                    ))}
                                                </select>
                                                <input
                                                    name="quantity"
                                                    type="number"
                                                    defaultValue={1}
                                                    min={1}
                                                    className="w-14 px-2 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs text-zinc-100"
                                                />
                                                <button
                                                    type="submit"
                                                    className="px-3 py-1.5 rounded-lg bg-[#161C24] hover:bg-[#1D2530] border border-[#1E2530] text-xs text-zinc-200"
                                                >
                                                    + Деталь
                                                </button>
                                            </form>

                                            <form
                                                action={async () => {
                                                    "use server";
                                                    await closeWorkOrderAction(wo.id);
                                                }}
                                            >
                                                <button
                                                    type="submit"
                                                    className="w-full sm:w-auto px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] text-xs font-semibold"
                                                >
                                                    Закрыть наряд
                                                </button>
                                            </form>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-[#11161D] border border-[#1E2530] rounded-xl py-14 text-center text-xs text-zinc-500">
                        Открытых заказ-нарядов пока нет. Создайте запись в календаре и нажмите «Открыть
                        заказ-наряд».
                    </div>
                )}
            </div>
        </div>
    );
}
