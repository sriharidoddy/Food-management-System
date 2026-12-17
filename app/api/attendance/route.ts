import { NextRequest, NextResponse } from 'next/server';
import { MealType } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../../lib/prisma';
import { getSession } from '../../../lib/auth';

const schema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mealType: z.nativeEnum(MealType),
  willAttend: z.boolean(),
});

function parseDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  date.setHours(0, 0, 0, 0);
  return date;
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  if (session.user.role !== 'STUDENT') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const dateValue = request.nextUrl.searchParams.get('date');
  if (!dateValue) {
    return NextResponse.json({ error: 'Date is required' }, { status: 400 });
  }
  const date = parseDate(dateValue);
  if (!date) return NextResponse.json({ error: 'Invalid date' }, { status: 400 });

  const tomorrow = new Date(date);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (!session.user.student) {
    return NextResponse.json({ error: 'Student profile is not available' }, { status: 404 });
  }

  const attendance = await prisma.mealAttendance.findMany({
    where: {
      studentId: session.user.student.id,
      date: { gte: date, lt: tomorrow },
    },
  });
  return NextResponse.json({
    attendance: Object.fromEntries(
      attendance.map((item) => [item.mealType, item.willAttend]),
    ),
  });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  if (session.user.role !== 'STUDENT') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid meal preference', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const date = parseDate(parsed.data.date);
  if (!date) return NextResponse.json({ error: 'Invalid date' }, { status: 400 });

  if (!session.user.student) {
    return NextResponse.json({ error: 'Student profile is not available' }, { status: 404 });
  }

  const existing = await prisma.mealAttendance.findUnique({
    where: {
      studentId_mealType_date: {
        studentId: session.user.student.id,
        mealType: parsed.data.mealType,
        date,
      },
    },
  });

  await (existing
    ? prisma.mealAttendance.update({
        where: { id: existing.id },
        data: { willAttend: parsed.data.willAttend },
      })
    : prisma.mealAttendance.create({
        data: {
          studentId: session.user.student.id,
          mealType: parsed.data.mealType,
          date,
          willAttend: parsed.data.willAttend,
        },
      }));

  return NextResponse.json({
    success: true,
    message: 'Meal preference saved.',
  });
}
