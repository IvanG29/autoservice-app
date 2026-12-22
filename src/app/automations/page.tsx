import { prisma } from "@/lib/prisma";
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
    const automations = await prisma.automation.findMany({ orderBy: { ruleType: "asc" } });

    return (
        <div className="space-y-6">
            <div>
                <div className="text-xs text-zinc-500">Главная / Автоматизации</div>
                <h1 className="text-2xl font-bold text-zinc-100 mt-1">Правила фоновой автоматизации</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {automations.map((auto) => {
                    const info = ruleMeta[auto.ruleType] ?? {
                        title: auto.ruleType,
                        description: "Системное правило автоматизации",
                    };

                    return (
                        <div
                            key={auto.id}
                            className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between space-y-5"
                        >
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${auto.isActive
                                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                                : "bg-zinc-800 text-zinc-400"
                                            }`}
                                    >
                                        {auto.isActive ? "Активно" : "Отключено"}
                                    </span>
                                    <span className="font-mono text-xs text-zinc-400">
                                        В очереди: <strong className="text-zinc-100">{auto.queuedCount}</strong>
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
                                    className={`w-full py-2 rounded-lg text-xs font-medium transition ${auto.isActive
                                            ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                                            : "bg-emerald-600 hover:bg-emerald-500 text-white"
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
    );
}
