import BirdsBackground from "./birds-background";

export default function Home() {
  return (
    <main className="relative isolate min-h-screen flex-1">
      <BirdsBackground/>

      <div className="relative text-white z-10 p-12">
        <h1 className="text-5xl font-bold">
            AutoInsight
        </h1>
      </div>
    </main>
  );
}
