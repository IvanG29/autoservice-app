import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import crypto from "crypto";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const secret = process.env.AUTH_SECRET || "sto-control-secret-key-2026";
const passwordHash = crypto.createHmac("sha256", secret).update("admin123").digest("hex");

async function main() {
    await prisma.user.upsert({
        where: { phone: "+7 (999) 000-00-01" },
        update: {},
        create: {
            fullName: "admin",
            phone: "+7 (999) 000-00-01",
            email: "admin@sto-control.ru",
            passwordHash,
            role: "ADMIN",
        },
    });
    console.log("✅ Создан администратор: +7 (999) 000-00-01 / пароль: admin123");
}

main().finally(() => prisma.$disconnect());
