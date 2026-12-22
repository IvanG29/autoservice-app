"use server";

import { prisma } from "@/lib/prisma";
import { createSession, destroySession, hashPassword } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function loginAction(prevState: any, formData: FormData) {
    const login = String(formData.get("login") || "").trim();
    const password = String(formData.get("password") || "");

    const user = await prisma.user.findFirst({
        where: { OR: [{ phone: login }, { email: login }] },
    });

    if (!user || user.passwordHash !== hashPassword(password)) {
        return { error: "Неверный телефон/email или пароль" };
    }

    await createSession({
        id: user.id,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        customerId: user.customerId,
    });

    if (user.role === "CLIENT") {
        redirect("/portal");
    } else {
        redirect("/dashboard");
    }
}

export async function registerClientAction(prevState: any, formData: FormData) {
    const fullName = String(formData.get("fullName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const password = String(formData.get("password") || "");

    if (fullName.length < 2 || phone.length < 6 || password.length < 4) {
        return { error: "Заполните все поля (пароль от 4 символов)" };
    }

    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
        return { error: "Пользователь с таким номером телефона уже зарегистрирован" };
    }

    const user = await prisma.$transaction(async (tx) => {
        const customer = await tx.customer.upsert({
            where: { phone },
            update: { fullName },
            create: { fullName, phone },
        });

        return tx.user.create({
            data: {
                fullName,
                phone,
                passwordHash: hashPassword(password),
                role: "CLIENT",
                customerId: customer.id,
            },
        });
    });

    await createSession({
        id: user.id,
        fullName: user.fullName,
        phone: user.phone,
        role: "CLIENT",
        customerId: user.customerId,
    });

    redirect("/portal");
}

export async function logoutAction() {
    await destroySession();
    redirect("/");
}
