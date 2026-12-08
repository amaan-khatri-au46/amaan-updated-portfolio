"use client";

import { useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";

export function SwipeDeck({ label, count, children, treatment = "deck" }: {
  label: string;
  count: number;
  children: ReactNode;
  treatment?: "deck" | "gallery";
}) {
  const track = useRef<HTMLUListElement>(null);
  const [position, setPosition] = useState(0);

  function move(index: number) {
    const list = track.current;
    const item = list?.children.item(index);
    if (!(item instanceof HTMLElement) || !list) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const first = list.firstElementChild;
    if (!(first instanceof HTMLElement)) return;
    list.scrollTo({ left: item.offsetLeft - first.offsetLeft, behavior: reduce ? "instant" : "smooth" });
  }

  function syncPosition() {
    const list = track.current;
    const first = list?.firstElementChild;
    if (!list || !(first instanceof HTMLElement)) return;
    const nearest = Array.from(list.children).reduce((best, item, index) => {
      if (!(item instanceof HTMLElement)) return best;
      const distance = Math.abs(list.scrollLeft - (item.offsetLeft - first.offsetLeft));
      return distance < best.distance ? { index, distance } : best;
    }, { index: 0, distance: Infinity });
    setPosition(nearest.index);
  }

  return (
    <div className="m-deck" data-scene={treatment}>
      <ul ref={track} onScroll={syncPosition} className="m-deck-track" data-swipe-deck aria-label={label}>
        {children}
      </ul>
      {count > 1 && (
        <div className="m-deck-controls">
          <div className="m-deck-progress" aria-label={`${position + 1} of ${count}`}>
            {Array.from({ length: count }, (_, index) => (
              <span key={index} data-active={index === position} />
            ))}
          </div>
          <button className="m-icon-button" type="button" aria-label={`Previous in ${label}`}
            aria-disabled={position === 0} onClick={() => { if (position > 0) move(position - 1); }}>
            <Icon name="back" />
          </button>
          <button className="m-icon-button" type="button" aria-label={`Next in ${label}`}
            aria-disabled={position === count - 1} onClick={() => { if (position < count - 1) move(position + 1); }}>
            <Icon name="next" />
          </button>
        </div>
      )}
    </div>
  );
}
