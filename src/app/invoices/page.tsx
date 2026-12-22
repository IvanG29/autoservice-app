import { prisma } from "@/lib/prisma";
import { markInvoicePaidAction } from "@/app/actions";

export default async function InvoicesPage() {
    const invoices = await prisma.invoice.findMany({
        orderBy: { issuedAt: "desc" },
        include: { workOrder: { include: { appointment: { include: { customer: true } } } } },
    });

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-zinc-100">Продажи и счета на оплату</h1>
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-900/80 border-b border-zinc-800 text-xs text-zinc-400 uppercase">
                        <tr>
                            <th className="p-4">Заказ-наряд</th>
                            <th className="p-4">Клиент</th>
                            <th className="p-4">Сумма</th>
                            <th className="p-4">Статус оплаты</th>
                            <th className="p-4 text-right">Действие</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                        {invoices.map((inv) => (
                            <tr key={inv.id}>
                                <td className="p-4 font-mono text-emerald-400">#{inv.workOrder.orderNumber}</td>
                                <td className="p-4 text-zinc-200">{inv.workOrder.appointment.customer.fullName}</td>
                                <td className="p-4 font-semibold text-zinc-100">
                                    {Number(inv.amount).toLocaleString("ru-RU")} ₽
                                </td>
                                <td className="p-4">
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-xs ${inv.isPaid
                                            ? "bg-emerald-500/15 text-emerald-300"
                                            : "bg-amber-500/20 text-amber-300"
                                            }`}
                                    >
                                        {inv.isPaid ? "Оплачен" : "Ожидает оплаты"}
                                    </span>
                                </td>
                                <td className="p-4 text-right">
                                    {!inv.isPaid && (
                                        <form
                                            action={async () => {
                                                "use server";
                                                await markInvoicePaidAction(inv.id);
                                            }}
                                        >
                                            <button
                                                type="submit"
                                                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
                                            >
                                                Подтвердить оплату
                                            </button>
                                        </form>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
