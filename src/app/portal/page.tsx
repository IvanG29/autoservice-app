import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createAppointmentAction } from "@/app/actions";
import { logoutAction } from "@/app/auth-actions";

export default async function ClientPortalPage() {
    const session = await getSession();
    if (!session) redirect("/login");
    if (session.role !== "CLIENT") redirect("/dashboard");

    const [myAppointments, services, bays, technicians] = await Promise.all([
        session.customerId
            ? prisma.appointment.findMany({
                where: { customerId: session.customerId },
                orderBy: { startTime: "desc" },
                include: { vehicle: true, service: true, bay: true, technician: true, workOrder: true },
            })
            : [],
        prisma.service.findMany({ orderBy: { name: "asc" } }),
        prisma.bay.findMany({ orderBy: { name: "asc" } }),
        prisma.technician.findMany({ where: { isActive: true } }),
    ]);

    return (
        <div className="min-h-screen bg-[#0B0E11] text-zinc-100">
            <header className="border-b border-[#1E2530] px-6 h-14 flex items-center justify-between max-w-6xl mx-auto">
                <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-[#0B0E11] font-black text-xs">
                        ⚙
                    </div>
                    <span className="text-sm font-bold">СТО-КОНТРОЛЬ · Кабинет клиента</span>
                </div>

                <div className="flex items-center gap-4 text-xs">
                    <span className="text-zinc-300">{session.fullName}</span>
                    <form action={logoutAction}>
                        <button type="submit" className="text-zinc-400 hover:text-zinc-100">
                            Выйти
                        </button>
                    </form>
                </div>
            </header>

            <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Форма онлайн-записи */}
                <form
                    action={createAppointmentAction}
                    className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 space-y-4 text-xs h-fit"
                >
                    <h2 className="text-base font-bold text-zinc-100">Записаться на обслуживание</h2>

                    <input type="hidden" name="fullName" value={session.fullName} />
                    <input type="hidden" name="phone" value={session.phone} />

                    <div>
                        <label className="block text-zinc-400 mb-1">Марка и модель авто</label>
                        <input
                            name="makeModel"
                            required
                            placeholder="Toyota Camry"
                            className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="block text-zinc-400 mb-1">Госномер</label>
                            <input
                                name="licensePlate"
                                required
                                placeholder="А123ВС77"
                                className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 font-mono uppercase"
                            />
                        </div>
                        <div>
                            <label className="block text-zinc-400 mb-1">Пробег (км)</label>
                            <input
                                name="mileage"
                                type="number"
                                defaultValue={0}
                                className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-zinc-400 mb-1">Услуга</label>
                        <select
                            name="serviceId"
                            required
                            className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                        >
                            {services.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name} — {Number(s.laborPrice).toLocaleString("ru-RU")} ₽
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-zinc-400 mb-1">Дата и время визита</label>
                        <input
                            name="startTime"
                            type="datetime-local"
                            required
                            className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                        />
                    </div>

                    <div>
                        <label className="block text-zinc-400 mb-1">Пост / Бокс</label>
                        <select
                            name="bayId"
                            required
                            className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                        >
                            {bays.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-zinc-400 mb-1">Мастер</label>
                        <select
                            name="technicianId"
                            required
                            className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                        >
                            {technicians.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.fullName} ({t.specialty})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-zinc-400 mb-1">Комментарий к заказу</label>
                        <input
                            name="customerNotes"
                            placeholder="Опишите проблему или пожелания..."
                            className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-bold transition"
                    >
                        Подтвердить запись
                    </button>
                </form>

                {/* История и активные записи клиента */}
                <div className="lg:col-span-2 bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-zinc-100">
                        Мои записи и заказы ({myAppointments.length})
                    </h2>

                    {myAppointments.length > 0 ? (
                        <div className="space-y-3">
                            {myAppointments.map((appt) => (
                                <div
                                    key={appt.id}
                                    className="p-4 rounded-xl bg-[#0B0E11] border border-[#1E2530] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                                >
                                    <div className="space-y-1">
                                        <div className="font-bold text-sm text-zinc-100">
                                            {appt.service.name} · {appt.vehicle.makeModel} ({appt.vehicle.licensePlate})
                                        </div>
                                        <div className="text-zinc-400">
                                            Дата:{" "}
                                            {new Date(appt.startTime).toLocaleString("ru-RU", {
                                                day: "numeric",
                                                month: "long",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}{" "}
                                            • {appt.bay.name}
                                        </div>
                                    </div>
                                    <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-medium self-start sm:self-center">
                                        {appt.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-16 text-center text-xs text-zinc-500">
                            У вас пока нет записей. Заполните форму слева, чтобы выбрать удобное время.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
