import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { markInvoicePaidAction } from "@/app/actions";

export default async function InvoicesPage() {
    const session = await getSession();
    if (!session) redirect("/login");
    if (session.role === "CLIENT") redirect("/portal");

    const invoices = await prisma.invoice.findMany({
        orderBy: { issuedAt: "desc" },
        include: { workOrder: { include: { appointment: { include: { customer: true } } } } },
    });

    return (
        <div className="min-h-full flex flex-col">
            {/* Единый верхний топбар */}
            <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                <div className="text-zinc-400">
                    Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                    <span className="text-zinc-200 font-medium">Продажи и счета</span>
                </div>
                <span className="text-zinc-400">{session.fullName}</span>
            </header>

            <div className="p-6 space-y-6 flex-1">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-100">Продажи и счета на оплату</h1>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        Контроль выставленных счетов по закрытым заказ-нарядам и фиксация оплат.
                    </p>
                </div>

                <div className="bg-[#11161D] border border-[#1E2530] rounded-xl overflow-hidden">
                    {invoices.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#0E1319] border-b border-[#1E2530] text-[11px] text-zinc-400 uppercase">
                                    <tr>
                                        <th className="p-4">Заказ-наряд</th>
                                        <th className="p-4">Клиент</th>
                                        <th className="p-4">Сумма</th>
                                        <th className="p-4">Статус оплаты</th>
                                        <th className="p-4 text-right">Действие</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#1E2530]/70">
                                    {invoices.map((inv) => (
                                        <tr key={inv.id} className="hover:bg-[#151B24] transition">
                                            <td className="p-4 font-mono text-emerald-400">
                                                #{inv.workOrder.orderNumber}
                                            </td>
                                            <td className="p-4 text-zinc-200">
                                                {inv.workOrder.appointment.customer.fullName}
                                            </td>
                                            <td className="p-4 font-semibold text-zinc-100">
                                                {Number(inv.amount).toLocaleString("ru-RU")} ₽
                                            </td>
                                            <td className="p-4">
                                                <span
                                                    className={`px-2.5 py-0.5 rounded-full text-xs border ${inv.isPaid
                                                            ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                                            : "bg-amber-500/15 text-amber-400 border-amber-500/30"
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
                                                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold text-xs transition"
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
                    ) : (
                        <div className="py-14 text-center text-xs text-zinc-500">
                            Счетов на оплату пока нет. Счет формируется автоматически при закрытии заказ-наряда.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
