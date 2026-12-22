import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const partsList = [
    // Моторные масла и технические жидкости
    { sku: "OIL-5W30-4L", name: "Масло моторное синтетическое 5W-30 (4 л)", stockQuantity: 18, minStockThreshold: 6, costPrice: 2400, unitPrice: 3600 },
    { sku: "OIL-5W40-4L", name: "Масло моторное синтетическое 5W-40 (4 л)", stockQuantity: 15, minStockThreshold: 6, costPrice: 2300, unitPrice: 3450 },
    { sku: "OIL-0W20-4L", name: "Масло моторное 0W-20 Hybrid/Eco (4 л)", stockQuantity: 8, minStockThreshold: 4, costPrice: 2900, unitPrice: 4300 },
    { sku: "ATF-WS-4L", name: "Жидкость трансмиссионная ATF WS (4 л)", stockQuantity: 6, minStockThreshold: 3, costPrice: 3200, unitPrice: 4800 },
    { sku: "BRK-DOT4-1L", name: "Тормозная жидкость DOT-4 Bosch (1 л)", stockQuantity: 14, minStockThreshold: 5, costPrice: 450, unitPrice: 750 },
    { sku: "ANT-G12-5L", name: "Антифриз G12++ красный (5 кг)", stockQuantity: 11, minStockThreshold: 4, costPrice: 850, unitPrice: 1350 },
    { sku: "WSH-WIN-5L", name: "Омывающая жидкость зимняя -30°C (5 л)", stockQuantity: 25, minStockThreshold: 10, costPrice: 180, unitPrice: 350 },

    // Фильтры
    { sku: "OF-204", name: "Фильтр масляный Mann W 712/95", stockQuantity: 3, minStockThreshold: 10, costPrice: 480, unitPrice: 890 },
    { sku: "OF-118", name: "Фильтр масляный Toyota/Lexus (картридж)", stockQuantity: 12, minStockThreshold: 6, costPrice: 520, unitPrice: 950 },
    { sku: "OF-309", name: "Фильтр масляный Hyundai/Kia оригинальный", stockQuantity: 16, minStockThreshold: 8, costPrice: 410, unitPrice: 790 },
    { sku: "AF-412", name: "Фильтр воздушный двигателя Filtron", stockQuantity: 9, minStockThreshold: 5, costPrice: 650, unitPrice: 1150 },
    { sku: "AF-519", name: "Фильтр воздушный Toyota Camry V70", stockQuantity: 7, minStockThreshold: 4, costPrice: 780, unitPrice: 1350 },
    { sku: "CF-801", name: "Фильтр салонный угольный антибактериальный", stockQuantity: 14, minStockThreshold: 6, costPrice: 590, unitPrice: 1050 },
    { sku: "FF-602", name: "Фильтр топливный тонкой очистки Bosch", stockQuantity: 4, minStockThreshold: 4, costPrice: 1100, unitPrice: 1850 },

    // Тормозная система
    { sku: "BP-118", name: "Колодки тормозные передние Brembo", stockQuantity: 8, minStockThreshold: 5, costPrice: 2200, unitPrice: 3400 },
    { sku: "BP-119", name: "Колодки тормозные задние TRW", stockQuantity: 6, minStockThreshold: 4, costPrice: 1850, unitPrice: 2900 },
    { sku: "BD-210", name: "Диск тормозной передний вентилируемый ATE (1 шт.)", stockQuantity: 4, minStockThreshold: 4, costPrice: 3600, unitPrice: 5200 },
    { sku: "BD-215", name: "Диск тормозной задний Brembo (1 шт.)", stockQuantity: 4, minStockThreshold: 2, costPrice: 2700, unitPrice: 4100 },
    { sku: "BRK-CLN-500", name: "Очиститель тормозов и деталей аэрозоль (500 мл)", stockQuantity: 22, minStockThreshold: 8, costPrice: 210, unitPrice: 420 },

    // Подвеска и рулевое управление
    { sku: "STB-044", name: "Стойка стабилизатора передняя Lemforder", stockQuantity: 10, minStockThreshold: 4, costPrice: 1150, unitPrice: 1800 },
    { sku: "BLJ-081", name: "Опора шаровая нижняя CTR", stockQuantity: 6, minStockThreshold: 4, costPrice: 1250, unitPrice: 1950 },
    { sku: "TIE-092", name: "Наконечник рулевой тяги TRW", stockQuantity: 6, minStockThreshold: 4, costPrice: 1300, unitPrice: 2050 },
    { sku: "BRG-330", name: "Подшипник ступицы передний SKF в сборе", stockQuantity: 3, minStockThreshold: 3, costPrice: 3900, unitPrice: 5800 },
    { sku: "SHK-710", name: "Амортизатор передний газомасляный KYB Excel-G", stockQuantity: 2, minStockThreshold: 2, costPrice: 4800, unitPrice: 6900 },

    // Система зажигания и электрика
    { sku: "SPK-IR4", name: "Свеча зажигания иридиевая NGK Laser Iridium (1 шт.)", stockQuantity: 24, minStockThreshold: 12, costPrice: 890, unitPrice: 1450 },
    { sku: "IGN-901", name: "Катушка зажигания индивидуальная Denso", stockQuantity: 5, minStockThreshold: 3, costPrice: 2800, unitPrice: 4200 },
    { sku: "BAT-60AH", name: "Аккумулятор автомобильный 60 А·ч 600А (обратная полярность)", stockQuantity: 3, minStockThreshold: 2, costPrice: 5400, unitPrice: 7800 },
    { sku: "LMP-H7-12V", name: "Лампа галогенная H7 12V 55W Osram Night Breaker", stockQuantity: 18, minStockThreshold: 8, costPrice: 420, unitPrice: 750 },
    { sku: "WPR-600", name: "Щетка стеклоочистителя бескаркасная Bosch Aerotwin 600 мм", stockQuantity: 10, minStockThreshold: 4, costPrice: 790, unitPrice: 1290 },

    // Приводные ремни и расходники
    { sku: "BLT-6PK", name: "Ремень поликлиновой генератора Contitech 6PK1880", stockQuantity: 7, minStockThreshold: 3, costPrice: 950, unitPrice: 1550 },
    { sku: "TMG-KIT", name: "Комплект ГРМ (ремень + ролики) INA", stockQuantity: 2, minStockThreshold: 2, costPrice: 6800, unitPrice: 9500 },
    { sku: "WSH-RING", name: "Кольцо уплотнительное сливной пробки поддона (алюминий)", stockQuantity: 50, minStockThreshold: 20, costPrice: 15, unitPrice: 80 },

    // Автохимия для поста мойки и детейлинга
    { sku: "CHM-SHM-5L", name: "Автошампунь для бесконтактной мойки Grass Active Foam (5 л)", stockQuantity: 6, minStockThreshold: 3, costPrice: 1100, unitPrice: 1800 },
    { sku: "CHM-WAX-5L", name: "Воск осушитель с гидрофобным эффектом (5 л)", stockQuantity: 4, minStockThreshold: 2, costPrice: 1350, unitPrice: 2100 },
    { sku: "CHM-INT-1L", name: "Очиститель салона и пластика матовый полироль (1 л)", stockQuantity: 9, minStockThreshold: 4, costPrice: 420, unitPrice: 790 },
];

async function main() {
    for (const part of partsList) {
        await prisma.sparePart.upsert({
            where: { sku: part.sku },
            update: part,
            create: part,
        });
    }
    console.log(`✅ Успешно загружено на склад: ${partsList.length} позиций запчастей!`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
