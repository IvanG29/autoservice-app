import { prisma } from "@/lib/prisma";
import { restockPartAction } from "@/app/actions";

export default async function InventoryPage() {
    const parts = await prisma.sparePart.findMany({ orderBy: { stockQuantity: "asc" } });

    return (
        <div className="space-y-6">
            <div>
                <div className="text-xs text-zinc-500">Главная / Запчасти и склад</div>
                <h1 className="text-2xl font-bold text-zinc-100 mt-1">Складской учет запчастей</h1>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-zinc-900/80 border-b border-zinc-800 text-xs text-zinc-400 uppercase">
                        <tr>
                            <th className="p-4">Артикул (SKU)</th>
                            <th className="p-4">Наименование</th>
                            <th className="p-4">Остаток / Мин. порог</th>
                            <th className="p-4">Закупка / Продажа</th>
                            <th className="p-4 text-right">Оприходование</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                        {parts.map((part) => {
                            const isLow = part.stockQuantity <= part.minStockThreshold;

                            return (
                                <tr key={part.id} className="hover:bg-zinc-900/40">
                                    <td className="p-4 font-mono text-xs text-zinc-400">{part.sku}</td>
                                    <td className="p-4 font-medium text-zinc-100">{part.name}</td>
                                    <td className="p-4">
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${isLow
                                                ? "bg-red-500/20 text-red-300 border border-red-500/30"
                                                : "bg-emerald-500/15 text-emerald-300"
                                                }`}
                                        >
                                            {part.stockQuantity} шт. (мин. {part.minStockThreshold})
                                        </span>
                                    </td>
                                    <td className="p-4 text-xs text-zinc-300">
                                        {Number(part.costPrice).toLocaleString("ru-RU")} ₽ /{" "}
                                        <span className="font-semibold text-zinc-100">
                                            {Number(part.unitPrice).toLocaleString("ru-RU")} ₽
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <form action={restockPartAction} className="inline-flex items-center gap-2">
                                            <input type="hidden" name="partId" value={part.id} />
                                            <input
                                                name="amount"
                                                type="number"
                                                min={1}
                                                placeholder="+ шт."
                                                required
                                                className="w-20 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
                                            />
                                            <button
                                                type="submit"
                                                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                                            >
                                                Добавить
                                            </button>
                                        </form>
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
