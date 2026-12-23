import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
    // 1. Проверяем или создаем базовые посты (боксы)
    let bays = await prisma.bay.findMany();
    if (bays.length === 0) {
        await prisma.bay.createMany({
            data: [
                { name: "Бокс 1 (Слесарный)", bayType: "REPAIR", isOccupied: true },
                { name: "Бокс 2 (Диагностика)", bayType: "REPAIR", isOccupied: true },
                { name: "Бокс 3 (Развал-схождение)", bayType: "REPAIR", isOccupied: false },
                { name: "Пост мойки №1", bayType: "WASH", isOccupied: false },
            ],
        });
        bays = await prisma.bay.findMany();
    }

    // 2. Проверяем или создаем мастеров
    let technicians = await prisma.technician.findMany();
    if (technicians.length === 0) {
        await prisma.technician.createMany({
            data: [
                { fullName: "Смирнов Алексей", specialty: "Моторист / Диагност", isActive: true },
                { fullName: "Ковалев Дмитрий", specialty: "Ходовая и тормоза", isActive: true },
                { fullName: "Новиков Артем", specialty: "Автоэлектрик", isActive: true },
            ],
        });
        technicians = await prisma.technician.findMany();
    }

    // 3. Проверяем или создаем базовые услуги
    let services = await prisma.service.findMany();
    if (services.length === 0) {
        await prisma.service.createMany({
            data: [
                { name: "Плановое ТО (замена масла и фильтров)", defaultDurationMin: 90, laborPrice: 2500 },
                { name: "Замена передних тормозных колодок", defaultDurationMin: 60, laborPrice: 1800 },
                { name: "Компьютерная диагностика двигателя", defaultDurationMin: 60, laborPrice: 1500 },
                { name: "Ремонт ходовой части (стойки и шаровые)", defaultDurationMin: 120, laborPrice: 3800 },
                { name: "Регулировка развал-схождения 3D", defaultDurationMin: 60, laborPrice: 2200 },
                { name: "Комплексная мойка и химчистка салона", defaultDurationMin: 120, laborPrice: 3500 },
            ],
        });
        services = await prisma.service.findMany();
    }

    // 4. Назначаем смены мастерам на текущую неделю
    const now = new Date();
    for (let offset = -2; offset <= 5; offset++) {
        const workDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
        for (const tech of technicians) {
            await prisma.schedule.upsert({
                where: { technicianId_workDate: { technicianId: tech.id, workDate } },
                update: {},
                create: {
                    technicianId: tech.id,
                    workDate,
                    shiftStart: "09:00",
                    shiftEnd: "21:00",
                },
            });
        }
    }

    // 5. Массив из 10 демонстрационных записей вокруг текущей даты (23 декабря 2026)
    const demoAppointments = [
        {
            dayOffset: 0,
            hour: 9,
            status: "IN_PROGRESS" as const,
            fullName: "Алексей Алленов",
            phone: "+7 (999) 014-48-21",
            makeModel: "2020 Toyota Camry",
            year: 2020,
            licensePlate: "КХ482123",
            mileage: 68420,
            notes: "Скрип со стороны передних тормозов, проверить остаток дисков.",
            createWO: true,
            woStatus: "OPEN" as const,
        },
        {
            dayOffset: 0,
            hour: 11,
            status: "CONFIRMED" as const,
            fullName: "Елена Соколова",
            phone: "+7 (918) 442-19-05",
            makeModel: "2022 Kia Sportage",
            year: 2022,
            licensePlate: "М712АВ123",
            mileage: 42100,
            notes: "Плановое ТО-3, масло и фильтры свои/со склада.",
            createWO: false,
            woStatus: "OPEN" as const,
        },
        {
            dayOffset: 0,
            hour: 14,
            status: "PARTS_HOLD" as const,
            fullName: "Дмитрий Волков",
            phone: "+7 (928) 771-33-90",
            makeModel: "2019 Volkswagen Tiguan",
            year: 2019,
            licensePlate: "О905ЕР93",
            mileage: 94500,
            notes: "Ожидаем доставку ступичного подшипника SKF со склада.",
            createWO: true,
            woStatus: "AWAITING_APPROVAL" as const,
        },
        {
            dayOffset: 0,
            hour: 16,
            status: "CONFIRMED" as const,
            fullName: "Сергей Морозов",
            phone: "+7 (961) 510-88-14",
            makeModel: "2021 Hyundai Sonata",
            year: 2021,
            licensePlate: "Р334ТН123",
            mileage: 55300,
            notes: "Горит Check Engine, провести компьютерную диагностику.",
            createWO: false,
            woStatus: "OPEN" as const,
        },
        {
            dayOffset: -1,
            hour: 10,
            status: "CONFIRMED" as const,
            fullName: "Андрей Лебедев",
            phone: "+7 (918) 209-64-72",
            makeModel: "2018 BMW 320i",
            year: 2018,
            licensePlate: "В888ВВ123",
            mileage: 112000,
            notes: "Замена тормозных колодок в круг и прокачка тормозной системы.",
            createWO: true,
            woStatus: "CLOSED" as const,
        },
        {
            dayOffset: -2,
            hour: 13,
            status: "CONFIRMED" as const,
            fullName: "Ольга Кузнецова",
            phone: "+7 (988) 315-40-11",
            makeModel: "2023 Geely Monjaro",
            year: 2023,
            licensePlate: "Е501КХ123",
            mileage: 19800,
            notes: "Комплексная мойка кузова и защитное покрытие воском.",
            createWO: true,
            woStatus: "CLOSED" as const,
        },
        {
            dayOffset: 1,
            hour: 10,
            status: "CONFIRMED" as const,
            fullName: "Максим Зайцев",
            phone: "+7 (903) 455-12-89",
            makeModel: "2020 Skoda Octavia",
            year: 2020,
            licensePlate: "Т219УМ93",
            mileage: 76400,
            notes: "Стук в передней подвеске на кочках, проверить стойки стабилизатора.",
            createWO: false,
            woStatus: "OPEN" as const,
        },
        {
            dayOffset: 1,
            hour: 15,
            status: "CONFIRMED" as const,
            fullName: "Наталья Белова",
            phone: "+7 (918) 604-91-30",
            makeModel: "2021 Mazda CX-5",
            year: 2021,
            licensePlate: "Н640ОР123",
            mileage: 48900,
            notes: "Регулировка развал-схождения после переобувки.",
            createWO: false,
            woStatus: "OPEN" as const,
        },
        {
            dayOffset: 2,
            hour: 11,
            status: "CONFIRMED" as const,
            fullName: "Игорь Павлов",
            phone: "+7 (928) 812-07-65",
            makeModel: "2017 Mercedes-Benz C180",
            year: 2017,
            licensePlate: "А770МР123",
            mileage: 128500,
            notes: "Замена приводного ремня и диагностика генератора.",
            createWO: false,
            woStatus: "OPEN" as const,
        },
        {
            dayOffset: 4,
            hour: 12,
            status: "CONFIRMED" as const,
            fullName: "Виктор Громов",
            phone: "+7 (952) 990-41-18",
            makeModel: "2022 Chery Tiggo 7 Pro",
            year: 2022,
            licensePlate: "С115КА123",
            mileage: 34200,
            notes: "Замена масла в двигателе и салонного фильтра.",
            createWO: false,
            woStatus: "OPEN" as const,
        },
    ];

    let existingWoCount = await prisma.workOrder.count();

    for (let i = 0; i < demoAppointments.length; i++) {
        const item = demoAppointments[i];
        const service = services[i % services.length];
        const bay = bays[i % bays.length];
        const tech = technicians[i % technicians.length];

        const startTime = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() + item.dayOffset,
            item.hour,
            0,
            0
        );
        const endTime = new Date(startTime.getTime() + service.defaultDurationMin * 60 * 1000);

        const customer = await prisma.customer.upsert({
            where: { phone: item.phone },
            update: { fullName: item.fullName },
            create: { fullName: item.fullName, phone: item.phone },
        });

        const vehicle = await prisma.vehicle.upsert({
            where: { licensePlate: item.licensePlate },
            update: { mileage: item.mileage },
            create: {
                customerId: customer.id,
                makeModel: item.makeModel,
                year: item.year,
                licensePlate: item.licensePlate,
                mileage: item.mileage,
            },
        });

        const appointment = await prisma.appointment.create({
            data: {
                customerId: customer.id,
                vehicleId: vehicle.id,
                technicianId: tech.id,
                bayId: bay.id,
                serviceId: service.id,
                status: item.status,
                startTime,
                endTime,
                customerNotes: item.notes,
                estimateApproved: true,
                smsReminderSent: true,
            },
        });

        if (item.createWO) {
            existingWoCount++;
            const orderNumber = `WO-${2000 + existingWoCount + Math.floor(Math.random() * 100)}`;
            const labor = Number(service.laborPrice);

            const wo = await prisma.workOrder.create({
                data: {
                    orderNumber,
                    appointmentId: appointment.id,
                    status: item.woStatus,
                    laborTotal: labor,
                    partsTotal: 0,
                    grossProfit: labor,
                    closedAt: item.woStatus === "CLOSED" ? endTime : null,
                },
            });

            if (item.woStatus === "CLOSED") {
                await prisma.invoice.create({
                    data: {
                        workOrderId: wo.id,
                        amount: labor,
                        isPaid: true,
                        issuedAt: endTime,
                    },
                });
            }
        }
    }

    console.log("✅ В календарь успешно добавлено 10 записей (с клиентами, авто и заказ-нарядами)!");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
