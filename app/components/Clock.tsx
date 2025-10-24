"use client";

type ClockProps = {
  hour: number;
  minute: number;
};

export default function Clock({ hour, minute }: ClockProps) {
  return (
    <div className="relative w-64 h-64 rounded-full border-4 border-gray-700 flex items-center justify-center bg-white shadow-xl">
      {/* Hour hand */}
      <div
        className="absolute w-2 h-16 bg-gray-700 origin-bottom rounded"
        style={{
          transform: `rotate(${hour * 30 + minute / 2}deg)`,
          bottom: "50%",
        }}
      ></div>

      {/* Minute hand */}
      <div
        className="absolute w-1 h-24 bg-red-500 origin-bottom rounded"
        style={{
          transform: `rotate(${minute * 6}deg)`,
          bottom: "50%",
        }}
      ></div>

      {/* Center dot */}
      <div className="absolute w-4 h-4 bg-gray-700 rounded-full"></div>

      {/* Numbers */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute text-gray-800 font-semibold"
          style={{
            transform: `rotate(${i * 30}deg) translate(110px) rotate(-${
              i * 30
            }deg)`,
          }}
        >
          {i === 0 ? 12 : i}
        </div>
      ))}
    </div>
  );
}
