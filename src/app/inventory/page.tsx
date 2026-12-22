import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSparePartAction, restockPartAction } from "@/app/actions";

export default async function InventoryPage() {
    const session = await getSession();
    if (!session) redirect("/login");
    if (session.role === "CLIENT") redirect("/portal");

    const parts = await prisma.sparePart.findMany({
        orderBy: [{ stockQuantity: "asc" }, { name: "asc" }],
    });

    const lowStockCount = parts.filter((p) => p.stockQuantity <= p.minStockThreshold).length;

    return (
        <div className="min-h-full flex flex-col">
            {/* Верхний топбар */}
            <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                <div className="text-zinc-400">
                    Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                    <span className="text-zinc-200 font-medium">Запчасти и склад</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-zinc-500">
                        Всего позиций: <strong className="text-zinc-200">{parts.length}</strong>
                    </span>
                    {lowStockCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px]">
                            Дефицит: {lowStockCount}
                        </span>
                    )}
                </div>
            </header>

            <div className="p-6 space-y-6 flex-1">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-100">Складской учет запчастей</h1>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        Добавление новых позиций, контроль критических остатков и оприходование поставок.
                    </p>
                </div>

                {/* Форма создания новой запчасти (для администратора и приемщика) */}
                <form
                    action={createSparePartAction}
                    className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 space-y-4 text-xs"
                >
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-zinc-100">
                            + Добавить новую позицию на склад
                        </h2>
                        <span className="text-[11px] text-zinc-500">
                            Если артикул уже существует, остаток прибавится к текущему
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                        <div>
                            <label className="block text-zinc-400 mb-1">Артикул (SKU) *</label>
                            <input
                                name="sku"
                                required
                                placeholder="OF-204"
                                className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100 font-mono uppercase"
                            />
                        </div>

                        <div className="lg:col-span-2">
                            <label className="block text-zinc-400 mb-1">Наименование детали *</label>
                            <input
                                name="name"
                                required
                                placeholder="Масляный фильтр Bosch"
                                className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1">Кол-во (шт.) *</label>
                            <input
                                name="stockQuantity"
                                type="number"
                                min={0}
                                defaultValue={1}
                                required
                                className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1">Закупка (₽) *</label>
                            <input
                                name="costPrice"
                                type="number"
                                min={0}
                                step="0.01"
                                placeholder="450"
                                required
                                className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1">Продажа (₽) *</label>
                            <input
                                name="unitPrice"
                                type="number"
                                min={0}
                                step="0.01"
                                placeholder="850"
                                required
                                className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-2">
                            <label className="text-zinc-400">Мин. порог уведомления (шт.):</label>
                            <input
                                name="minStockThreshold"
                                type="number"
                                min={1}
                                defaultValue={5}
                                className="w-20 px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-zinc-100"
                            />
                        </div>

                        <button
                            type="submit"
                            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold transition self-start sm:self-auto"
                        >
                            Создать позицию на складе
                        </button>
                    </div>
                </form>

                {/* Таблица текущих остатков */}
                <div className="bg-[#11161D] border border-[#1E2530] rounded-xl overflow-hidden">
                    {parts.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead className="bg-[#0E1319] border-b border-[#1E2530] text-[11px] text-zinc-400 uppercase">
                                    <tr>
                                        <th className="p-4">Артикул (SKU)</th>
                                        <th className="p-4">Наименование</th>
                                        <th className="p-4">Остаток / Мин. порог</th>
                                        <th className="p-4">Закупка / Продажа</th>
                                        <th className="p-4 text-right">Быстрый приход</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#1E2530]/70">
                                    {parts.map((part) => {
                                        const isLow = part.stockQuantity <= part.minStockThreshold;

                                        return (
                                            <tr key={part.id} className="hover:bg-[#151B24] transition">
                                                <td className="p-4 font-mono text-xs text-zinc-400">{part.sku}</td>
                                                <td className="p-4 font-medium text-zinc-100">{part.name}</td>
                                                <td className="p-4">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${isLow
                                                                ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                                                                : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                            }`}
                                                    >
                                                        {part.stockQuantity} шт. (мин. {part.minStockThreshold})
                                                    </span>
                                                </td>
                                                <td className="p-4 text-xs text-zinc-400">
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
                                                            className="w-20 px-2.5 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] focus:border-emerald-500 text-xs text-zinc-100"
                                                        />
                                                        <button
                                                            type="submit"
                                                            className="px-3 py-1.5 rounded-lg bg-[#161C24] hover:bg-emerald-500 hover:text-[#0B0E11] border border-[#1E2530] text-xs text-zinc-200 font-medium transition"
                                                        >
                                                            + Приход
                                                        </button>
                                                    </form>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-12 text-center text-xs text-zinc-500">
                            На складе пока нет ни одной позиции. Добавьте первую запчасть через форму выше.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
