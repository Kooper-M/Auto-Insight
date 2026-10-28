
"use client";

import { use, useState } from "react";
import Link from "next/link";
import { vehicles } from "../../vehicles";

export default function VehicleDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [tab, setTab] = useState("Overview");
  const vehicle = vehicles.find((v) => v.id === Number(id));

  if (!vehicle) {
    return (
      <main className="p-10">
        <p>Vehicle not found.</p>
        <Link href="/" className="text-blue-600">Back to Search</Link>
      </main>
    );
  }

  const tabs = ["Overview", "Complaints", "Recalls", "Maintenance"];

  return (
    <main className="min-h-screen bg-[#f5f7f9] text-gray-800">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/" className="mb-5 inline-block text-[#337ab7] hover:underline">
          ← Back to Search
        </Link>

        <header className="mb-6 rounded-md bg-[#d9edf7] px-7 py-6">
          <h1 className="text-4xl font-light text-[#31708f]">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </h1>
          <p className="mt-2 text-[#31708f]">
            Vehicle Reliability and Safety Information
          </p>
        </header>

        <div className="rounded-md border bg-white shadow-sm">
          <div className="flex overflow-x-auto border-b">
            {tabs.map((name) => (
              <button
                key={name}
                onClick={() => setTab(name)}
                className={`px-6 py-4 text-sm font-medium ${
                  tab === name
                    ? "border-b-2 border-[#337ab7] bg-blue-50 text-[#337ab7]"
                    : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="p-7">
            {tab === "Overview" && (
              <div>
                <h2 className="mb-5 text-2xl font-medium">Vehicle Overview</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["Manufacturer", vehicle.make],
                    ["Model", vehicle.model],
                    ["Model Year", vehicle.year],
                    ["Vehicle Type", vehicle.type],
                    ["Reported Complaints", vehicle.complaints],
                    ["Safety Recalls", vehicle.recalls],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded border bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">{label}</p>
                      <p className="mt-1 text-xl font-medium">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "Complaints" && (
              <div>
                <h2 className="mb-3 text-2xl font-medium">Complaints</h2>
                <p className="text-gray-600">
                  {vehicle.complaints} reported complaints for this vehicle.
                </p>
                <p className="mt-4 text-sm text-gray-400">
                  Individual complaint records will appear here once connected to the database.
                </p>
              </div>
            )}

            {tab === "Recalls" && (
              <div>
                <h2 className="mb-3 text-2xl font-medium">Safety Recalls</h2>
                <p className="text-gray-600">
                  {vehicle.recalls} safety recalls associated with this vehicle.
                </p>
                <p className="mt-4 text-sm text-gray-400">
                  Recall dates, affected components, and descriptions will appear here.
                </p>
              </div>
            )}

            {tab === "Maintenance" && (
              <div>
                <h2 className="mb-3 text-2xl font-medium">Maintenance History</h2>
                <p className="text-gray-600">
                  View and manage maintenance records for this vehicle.
                </p>
                <button
                  disabled
                  className="mt-5 cursor-not-allowed rounded bg-gray-300 px-5 py-2 text-gray-600"
                >
                  Add Maintenance Record (Coming Soon)
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 text-sm text-gray-400">
          Demonstration data only. Real records will be loaded from the backend.
        </p>
      </div>
    </main>
  );
}
