import { z } from "zod";

export const createOrderSchema = z.object({
    carModel: z.string().min(2, "Укажите модель автомобиля"),
    licensePlate: z.string().min(4, "Некорректный госномер"),
    bayId: z.string().uuid("Выберите бокс из списка"),
    mechanicId: z.string().uuid("Выберите мастера из списка").optional().nullable(),
    durationHours: z.number().min(1, "Минимальное время — 1 час"),
});
