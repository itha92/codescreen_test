import { PrismaClient } from "@prisma/client";
import { Worker } from "@prisma/client";
import { Shift } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const workers = await prisma.worker.findMany({
        where: {
            status: 0
        }
    });

    const shifts = await prisma.shift.findMany({
        where: {
            workerId: {
                in: workers.map((worker: Worker) => worker.id)
            },
            cancelledAt: null
        }
    });

    const workerWithShifts = workers.map((worker: Worker) => {
        const completedShifts = shifts.filter((shift: Shift) => shift.workerId === worker.id);
        return {
            ...worker,
            shiftsCount: completedShifts.length
        };
    });

    const topWorkers = workerWithShifts.sort((a: any, b: any) => b.shiftsCount - a.shiftsCount);

    const top3Workers = topWorkers.slice(0, 3);

    const top3WorkersFiltered = top3Workers.map((worker: any) => {
        return {
            name: worker.name,
            shifts: worker.shiftsCount
        };
    });

    console.log(JSON.stringify(top3WorkersFiltered));
}

main();

