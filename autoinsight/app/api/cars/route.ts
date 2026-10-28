// app/api/cars/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const year = searchParams.get("year");
  const make = searchParams.get("make");
  const model = searchParams.get("model");

  if (!year || !make || !model) {
    return Response.json(
      { error: "Year, make, and model are required" },
      { status: 400 },
    );
  }

  const apiUrl =
    `https://api.nhtsa.gov/SafetyRatings` +
    `/modelyear/${encodeURIComponent(year)}` +
    `/make/${encodeURIComponent(make)}` +
    `/model/${encodeURIComponent(model)}` +
    `?format=json`;

  const response = await fetch(apiUrl);

  if (!response.ok) {
    return Response.json(
      { error: "Failed to fetch vehicle data" },
      { status: 502 },
    );
  }

  return Response.json(await response.json());
}