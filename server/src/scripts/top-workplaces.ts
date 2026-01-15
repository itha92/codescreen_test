import { PrismaClient } from "@prisma/client";
import { Workplace } from "@prisma/client";
import { Shift } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const workplaces = await prisma.workplace.findMany({
        where: {
            status: 0
        }
    });

    const shifts = await prisma.shift.findMany({
        where: {
            workplaceId: {
                in: workplaces.map((workplace: Workplace) => workplace.id)
            }
        }
    });

    const workplaceWithShifts = workplaces.map((workplace: Workplace) => {
        const completedShifts = shifts.filter((shift: Shift) => shift.workplaceId === workplace.id);
        return {
            ...workplace,
            shiftsCount: completedShifts.length
        };
    });

    const topWorkplaces = workplaceWithShifts.sort((a: any, b: any) => b.shiftsCount - a.shiftsCount);

    const top3Workplaces = topWorkplaces.slice(0, 3);

    const top3WorkplacesFiltered = top3Workplaces.map((workplace: any) => {
        return {
            name: workplace.name,
            shifts: workplace.shiftsCount
        };
    });

    return console.log(JSON.stringify(top3WorkplacesFiltered));
}

main();

