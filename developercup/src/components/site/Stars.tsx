import { Star } from "lucide-react";

export function Stars({ rating }: { rating: number }) {
  return (
    <div className="stars" role="img" aria-label={"Оценка " + rating + " из 5"}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          aria-hidden="true"
          fill="currentColor"
          style={{ opacity: value <= rating ? 1 : 0.22 }}
        />
      ))}
    </div>
  );
}
