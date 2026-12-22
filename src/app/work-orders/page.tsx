import { prisma } from "@/lib/prisma";
import { addPartToWorkOrderAction, closeWorkOrderAction } from "@/app/actions";

export default async function WorkOrdersPage() {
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
        <div className="space-y-6">
            <div>
                <div className="text-xs text-zinc-500">Главная / Заказ-наряды</div>
                <h1 className="text-2xl font-bold text-zinc-100 mt-1">Управление заказ-нарядами</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {workOrders.map((wo) => {
                    const total = Number(wo.laborTotal) + Number(wo.partsTotal);

                    return (
                        <div key={wo.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                                <div>
                                    <span className="font-mono font-bold text-emerald-400 text-base">
                                        #{wo.orderNumber}
                                    </span>
                                    <span className="ml-3 text-sm font-semibold text-zinc-100">
                                        {wo.appointment.vehicle.makeModel} ({wo.appointment.vehicle.licensePlate})
                                    </span>
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full text-xs bg-zinc-800 text-zinc-300">
                                    {wo.status}
                                </span>
                            </div>

                            <div className="text-xs text-zinc-400 space-y-1">
                                <div>Клиент: {wo.appointment.customer.fullName}</div>
                                <div>
                                    Мастер: {wo.appointment.technician.fullName} • {wo.appointment.bay.name}
                                </div>
                            </div>

                            {/* Список списанных запчастей */}
                            <div className="bg-zinc-900/70 rounded-lg p-3 space-y-2 text-xs">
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

                                <div className="border-t border-zinc-800 pt-2 flex justify-between font-bold text-sm text-zinc-100">
                                    <span>Итого к оплате:</span>
                                    <span>{total.toLocaleString("ru-RU")} ₽</span>
                                </div>
                            </div>

                            {wo.status !== "CLOSED" && (
                                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                    <form action={addPartToWorkOrderAction} className="flex-1 flex gap-2">
                                        <input type="hidden" name="workOrderId" value={wo.id} />
                                        <select
                                            name="partId"
                                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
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
                                            className="w-14 px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
                                        />
                                        <button
                                            type="submit"
                                            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-100"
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
                                            className="w-full sm:w-auto px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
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
        </div>
    );
}
