import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") || "").trim();

    if (query.length < 2) {
        return NextResponse.json({ results: [] });
    }

    const [customers, vehicles, workOrders, appointments, technicians, parts] =
        await Promise.all([
            prisma.customer.findMany({
                where: {
                    OR: [
                        { fullName: { contains: query, mode: "insensitive" } },
                        { phone: { contains: query, mode: "insensitive" } },
                    ],
                },
                take: 4,
            }),
            prisma.vehicle.findMany({
                where: {
                    OR: [
                        { makeModel: { contains: query, mode: "insensitive" } },
                        { licensePlate: { contains: query, mode: "insensitive" } },
                    ],
                },
                include: { customer: true },
                take: 4,
            }),
            prisma.workOrder.findMany({
                where: {
                    orderNumber: { contains: query, mode: "insensitive" },
                },
                include: { appointment: { include: { vehicle: true } } },
                take: 4,
            }),
            prisma.appointment.findMany({
                where: {
                    OR: [
                        { service: { name: { contains: query, mode: "insensitive" } } },
                        { customer: { fullName: { contains: query, mode: "insensitive" } } },
                    ],
                },
                include: { vehicle: true, service: true },
                take: 4,
            }),
            prisma.technician.findMany({
                where: {
                    OR: [
                        { fullName: { contains: query, mode: "insensitive" } },
                        { specialty: { contains: query, mode: "insensitive" } },
                    ],
                },
                take: 4,
            }),
            prisma.sparePart.findMany({
                where: {
                    OR: [
                        { name: { contains: query, mode: "insensitive" } },
                        { sku: { contains: query, mode: "insensitive" } },
                    ],
                },
                take: 4,
            }),
        ]);

    const results = [
        ...workOrders.map((wo) => ({
            id: `wo-${wo.id}`,
            category: "Заказ-наряды",
            title: `#${wo.orderNumber} — ${wo.appointment.vehicle.makeModel}`,
            subtitle: `Госномер: ${wo.appointment.vehicle.licensePlate} • Статус: ${wo.status}`,
            href: "/work-orders",
        })),
        ...appointments.map((a) => ({
            id: `appt-${a.id}`,
            category: "Записи",
            title: `${a.service.name} (${a.vehicle.makeModel})`,
            subtitle: new Date(a.startTime).toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
            }),
            href: "/appointments",
        })),
        ...customers.map((c) => ({
            id: `cust-${c.id}`,
            category: "Клиенты",
            title: c.fullName,
            subtitle: c.phone,
            href: "/customers",
        })),
        ...vehicles.map((v) => ({
            id: `veh-${v.id}`,
            category: "Автомобили",
            title: `${v.makeModel} (${v.licensePlate})`,
            subtitle: `Владелец: ${v.customer.fullName} • Пробег: ${v.mileage.toLocaleString("ru-RU")} км`,
            href: "/customers",
        })),
        ...technicians.map((t) => ({
            id: `tech-${t.id}`,
            category: "Мастера",
            title: t.fullName,
            subtitle: `Специализация: ${t.specialty}`,
            href: "/settings",
        })),
        ...parts.map((p) => ({
            id: `part-${p.id}`,
            category: "Запчасти и склад",
            title: `${p.name} (${p.sku})`,
            subtitle: `Остаток: ${p.stockQuantity} шт. • Цена: ${Number(p.unitPrice).toLocaleString("ru-RU")} ₽`,
            href: "/inventory",
        })),
    ];

    return NextResponse.json({ results });
}
