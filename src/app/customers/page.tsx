import { prisma } from "@/lib/prisma";

export default async function CustomersPage() {
    const customers = await prisma.customer.findMany({
        include: { vehicles: true, _count: { select: { appointments: true } } },
    });

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-zinc-100">База клиентов и автомобилей</h1>
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-900/80 border-b border-zinc-800 text-xs text-zinc-400 uppercase">
                        <tr>
                            <th className="p-4">Клиент</th>
                            <th className="p-4">Телефон</th>
                            <th className="p-4">Автомобили (Госномер / Пробег)</th>
                            <th className="p-4">Визитов</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                        {customers.map((c) => (
                            <tr key={c.id}>
                                <td className="p-4 font-semibold text-zinc-100">{c.fullName}</td>
                                <td className="p-4 text-zinc-400">{c.phone}</td>
                                <td className="p-4 text-xs text-zinc-300 space-y-1">
                                    {c.vehicles.map((v) => (
                                        <div key={v.id}>
                                            {v.makeModel} • <span className="font-mono">{v.licensePlate}</span> •{" "}
                                            {v.mileage.toLocaleString("ru-RU")} км
                                        </div>
                                    ))}
                                </td>
                                <td className="p-4 font-mono text-zinc-300">{c._count.appointments}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
