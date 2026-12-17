import { MealType, PrismaClient, Role } from '@prisma/client';
import { hashSync } from 'bcryptjs';

const db = new PrismaClient();
const today = new Date();
today.setHours(0, 0, 0, 0);

async function main() {
  await db.foodRescue.deleteMany();
  await db.foodWasteReport.deleteMany();
  await db.foodPreparation.deleteMany();
  await db.mealAttendance.deleteMany();
  await db.setting.deleteMany();
  await db.menu.deleteMany();
  await db.notification.deleteMany();
  await db.reward.deleteMany();
  await db.foodFeedback.deleteMany();
  await db.student.deleteMany();
  await db.messStaff.deleteMany();
  await db.user.deleteMany();
  await db.block.deleteMany();
  await db.hostel.deleteMany();

  const hostel = await db.hostel.create({
    data: { name: 'Green Valley Hostel' },
  });
  const blocks = [];
  for (const name of ['Block A', 'Block B', 'Block C', 'Block D']) {
    blocks.push(await db.block.create({ data: { name, hostelId: hostel.id } }));
  }

  await db.user.create({
    data: { name: 'Hostel Admin', email: 'admin@foodsave.local', role: Role.ADMIN, passwordHash: hashSync('Admin@123', 12) },
  });
  const staff = await db.user.create({
    data: { name: 'Mess Staff', email: 'staff@foodsave.local', role: Role.MESS_STAFF, passwordHash: hashSync('Staff@123', 12) },
  });
  await db.messStaff.create({ data: { userId: staff.id } });

  for (let i = 1; i <= 20; i += 1) {
    const user = await db.user.create({
      data: {
        name: `Student ${i}`,
        email: `student${i}@foodsave.local`,
        role: Role.STUDENT,
        passwordHash: hashSync(`Student@${i}`, 12),
      },
    });
    await db.student.create({
      data: {
        userId: user.id,
        studentId: `FS${String(i).padStart(3, '0')}`,
        blockId: blocks[i % 4].id,
        points: 120 + i * 10,
      },
    });
  }

  const menus: Array<[MealType, string, string, string]> = [
    [MealType.BREAKFAST, 'Idli + Sambar + Chutney', '07:30', '09:00'],
    [MealType.LUNCH, 'Rice + Dal + Vegetable Curry + Curd', '12:30', '14:30'],
    [MealType.SNACKS, 'Fruit + Tea', '16:30', '17:30'],
    [MealType.DINNER, 'Rice + Dal + Paneer Curry + Curd', '19:30', '21:30'],
  ];
  for (const [mealType, items, servingStart, servingEnd] of menus) {
    await db.menu.create({
      data: { date: today, mealType, items, servingStart, servingEnd },
    });
  }

  const mealStats: Array<[MealType, number, number, number, number, number]> = [
    [MealType.BREAKFAST, 330, 350, 290, 45, 15],
    [MealType.LUNCH, 382, 395, 365, 20, 10],
    [MealType.SNACKS, 240, 250, 225, 18, 7],
    [MealType.DINNER, 356, 370, 342, 21, 7],
  ];
  for (const [mealType, expected, prepared, served, leftover, wasted] of mealStats) {
    await db.foodPreparation.create({
      data: {
        date: today,
        mealType,
        expectedStudents: expected,
        preparedKg: prepared,
        servedKg: served,
        leftoverKg: leftover,
        wastedKg: wasted,
      },
    });
  }

  for (let d = 1; d <= 30; d += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    await db.foodPreparation.create({
      data: {
        date,
        mealType: MealType.LUNCH,
        expectedStudents: 380 + (d % 7) * 4,
        preparedKg: 390 + (d % 5) * 3,
        servedKg: 350 + (d % 9) * 3,
        leftoverKg: 20 + (d % 6),
        wastedKg: 5 + (d % 5),
      },
    });
  }

  const first = await db.user.findFirst({ where: { role: Role.STUDENT } });
  if (first) {
    await db.notification.create({
      data: {
        userId: first.id,
        title: 'Lunch reminder',
        message: 'Lunch attendance is currently 382/500. Update your preference before 10:30 AM.',
        category: 'MEALS',
        priority: 'HIGH',
      },
    });
  }

  await db.setting.createMany({
    data: [
      { key: 'cancellationDeadlineLunch', value: '10:30' },
      { key: 'safetyMarginPercent', value: '5' },
      { key: 'leaderboardEnabled', value: 'true' },
      { key: 'foodCostPerKg', value: '65' },
    ],
  });
  console.log('Seeded FoodSave Hostel demo data.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
