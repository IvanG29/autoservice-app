"use client";

import { useActionState } from "react";
import { createOrderAction } from "@/app/orders/actions";

interface OrderFormProps {
    bays: { id: string, name: string }[];
    mechanics: { id: string, name: string, specialty: string }[];
}

const initialState = { success: false, errors: {}, globalError: "" };

export function OrderForm({ bays, mechanics }: OrderFormProps) {
    const [state, formAction, isPending] = useActionState(createOrderAction, initialState as any);

    return (
        <form action={formAction} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-slate-800">Быстрая приемка на пост</h2>

            {state?.globalError && (
                <div className="p-3 bg-red-100 border border-red-200 text-red-700 text-xs font-semibold rounded-lg">
                    ⚠️ {state.globalError}
                </div>
            )}

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Марка и модель авто</label>
                <input name="carModel" type="text" placeholder="Audi A6" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                {state?.errors?.carModel && <p className="text-red-500 text-xs mt-1">{state.errors.carModel[0]}</p>}
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Госномер</label>
                <input name="licensePlate" type="text" placeholder="Х777ХХ77" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono uppercase focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                {state?.errors?.licensePlate && <p className="text-red-500 text-xs mt-1">{state.errors.licensePlate[0]}</p>}
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Назначить рабочий бокс</label>
                <select name="bayId" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none">
                    <option value="">Выберите зону...</option>
                    {bays.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                {state?.errors?.bayId && <p className="text-red-500 text-xs mt-1">{state.errors.bayId[0]}</p>}
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Ответственный мастер</label>
                <select name="mechanicId" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none">
                    <option value="">Не назначен</option>
                    {mechanics.map(m => <option key={m.id} value={m.id}>{m.name} ({m.specialty})</option>)}
                </select>
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Нормо-часы (длительность)</label>
                <input name="durationHours" type="number" defaultValue="1" min="1" className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                {state?.errors?.durationHours && <p className="text-red-500 text-xs mt-1">{state.errors.durationHours[0]}</p>}
            </div>

            <button type="submit" disabled={isPending} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg text-sm transition disabled:opacity-50">
                {isPending ? "Сохранение..." : "Открыть заказ-наряд"}
            </button>
        </form>
    );
}
