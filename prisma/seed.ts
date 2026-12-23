import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import crypto from "crypto";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const secret = process.env.AUTH_SECRET || "sto-control-secret-key-2026";
const hash = (pwd: string) => crypto.createHmac("sha256", secret).update(pwd).digest("hex");

async function main() {
    // 1. Ваш основной администратор
    await prisma.user.upsert({
        where: { phone: "+7 (999) 000-00-01" },
        update: {},
        create: {
            fullName: "Администратор СТО",
            phone: "+7 (999) 000-00-01",
            email: "admin@sto-control.ru",
            passwordHash: hash("admin123"),
            role: "ADMIN",
        },
    });

    // 2. Безопасный демо-пользователь для кнопки «Быстрый вход»
    await prisma.user.upsert({
        where: { phone: "+7 (999) 000-00-99" },
        update: {
            passwordHash: hash("demo123"),
        },
        create: {
            fullName: "Демо-менеджер (Просмотр)",
            phone: "+7 (999) 000-00-99",
            email: "demo@sto-control.ru",
            passwordHash: hash("demo123"),
            role: "ADVISOR",
        },
    });

    console.log("✅ Администратор и демо-аккаунт созданы!");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
