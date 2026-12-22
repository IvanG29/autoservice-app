import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function CustomersPage() {
    const session = await getSession();
    if (!session) redirect("/login");
    if (session.role === "CLIENT") redirect("/portal");

    const customers = await prisma.customer.findMany({
        orderBy: { createdAt: "desc" },
        include: { vehicles: true, _count: { select: { appointments: true } } },
    });

    return (
        <div className="min-h-full flex flex-col">
            {/* Единый верхний топбар */}
            <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                <div className="text-zinc-400">
                    Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                    <span className="text-zinc-200 font-medium">Клиенты и авто</span>
                </div>
                <span className="text-zinc-400">{session.fullName}</span>
            </header>

            <div className="p-6 space-y-6 flex-1">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-100">База клиентов и автомобилей</h1>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        История обращений, контактные данные владельцев и учет пробега транспортных средств.
                    </p>
                </div>

                <div className="bg-[#11161D] border border-[#1E2530] rounded-xl overflow-hidden">
                    {customers.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#0E1319] border-b border-[#1E2530] text-[11px] text-zinc-400 uppercase">
                                    <tr>
                                        <th className="p-4">Клиент</th>
                                        <th className="p-4">Телефон</th>
                                        <th className="p-4">Автомобили (Госномер / Пробег)</th>
                                        <th className="p-4 text-right">Визитов</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#1E2530]/70">
                                    {customers.map((c) => (
                                        <tr key={c.id} className="hover:bg-[#151B24] transition">
                                            <td className="p-4 font-semibold text-zinc-100">{c.fullName}</td>
                                            <td className="p-4 text-zinc-400 text-xs">{c.phone}</td>
                                            <td className="p-4 text-xs text-zinc-300 space-y-1">
                                                {c.vehicles.length > 0 ? (
                                                    c.vehicles.map((v) => (
                                                        <div key={v.id}>
                                                            {v.makeModel} • <span className="font-mono">{v.licensePlate}</span> •{" "}
                                                            {v.mileage.toLocaleString("ru-RU")} км
                                                        </div>
                                                    ))
                                                ) : (
                                                    <span className="text-zinc-500">Автомобиль не привязан</span>
                                                )}
                                            </td>
                                            <td className="p-4 font-mono text-zinc-300 text-right">
                                                {c._count.appointments}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-14 text-center text-xs text-zinc-500">
                            Клиентская база пока пуста. Клиенты добавляются автоматически при регистрации или
                            оформлении записи.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
