
"use client";

import { useState } from "react";
import Link from "next/link";
import { vehicles } from "./vehicles";

export default function Home() {
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [type, setType] = useState("All");
  const [year, setYear] = useState("All");
  const [sort, setSort] = useState("model");

  const filtered = vehicles
    .filter((vehicle) => {
      const name = `${vehicle.make} ${vehicle.model}`.toLowerCase();
      return (
        name.includes(search.toLowerCase()) &&
        (type === "All" || vehicle.type === type) &&
        (year === "All" || vehicle.year.toString() === year)
      );
    })
    .sort((a, b) => {
      if (sort === "complaints") return b.complaints - a.complaints;
      if (sort === "recalls") return b.recalls - a.recalls;
      if (sort === "year") return b.year - a.year;
      return `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`);
    });

  return (
    <main className="min-h-screen bg-[#f5f7f9] text-gray-800">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <header className="mb-8 rounded-md bg-[#d9edf7] px-7 py-6">
          <h1 className="text-4xl font-light text-[#31708f]">
            AutoInsight
          </h1>
          <p className="mt-2 text-sm text-[#31708f]">
            Vehicle Reliability and Safety Explorer
          </p>
        </header>

        <div className="rounded-md border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b p-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="rounded border bg-gray-100 px-4 py-3 hover:bg-gray-200"
            >
              ☰ Filters
            </button>

            <input
              type="text"
              placeholder="Search manufacturer or model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-w-56 flex-1 rounded border border-gray-300 px-4 py-3 outline-none focus:border-blue-400"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded border border-gray-300 bg-white px-4 py-3"
            >
              <option value="model">Name</option>
              <option value="year">Year</option>
              <option value="complaints">Complaints</option>
              <option value="recalls">Recalls</option>
            </select>
          </div>

          {showFilters && (
            <div className="flex flex-wrap gap-6 border-b bg-gray-50 p-5">
              <div>
                <label className="mb-2 block text-sm text-gray-500">
                  Vehicle Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="rounded border bg-white px-4 py-2"
                >
                  <option value="All">All Types</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Truck">Truck</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-500">
                  Model Year
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="rounded border bg-white px-4 py-2"
                >
                  <option value="All">All Years</option>
                  <option value="2023">2023</option>
                  <option value="2022">2022</option>
                  <option value="2021">2021</option>
                </select>
              </div>

              <button
                onClick={() => {
                  setType("All");
                  setYear("All");
                  setSearch("");
                }}
                className="self-end rounded border bg-white px-4 py-2 hover:bg-gray-100"
              >
                Clear Filters
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b bg-gray-50 text-[#337ab7]">
                  <th className="p-4 font-medium">Vehicle</th>
                  <th className="p-4 font-medium">Year</th>
                  <th className="p-4 font-medium">Type</th>
                  <th className="p-4 font-medium">Complaints</th>
                  <th className="p-4 font-medium">Recalls</th>
                  <th className="p-4 font-medium">Details</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((vehicle, index) => (
                  <tr
                    key={vehicle.id}
                    className={`border-b hover:bg-[#d9edf7] ${
                      index % 2 === 0 ? "bg-white" : "bg-[#f5f9fc]"
                    }`}
                  >
                    <td className="p-4">
                      <Link
                        href={`/vehicles/${vehicle.id}`}
                        className="text-lg text-[#337ab7] hover:underline"
                      >
                        {vehicle.make}, {vehicle.model}
                      </Link>
                    </td>
                    <td className="p-4">{vehicle.year}</td>
                    <td className="p-4">{vehicle.type}</td>
                    <td className="p-4">{vehicle.complaints}</td>
                    <td className="p-4">{vehicle.recalls}</td>
                    <td className="p-4">
                      <Link
                        href={`/vehicles/${vehicle.id}`}
                        className="text-[#337ab7] hover:underline"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <p className="p-8 text-center text-gray-500">
                No matching vehicles found.
              </p>
            )}
          </div>

          <div className="border-t bg-gray-50 px-5 py-3 text-sm text-gray-500">
            Showing {filtered.length} of {vehicles.length} vehicles
            <span className="ml-2">(sample data)</span>
          </div>
        </div>
      </div>
    </main>
  );
}
