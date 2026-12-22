import { prisma } from "@/lib/prisma";
import { AppointmentsCalendar } from "@/components/modules/appointments-calendar";

export default async function AppointmentsPage() {
    const [appointments, bays, technicians, services] = await Promise.all([
        prisma.appointment.findMany({
            orderBy: { startTime: "asc" },
            include: {
                customer: true,
                vehicle: true,
                technician: { include: { schedules: true } },
                bay: true,
                service: true,
                workOrder: true,
            },
        }),
        prisma.bay.findMany({ orderBy: { name: "asc" } }),
        prisma.technician.findMany({ where: { isActive: true }, include: { schedules: true } }),
        prisma.service.findMany({ orderBy: { name: "asc" } }),
    ]);

    const serializedAppointments = appointments.map((a) => ({
        id: a.id,
        status: a.status,
        startTime: a.startTime.toISOString(),
        endTime: a.endTime.toISOString(),
        customerNotes: a.customerNotes,
        estimateApproved: a.estimateApproved,
        smsReminderSent: a.smsReminderSent,
        customer: {
            fullName: a.customer.fullName,
            phone: a.customer.phone,
        },
        vehicle: {
            makeModel: a.vehicle.makeModel,
            licensePlate: a.vehicle.licensePlate,
            mileage: a.vehicle.mileage,
        },
        technician: {
            id: a.technician.id,
            fullName: a.technician.fullName,
            specialty: a.technician.specialty,
            schedules: a.technician.schedules.map((s) => ({
                shiftStart: s.shiftStart,
                shiftEnd: s.shiftEnd,
            })),
        },
        bay: {
            id: a.bay.id,
            name: a.bay.name,
        },
        service: {
            id: a.service.id,
            name: a.service.name,
            laborPrice: Number(a.service.laborPrice),
        },
        workOrder: a.workOrder
            ? {
                orderNumber: a.workOrder.orderNumber,
                laborTotal: Number(a.workOrder.laborTotal),
                partsTotal: Number(a.workOrder.partsTotal),
            }
            : null,
    }));

    const serializedTechnicians = technicians.map((t) => ({
        id: t.id,
        fullName: t.fullName,
        specialty: t.specialty,
        schedules: t.schedules.map((s) => ({
            shiftStart: s.shiftStart,
            shiftEnd: s.shiftEnd,
        })),
    }));

    const serializedServices = services.map((s) => ({
        id: s.id,
        name: s.name,
        laborPrice: Number(s.laborPrice),
    }));

    return (
        <AppointmentsCalendar
            appointments={serializedAppointments}
            bays={bays.map((b) => ({ id: b.id, name: b.name }))}
            technicians={serializedTechnicians}
            services={serializedServices}
        />
    );
}
