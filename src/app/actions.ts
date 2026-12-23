"use server";

import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";


async function assertNotDemoUser() {
  const session = await getSession();
  if (!session) throw new Error("Необходима авторизация");
  if (session.phone === "+7 (999) 000-00-99") {
    throw new Error("В демо-режиме изменение данных отключено. Войдите под учетной записью администратора.");
  }
}

// 1. Создание новой записи в календарь с проверкой занятости бокса
export async function createAppointmentAction(formData: FormData) {
    await assertNotDemoUser();
    const fullName = String(formData.get("fullName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const makeModel = String(formData.get("makeModel") || "").trim();
    const year = Number(formData.get("year") || new Date().getFullYear());
    const licensePlate = String(formData.get("licensePlate") || "").trim().toUpperCase();
    const mileage = Number(formData.get("mileage") || 0);
    const bayId = String(formData.get("bayId"));
    const technicianId = String(formData.get("technicianId"));
    const serviceId = String(formData.get("serviceId"));
    const startTimeRaw = String(formData.get("startTime"));
    const customerNotes = String(formData.get("customerNotes") || "").trim();

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    const durationMin = service?.defaultDurationMin ?? 60;

    const startTime = new Date(startTimeRaw);
    const endTime = new Date(startTime.getTime() + durationMin * 60 * 1000);

    await prisma.$transaction(async (tx) => {
        // Проверка пересечения времени в выбранном боксе
        const conflict = await tx.appointment.findFirst({
            where: {
                bayId,
                status: { in: ["CONFIRMED", "IN_PROGRESS", "PARTS_HOLD"] },
                NOT: [{ startTime: { gte: endTime } }, { endTime: { lte: startTime } }],
            },
        });

        if (conflict) {
            throw new Error("Выбранный бокс уже занят на указанный интервал времени.");
        }

        const customer = await tx.customer.upsert({
            where: { phone },
            update: { fullName },
            create: { fullName, phone },
        });

        const vehicle = await tx.vehicle.upsert({
            where: { licensePlate },
            update: { mileage, makeModel },
            create: { customerId: customer.id, makeModel, year, licensePlate, mileage },
        });

        await tx.appointment.create({
            data: {
                customerId: customer.id,
                vehicleId: vehicle.id,
                technicianId,
                bayId,
                serviceId,
                startTime,
                endTime,
                customerNotes,
                status: "CONFIRMED",
            },
        });
    });

    revalidatePath("/appointments");
    revalidatePath("/");
}

// 2. Перевод записи в статус "В работе" и открытие заказ-наряда (#WO)
export async function openWorkOrderAction(appointmentId: string) {
    await prisma.$transaction(async (tx) => {
        const appt = await tx.appointment.findUnique({
            where: { id: appointmentId },
            include: { service: true, workOrder: true },
        });

        if (!appt) throw new Error("Запись не найдена");

        await tx.appointment.update({
            where: { id: appointmentId },
            data: { status: "IN_PROGRESS" },
        });

        await tx.bay.update({
            where: { id: appt.bayId },
            data: { isOccupied: true },
        });

        if (!appt.workOrder) {
            const count = await tx.workOrder.count();
            const orderNumber = `WO-${1043 + count}`;

            await tx.workOrder.create({
                data: {
                    orderNumber,
                    appointmentId: appt.id,
                    status: "OPEN",
                    laborTotal: appt.service.laborPrice,
                    grossProfit: appt.service.laborPrice,
                },
            });
        }
    });

    revalidatePath("/appointments");
    revalidatePath("/work-orders");
    revalidatePath("/");
}

// 3. Добавление запчасти в заказ-наряд со списанием со склада
export async function addPartToWorkOrderAction(formData: FormData) {
    const workOrderId = String(formData.get("workOrderId"));
    const partId = String(formData.get("partId"));
    const quantity = Number(formData.get("quantity") || 1);

    await prisma.$transaction(async (tx) => {
        const part = await tx.sparePart.findUnique({ where: { id: partId } });
        if (!part || part.stockQuantity < quantity) {
            throw new Error("Недостаточно деталей на складе");
        }

        await tx.sparePart.update({
            where: { id: partId },
            data: { stockQuantity: { decrement: quantity } },
        });

        await tx.workOrderPart.upsert({
            where: { workOrderId_partId: { workOrderId, partId } },
            update: { quantity: { increment: quantity } },
            create: {
                workOrderId,
                partId,
                quantity,
                priceAtSale: part.unitPrice,
            },
        });

        const addedTotal = Number(part.unitPrice) * quantity;
        const addedProfit = (Number(part.unitPrice) - Number(part.costPrice)) * quantity;

        await tx.workOrder.update({
            where: { id: workOrderId },
            data: {
                partsTotal: { increment: addedTotal },
                grossProfit: { increment: addedProfit },
            },
        });
    });

    revalidatePath("/work-orders");
    revalidatePath("/inventory");
    revalidatePath("/");
}

// 4. Закрытие заказ-наряда, освобождение бокса и выставление счета
export async function closeWorkOrderAction(workOrderId: string) {
    await prisma.$transaction(async (tx) => {
        const wo = await tx.workOrder.findUnique({
            where: { id: workOrderId },
            include: { appointment: true },
        });
        if (!wo) return;

        const totalAmount = Number(wo.laborTotal) + Number(wo.partsTotal);

        await tx.workOrder.update({
            where: { id: workOrderId },
            data: { status: "CLOSED", closedAt: new Date() },
        });

        await tx.bay.update({
            where: { id: wo.appointment.bayId },
            data: { isOccupied: false },
        });

        await tx.invoice.upsert({
            where: { workOrderId },
            update: { amount: totalAmount },
            create: { workOrderId, amount: totalAmount, isPaid: false },
        });
    });

    revalidatePath("/work-orders");
    revalidatePath("/invoices");
    revalidatePath("/");
}

// 5. Пополнение остатков склада
export async function restockPartAction(formData: FormData) {
    const partId = String(formData.get("partId"));
    const amount = Number(formData.get("amount") || 0);
    if (amount <= 0) return;

    await prisma.sparePart.update({
        where: { id: partId },
        data: { stockQuantity: { increment: amount } },
    });

    revalidatePath("/inventory");
    revalidatePath("/");
}

// 6. Отметка об оплате счета
export async function markInvoicePaidAction(invoiceId: string) {
    await prisma.invoice.update({
        where: { id: invoiceId },
        data: { isPaid: true },
    });

    revalidatePath("/invoices");
    revalidatePath("/");
}

// 7. Переключение активности правила автоматизации
export async function toggleAutomationAction(id: string, currentState: boolean) {
    await prisma.automation.update({
        where: { id },
        data: { isActive: !currentState },
    });

    revalidatePath("/automations");
    revalidatePath("/");
}

// 8. Назначение рабочей смены мастеру (учет таблицы SCHEDULES)
export async function addScheduleAction(formData: FormData) {
    const technicianId = String(formData.get("technicianId"));
    const workDateRaw = String(formData.get("workDate"));
    const shiftStart = String(formData.get("shiftStart") || "09:00");
    const shiftEnd = String(formData.get("shiftEnd") || "21:00");

    const workDate = new Date(workDateRaw);
    workDate.setHours(0, 0, 0, 0);

    await prisma.schedule.upsert({
        where: { technicianId_workDate: { technicianId, workDate } },
        update: { shiftStart, shiftEnd },
        create: { technicianId, workDate, shiftStart, shiftEnd },
    });

    revalidatePath("/settings");
    revalidatePath("/appointments");
}

// 9. Добавление нового ремонтного бокса или поста мойки
export async function createBayAction(formData: FormData) {
    const name = String(formData.get("name") || "").trim();
    const bayType = String(formData.get("bayType")) === "WASH" ? "WASH" : "REPAIR";
    if (!name) return;

    await prisma.bay.create({
        data: { name, bayType, isOccupied: false },
    });

    revalidatePath("/settings");
    revalidatePath("/");
}

// 10. Добавление новой услуги в прайс-лист
export async function createServiceAction(formData: FormData) {
    const name = String(formData.get("name") || "").trim();
    const defaultDurationMin = Number(formData.get("defaultDurationMin") || 60);
    const laborPrice = Number(formData.get("laborPrice") || 0);
    if (!name) return;

    await prisma.service.create({
        data: { name, defaultDurationMin, laborPrice },
    });

    revalidatePath("/settings");
    revalidatePath("/appointments");
}

// 11. Добавление нового автомеханика (и опционально создание учетной записи для входа)
export async function createTechnicianAction(formData: FormData) {
    const fullName = String(formData.get("fullName") || "").trim();
    const specialty = String(formData.get("specialty") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const password = String(formData.get("password") || "").trim();

    if (fullName.length < 2 || specialty.length < 2) return;

    await prisma.$transaction(async (tx) => {
        // 1. Создаем карточку мастера для календаря и заказ-нарядов
        await tx.technician.create({
            data: {
                fullName,
                specialty,
                isActive: true,
            },
        });

        // 2. Если указаны телефон и пароль — создаем учетную запись для входа в систему
        if (phone.length >= 6 && password.length >= 4) {
            await tx.user.upsert({
                where: { phone },
                update: {
                    fullName,
                    passwordHash: hashPassword(password),
                    role: "MECHANIC",
                },
                create: {
                    fullName,
                    phone,
                    passwordHash: hashPassword(password),
                    role: "MECHANIC",
                },
            });
        }
    });

    revalidatePath("/settings");
    revalidatePath("/appointments");
    revalidatePath("/dashboard");
    revalidatePath("/portal");
}

// 12. Переключение статуса мастера (Активен / В отпуске или неактивен)
export async function toggleTechnicianStatusAction(id: string, isActive: boolean) {
    await prisma.technician.update({
        where: { id },
        data: { isActive: !isActive },
    });

    revalidatePath("/settings");
    revalidatePath("/appointments");
    revalidatePath("/dashboard");
}

// 13. Создание новой номенклатуры запчасти на складе
export async function createSparePartAction(formData: FormData) {
    const sku = String(formData.get("sku") || "").trim().toUpperCase();
    const name = String(formData.get("name") || "").trim();
    const stockQuantity = Number(formData.get("stockQuantity") || 0);
    const minStockThreshold = Number(formData.get("minStockThreshold") || 5);
    const costPrice = Number(formData.get("costPrice") || 0);
    const unitPrice = Number(formData.get("unitPrice") || 0);

    if (!sku || !name || unitPrice < 0) return;

    await prisma.sparePart.upsert({
        where: { sku },
        update: {
            name,
            stockQuantity: { increment: stockQuantity },
            minStockThreshold,
            costPrice,
            unitPrice,
        },
        create: {
            sku,
            name,
            stockQuantity,
            minStockThreshold,
            costPrice,
            unitPrice,
        },
    });

    revalidatePath("/inventory");
    revalidatePath("/work-orders");
    revalidatePath("/dashboard");
}
