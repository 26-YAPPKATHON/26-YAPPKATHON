import type { Config } from "../constants";
import Scene from "./scene";
export default function Tree({ people }: { people: { config: Config }[] }) {
  return (
    <div className="relative isolate overflow-hidden bg-secondary px-4 pt-16 pb-10">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 440"
        preserveAspectRatio="none"
        className="absolute inset-0 -z-10 size-full"
      >
        <path d="M181 350H219V437H181Z" fill="#865338" />
        <path
          d="M200 26L68 177H107L30 294H76L1 405Q200 433 399 405L324 294H370L293 177H332Z"
          fill="#126556"
        />
        <path d="M200 26L68 177Q200 213 332 177Z" fill="#25826a" />
        <path
          d="M200 7L207 23L226 24L211 37L216 55L200 45L184 55L189 37L174 24L193 23Z"
          fill="#ffc944"
        />
      </svg>
      <div className="mx-auto grid max-w-80 grid-cols-2 gap-x-3 gap-y-4">
        {people.map((p, i) => (
          <div key={i} className="flex flex-col items-center">
            <div className="h-6 w-0.5 bg-background" />
            <div className="w-full overflow-hidden rounded-xl border-2 border-background bg-surface shadow-md">
              <Scene config={p.config} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
