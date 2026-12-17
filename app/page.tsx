"use client";

import { useState } from "react";

type Tab = "Student" | "Mess" | "Admin";

export default function Home() {
  const [tab, setTab] = useState<Tab>("Student");
  const [breakfast, setBreakfast] = useState<string | null>(null);
  const [lunch, setLunch] = useState<string | null>(null);
  const [dinner, setDinner] = useState<string | null>(null);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
          <div>
            <h1 className="text-2xl font-bold text-green-700">
              🍃 FoodSave Hostel
            </h1>
            <p className="text-sm text-slate-500">
              Smart Hostel Food Waste Management
            </p>
          </div>

          <div className="flex gap-2">
            {(["Student", "Mess", "Admin"] as Tab[]).map((item) => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={`rounded-lg px-4 py-2 text-sm font-medium ${
                  tab === item
                    ? "bg-green-600 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl p-6">
        {tab === "Student" && (
          <StudentDashboard
            breakfast={breakfast}
            lunch={lunch}
            dinner={dinner}
            setBreakfast={setBreakfast}
            setLunch={setLunch}
            setDinner={setDinner}
          />
        )}

        {tab === "Mess" && <MessDashboard />}

        {tab === "Admin" && <AdminDashboard />}
      </div>
    </main>
  );
}

function StudentDashboard({
  breakfast,
  lunch,
  dinner,
  setBreakfast,
  setLunch,
  setDinner,
}: {
  breakfast: string | null;
  lunch: string | null;
  dinner: string | null;
  setBreakfast: (value: string) => void;
  setLunch: (value: string) => void;
  setDinner: (value: string) => void;
}) {
  return (
    <div>
      <h2 className="text-3xl font-bold">Good Afternoon 👋</h2>

      <p className="mt-2 text-slate-600">
        Welcome to your FoodSave Hostel dashboard.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <StatCard title="Confirmed Lunch" value="342" subtitle="students" />
        <StatCard title="Today's Food Waste" value="18 kg" subtitle="tracked today" />
        <StatCard title="Food Saved" value="37 kg" subtitle="this month" />
      </div>

      <h3 className="mt-8 text-2xl font-bold">Today's Meals 🍽️</h3>

      <div className="mt-4 grid gap-5 md:grid-cols-3">
        <MealCard
          title="Breakfast"
          time="7:30 AM – 9:00 AM"
          menu="Idli + Sambar + Chutney"
          value={breakfast}
          onSelect={setBreakfast}
        />

        <MealCard
          title="Lunch"
          time="12:30 PM – 2:30 PM"
          menu="Rice + Dal + Vegetable Curry"
          value={lunch}
          onSelect={setLunch}
        />

        <MealCard
          title="Dinner"
          time="7:30 PM – 9:30 PM"
          menu="Rice + Curry + Dal"
          value={dinner}
          onSelect={setDinner}
        />
      </div>
    </div>
  );
}

function MealCard({
  title,
  time,
  menu,
  value,
  onSelect,
}: {
  title: string;
  time: string;
  menu: string;
  value: string | null;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 className="text-xl font-bold">{title}</h3>

      <p className="mt-2 text-sm text-slate-500">{time}</p>

      <p className="mt-4 font-medium">🍛 {menu}</p>

      {value ? (
        <p className="mt-5 rounded-lg bg-green-50 p-3 text-center font-semibold text-green-700">
          Your response: {value}
        </p>
      ) : (
        <div className="mt-5 flex gap-2">
          <button
            onClick={() => onSelect("I WILL EAT")}
            className="flex-1 rounded-lg bg-green-600 px-3 py-2 text-sm font-bold text-white"
          >
            I WILL EAT
          </button>

          <button
            onClick={() => onSelect("I WON'T EAT")}
            className="flex-1 rounded-lg bg-red-500 px-3 py-2 text-sm font-bold text-white"
          >
            I WON'T EAT
          </button>
        </div>
      )}
    </div>
  );
}

function MessDashboard() {
  return (
    <div>
      <h2 className="text-3xl font-bold">Mess Staff Dashboard 👨‍🍳</h2>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <StatCard title="Expected Lunch" value="382" subtitle="students" />
        <StatCard title="Recommended Meals" value="401" subtitle="including safety margin" />
        <StatCard title="Yesterday's Waste" value="12 kg" subtitle="3.8%" />
      </div>

      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold">Lunch Preparation Recommendation</h3>

        <p className="mt-3 text-slate-600">
          Current confirmed attendance: <b>382 students</b>
        </p>

        <p className="mt-2 text-slate-600">
          Recommended preparation: <b>401 meals</b>
        </p>

        <button className="mt-5 rounded-lg bg-green-600 px-5 py-3 font-bold text-white">
          Mark Food Prepared
        </button>
      </div>
    </div>
  );
}

function AdminDashboard() {
  return (
    <div>
      <h2 className="text-3xl font-bold">Admin Dashboard 📊</h2>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <StatCard title="Total Students" value="500" subtitle="active students" />
        <StatCard title="Expected Meals" value="382" subtitle="today" />
        <StatCard title="Food Prepared" value="395 kg" subtitle="today" />
        <StatCard title="Food Waste" value="18 kg" subtitle="4.6% waste" />
      </div>

      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold">Food Waste Analytics</h3>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <StatCard title="Estimated Savings" value="₹2,450" subtitle="this month" />
          <StatCard title="Food Saved" value="37 kg" subtitle="this month" />
          <StatCard title="Best Block" value="Block C" subtitle="lowest waste: 6%" />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
}: {
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
    </div>
  );
}