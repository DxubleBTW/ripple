const WORDS = [
  "Tutoring",
  "Rides",
  "Textbooks",
  "Notes",
  "Study help",
  "Favors",
];

function Track() {
  return (
    <>
      {WORDS.map((word, index) => (
        <span
          key={word}
          className="font-display flex shrink-0 items-center gap-8 pr-8 text-6xl font-extrabold tracking-tighter uppercase md:text-8xl"
        >
          <span
            className={index % 2 ? "text-outline text-purple-600" : "text-ink"}
          >
            {word}
          </span>
          <span aria-hidden className="text-4xl text-purple-500">
            ✦
          </span>
        </span>
      ))}
    </>
  );
}

export function Marquee() {
  return (
    <div
      aria-hidden
      className="overflow-hidden border-y border-purple-100 bg-white py-6"
    >
      <div className="animate-marquee flex w-max">
        <Track />
        <Track />
      </div>
    </div>
  );
}
