"use client";

import Image from 'next/image';
import { useState } from 'react';

type Role = 'STUDENT' | 'MESS_STAFF' | 'ADMIN';
type MealType = 'BREAKFAST' | 'LUNCH' | 'SNACKS' | 'DINNER';

export type DashboardData = {
  date: string;
  studentName: string;
  blockName: string | null;
  studentId: string | null;
  menus: Array<{
    mealType: MealType;
    items: string;
    servingStart: string;
    servingEnd: string;
  }>;
  attendance: Record<string, boolean>;
  totals: {
    students: number;
    staff: number;
    blocks: number;
    reservations: number;
    preparedKg: number;
    servedKg: number;
    wasteKg: number;
  };
};

const mealImages: Record<MealType, string> = {
  BREAKFAST:
    'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=85',
  LUNCH:
    'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85',
  SNACKS:
    'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=900&q=85',
  DINNER:
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85',
};

export default function FoodSaveApp({
  initialData,
  authenticatedRole,
  authenticatedName,
}: {
  initialData: DashboardData;
  authenticatedRole: Role;
  authenticatedName: string;
}) {
  const [attendance, setAttendance] = useState(initialData.attendance);
  const [notice, setNotice] = useState('');
  const roleLabel = authenticatedRole === 'MESS_STAFF'
    ? 'Mess Staff'
    : authenticatedRole === 'ADMIN'
      ? 'Admin'
      : 'Student';

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.assign('/login');
  }

  async function saveAttendance(mealType: MealType, willAttend: boolean) {
    setNotice('');
    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: initialData.date,
          mealType,
          willAttend,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Unable to save preference');
      setAttendance((current) => ({ ...current, [mealType]: willAttend }));
      setNotice(result.message);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to save preference');
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span>FS</span> FoodSave</div>
        <nav aria-label="Authenticated role">
          <button className="nav-active">{roleLabel}</button>
        </nav>
        <button className="logout-button" onClick={logout}>Sign out</button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">FoodSave Hostel</p>
            <h1>{roleLabel} dashboard</h1>
          </div>
          <div className="profile" title={authenticatedName}>{authenticatedName.charAt(0).toUpperCase()}</div>
        </header>

        {notice && (
          <div className="notice" role="status">
            {notice}
            <button aria-label="Dismiss notification" onClick={() => setNotice('')}>×</button>
          </div>
        )}

        {authenticatedRole === 'STUDENT' && (
          <StudentView
            data={initialData}
            attendance={attendance}
            onSave={saveAttendance}
          />
        )}
        {authenticatedRole === 'MESS_STAFF' && <MessView data={initialData} />}
        {authenticatedRole === 'ADMIN' && <AdminView data={initialData} />}
      </main>
    </div>
  );
}

function StudentView({
  data,
  attendance,
  onSave,
}: {
  data: DashboardData;
  attendance: Record<string, boolean>;
  onSave: (mealType: MealType, willAttend: boolean) => void;
}) {
  return (
    <>
      <section className="welcome">
        <div>
          <p className="eyebrow">Good day</p>
          <h2>Welcome, {data.studentName}</h2>
          <p>{data.blockName ? `${data.blockName} · ` : ''}{data.studentId ?? 'Student profile'}</p>
        </div>
        <div className="date-chip">{new Date(`${data.date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
      </section>

      <section className="metric-grid">
        <Metric title="Today’s reservations" value={String(data.totals.reservations)} detail="database records" />
        <Metric title="Prepared today" value={`${data.totals.preparedKg || 0} kg`} detail="logged operations" />
        <Metric title="Waste logged" value={`${data.totals.wasteKg || 0} kg`} detail="today" />
      </section>

      <section>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Today</p>
            <h2>Today’s meals</h2>
          </div>
        </div>
        {data.menus.length ? (
          <div className="meal-grid">
            {data.menus.map((menu) => (
              <article className="meal-card" key={menu.mealType}>
                <div className="meal-image">
                  <Image
                    src={mealImages[menu.mealType]}
                    alt={`${menu.mealType.toLowerCase()} meal`}
                    fill
                    sizes="(max-width: 700px) 100vw, 33vw"
                  />
                </div>
                <div className="meal-content">
                  <div className="meal-title">
                    <h3>{titleCase(menu.mealType)}</h3>
                    <span>{menu.servingStart}–{menu.servingEnd}</span>
                  </div>
                  <p>{menu.items}</p>
                  {attendance[menu.mealType] !== undefined ? (
                    <div className={`saved-choice ${attendance[menu.mealType] ? 'yes' : 'no'}`}>
                      Saved: {attendance[menu.mealType] ? 'I will eat' : 'I will not eat'}
                    </div>
                  ) : (
                    <div className="choice-actions">
                      <button className="primary" onClick={() => onSave(menu.mealType, true)}>I will eat</button>
                      <button className="secondary" onClick={() => onSave(menu.mealType, false)}>I won’t eat</button>
                    </div>
                  )}
                  {attendance[menu.mealType] !== undefined && (
                    <button className="text-button" onClick={() => onSave(menu.mealType, !attendance[menu.mealType])}>
                      Change preference
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState text="No menu items have been published for today." />
        )}
      </section>
    </>
  );
}

function MessView({ data }: { data: DashboardData }) {
  return (
    <>
      <section className="metric-grid">
        <Metric title="Meal records today" value={String(data.totals.reservations)} detail="all meal types" />
        <Metric title="Prepared" value={`${data.totals.preparedKg} kg`} detail="logged today" />
        <Metric title="Served" value={`${data.totals.servedKg} kg`} detail="logged today" />
        <Metric title="Waste" value={`${data.totals.wasteKg} kg`} detail="logged today" />
      </section>
      <section className="panel">
        <h2>Today’s menu</h2>
        {data.menus.length ? (
          <div className="table-wrap">
            <table><thead><tr><th>Meal</th><th>Menu</th><th>Serving time</th></tr></thead>
              <tbody>{data.menus.map((menu) => <tr key={menu.mealType}><td>{titleCase(menu.mealType)}</td><td>{menu.items}</td><td>{menu.servingStart}–{menu.servingEnd}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <EmptyState text="No menu has been published for today." />}
      </section>
    </>
  );
}

function AdminView({ data }: { data: DashboardData }) {
  return (
    <section className="metric-grid">
      <Metric title="Students" value={String(data.totals.students)} detail="active database users" />
      <Metric title="Mess staff" value={String(data.totals.staff)} detail="active database users" />
      <Metric title="Hostel blocks" value={String(data.totals.blocks)} detail="database records" />
      <Metric title="Meal reservations" value={String(data.totals.reservations)} detail="today" />
      <Metric title="Prepared" value={`${data.totals.preparedKg} kg`} detail="today" />
      <Metric title="Consumed" value={`${data.totals.servedKg} kg`} detail="today" />
      <Metric title="Waste" value={`${data.totals.wasteKg} kg`} detail="today" />
    </section>
  );
}

function Metric({ title, value, detail }: { title: string; value: string; detail: string }) {
  return <article className="metric-card"><p>{title}</p><strong>{value}</strong><span>{detail}</span></article>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="empty-state">{text}</div>;
}

function titleCase(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}
