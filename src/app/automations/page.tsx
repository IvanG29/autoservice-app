import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { toggleAutomationAction } from "@/app/actions";

const ruleMeta: Record<string, { title: string; description: string }> = {
    APPOINTMENT_REMINDER: {
        title: "SMS-напоминание о записи за 24 часа",
        description:
            "Автоматическая отправка сообщения клиенту с датой, временем визита и номером ремонтного бокса.",
    },
    INVOICE_REMINDER: {
        title: "Напоминание о неоплаченных счетах",
        description:
            "Уведомление клиента при закрытии заказ-наряда и наличии открытого счета в статусе ожидания оплаты.",
    },
    PARTS_REORDER: {
        title: "Автоформирование черновиков дозаказа склада",
        description:
            "Создание заявки поставщику при снижении остатка детали ниже критического порога (min_stock_threshold).",
    },
};

export default async function AutomationsPage() {
    const session = await getSession();
    if (!session) redirect("/login");
    if (session.role === "CLIENT") redirect("/portal");

    let automations = await prisma.automation.findMany({ orderBy: { ruleType: "asc" } });

    // Если правил в базе еще нет — создаем 3 базовых правила автоматизации
    if (automations.length === 0) {
        await prisma.automation.createMany({
            data: [
                { ruleType: "APPOINTMENT_REMINDER", isActive: true, queuedCount: 0 },
                { ruleType: "INVOICE_REMINDER", isActive: true, queuedCount: 0 },
                { ruleType: "PARTS_REORDER", isActive: true, queuedCount: 0 },
            ],
        });
        automations = await prisma.automation.findMany({ orderBy: { ruleType: "asc" } });
    }

    // Подсчитываем реальную очередь на основе данных в базе
    const [pendingSmsCount, unpaidInvoicesCount, allParts] = await Promise.all([
        prisma.appointment.count({
            where: { status: "CONFIRMED", smsReminderSent: false },
        }),
        prisma.invoice.count({
            where: { isPaid: false },
        }),
        prisma.sparePart.findMany(),
    ]);

    const lowStockCount = allParts.filter((p) => p.stockQuantity <= p.minStockThreshold).length;

    const liveQueueMap: Record<string, number> = {
        APPOINTMENT_REMINDER: pendingSmsCount,
        INVOICE_REMINDER: unpaidInvoicesCount,
        PARTS_REORDER: lowStockCount,
    };

    return (
        <div className="min-h-full flex flex-col">
            {/* Единый верхний топбар */}
            <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                <div className="text-zinc-400">
                    Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                    <span className="text-zinc-200 font-medium">Автоматизации</span>
                </div>
                <span className="text-zinc-400">{session.fullName}</span>
            </header>

            <div className="p-6 space-y-6 flex-1">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-100">Правила фоновой автоматизации</h1>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        Настройка автоматических SMS-уведомлений клиентам и формирования заявок на пополнение
                        склада.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {automations.map((auto) => {
                        const info = ruleMeta[auto.ruleType] ?? {
                            title: auto.ruleType,
                            description: "Системное правило автоматизации",
                        };
                        const queueCount = liveQueueMap[auto.ruleType] ?? auto.queuedCount;

                        return (
                            <div
                                key={auto.id}
                                className="bg-[#11161D] border border-[#1E2530] rounded-xl p-5 flex flex-col justify-between space-y-5"
                            >
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between">
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${auto.isActive
                                                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                    : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                                                }`}
                                        >
                                            {auto.isActive ? "Активно" : "Отключено"}
                                        </span>
                                        <span className="font-mono text-xs text-zinc-400">
                                            В очереди: <strong className="text-zinc-100">{queueCount}</strong>
                                        </span>
                                    </div>

                                    <h2 className="text-base font-semibold text-zinc-100 pt-1">{info.title}</h2>
                                    <p className="text-xs text-zinc-400 leading-relaxed">{info.description}</p>
                                </div>

                                <form
                                    action={async () => {
                                        "use server";
                                        await toggleAutomationAction(auto.id, auto.isActive);
                                    }}
                                >
                                    <button
                                        type="submit"
                                        className={`w-full py-2 rounded-lg text-xs font-semibold transition ${auto.isActive
                                                ? "bg-[#161C24] hover:bg-[#1D2530] border border-[#1E2530] text-zinc-200"
                                                : "bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11]"
                                            }`}
                                    >
                                        {auto.isActive ? "Приостановить правило" : "Включить правило"}
                                    </button>
                                </form>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
