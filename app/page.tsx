import { prisma } from '../lib/prisma';
import FoodSaveApp, { DashboardData } from '../components/FoodSaveApp';
import { getSession } from '../lib/auth';
import { redirect } from 'next/navigation';

function startOfDay(date = new Date()) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

export default async function Home() {
  const session = await getSession();
  if (!session) redirect('/login');
  const today = startOfDay();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [student, menus, preparations, students, staff, blocks, reservations] =
    await Promise.all([
      prisma.user.findUnique({
      where: { id: session.userId },
      include: { student: { include: { block: true } } },
      }),
      prisma.menu.findMany({
        where: { date: { gte: today, lt: tomorrow } },
        orderBy: { mealType: 'asc' },
      }),
      prisma.foodPreparation.findMany({
        where: { date: { gte: today, lt: tomorrow } },
      }),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'MESS_STAFF' } }),
      prisma.block.count(),
      prisma.mealAttendance.count({
        where: { date: { gte: today, lt: tomorrow } },
      }),
    ]);

  const studentAttendance =
    student?.student
      ? await prisma.mealAttendance.findMany({
          where: {
            studentId: student.student.id,
            date: { gte: today, lt: tomorrow },
          },
        })
      : [];

  const menuData = menus.map((menu) => ({
    mealType: menu.mealType,
    items: menu.items,
    servingStart: menu.servingStart,
    servingEnd: menu.servingEnd,
  }));

  const attendanceData = Object.fromEntries(
    studentAttendance.map((item) => [item.mealType, item.willAttend]),
  );

  const preparedKg = preparations.reduce(
    (total, item) => total + item.preparedKg,
    0,
  );
  const servedKg = preparations.reduce((total, item) => total + item.servedKg, 0);
  const wasteKg = preparations.reduce((total, item) => total + item.wastedKg, 0);

  const data: DashboardData = {
    date: today.toISOString().slice(0, 10),
    studentName: student?.name ?? 'Demo Student',
    blockName: student?.student?.block.name ?? null,
    studentId: student?.student?.studentId ?? null,
    menus: menuData,
    attendance: attendanceData,
    totals: {
      students,
      staff,
      blocks,
      reservations,
      preparedKg,
      servedKg,
      wasteKg,
    },
  };

  return (
    <FoodSaveApp
      initialData={data}
      authenticatedRole={session.user.role}
      authenticatedName={session.user.name}
    />
  );
}
