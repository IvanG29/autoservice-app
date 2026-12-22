import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Очистка таблиц в правильном порядке
  await prisma.$executeRawUnsafe(
    `TRUNCATE TABLE "automations", "invoices", "work_order_parts", "work_orders", "appointments", "schedules", "services", "bays", "technicians", "vehicles", "customers", "spare_parts" CASCADE;`
  );

  // 1. Боксы (6 занятых из 8 для дашборда)
  const bay1 = await prisma.bay.create({ data: { name: "Бокс 1 (Слесарный)", bayType: "REPAIR", isOccupied: true } });
  const bay2 = await prisma.bay.create({ data: { name: "Бокс 2 (Тормозная система)", bayType: "REPAIR", isOccupied: true } });
  await prisma.bay.create({ data: { name: "Бокс 3 (Свободен)", bayType: "REPAIR", isOccupied: false } });
  await prisma.bay.create({ data: { name: "Пост мойки #1", bayType: "WASH", isOccupied: false } });

  // 2. Мастера (Техники)
  const tech1 = await prisma.technician.create({ data: { fullName: "Михаил Джонсон", specialty: "Ходовая и тормоза" } });
  const tech2 = await prisma.technician.create({ data: { fullName: "Иванов Петр", specialty: "Моторист" } });

  // 3. Смены мастеров на сегодня
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  await prisma.schedule.createMany({
    data: [
      { technicianId: tech1.id, workDate: today, shiftStart: "09:00", shiftEnd: "21:00" },
      { technicianId: tech2.id, workDate: today, shiftStart: "10:00", shiftEnd: "22:00" },
    ],
  });

  // 4. Услуги
  const brakeService = await prisma.service.create({
    data: { name: "Замена тормозных колодок", defaultDurationMin: 90, laborPrice: 1800 },
  });

  // 5. Склад запчастей
  const oilFilter = await prisma.sparePart.create({
    data: { sku: "OF-204", name: "Масляный фильтр OF-204", stockQuantity: 2, minStockThreshold: 10, unitPrice: 850, costPrice: 450 },
  });
  const brakePads = await prisma.sparePart.create({
    data: { sku: "BP-118", name: "Комплект передних тормозных колодок", stockQuantity: 8, minStockThreshold: 5, unitPrice: 1400, costPrice: 900 },
  });

  // 6. Клиент и автомобиль (из карточки на скриншоте)
  const customer = await prisma.customer.create({
    data: { fullName: "Алексей Алленов", phone: "+7 (999) 014-48-21" },
  });

  const vehicle = await prisma.vehicle.create({
    data: {
      customerId: customer.id,
      makeModel: "2020 Toyota Camry",
      year: 2020,
      licensePlate: "КХ482177",
      mileage: 68420,
    },
  });

  // 7. Запись в календаре и заказ-наряд #WO-1042
  const start = new Date();
  const end = new Date(start.getTime() + 90 * 60 * 1000);

  const appointment = await prisma.appointment.create({
    data: {
      customerId: customer.id,
      vehicleId: vehicle.id,
      technicianId: tech1.id,
      bayId: bay2.id,
      serviceId: brakeService.id,
      status: "CONFIRMED",
      startTime: start,
      endTime: end,
      customerNotes: "Скрип со стороны передних тормозов, проверить диски и колодки.",
      estimateApproved: true,
      smsReminderSent: true,
    },
  });

  const workOrder = await prisma.workOrder.create({
    data: {
      orderNumber: "WO-1042",
      appointmentId: appointment.id,
      status: "OPEN",
      laborTotal: 1800,
      partsTotal: 1400,
      grossProfit: 1850,
    },
  });

  await prisma.workOrderPart.create({
    data: {
      workOrderId: workOrder.id,
      partId: brakePads.id,
      quantity: 1,
      priceAtSale: 1400,
    },
  });

  // 8. Правила автоматизации
  await prisma.automation.createMany({
    data: [
      { ruleType: "APPOINTMENT_REMINDER", isActive: true, queuedCount: 14 },
      { ruleType: "INVOICE_REMINDER", isActive: true, queuedCount: 5 },
      { ruleType: "PARTS_REORDER", isActive: true, queuedCount: 3 },
    ],
  });

  console.log("✅ Демонстрационные данные СТО-КОНТРОЛЬ успешно загружены!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
