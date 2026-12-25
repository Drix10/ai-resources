'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

// The site is dark; the toggle turns the reading bands to paper, and the choice is remembered.
export default function ThemeToggle() {
  const [light, setLight] = useState(false);

  useEffect(() => setLight(document.documentElement.getAttribute('data-theme') === 'light'), []);

  const toggle = () => {
    const next = light ? 'dark' : 'light';
    setLight(!light);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Private mode: the choice just lasts for this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? 'Read on a dark background' : 'Read on a light background'}
      className="grid h-10 w-10 place-items-center text-body transition-colors hover:text-ice"
    >
      {light ? <Moon className="h-[18px] w-[18px]" aria-hidden /> : <Sun className="h-[18px] w-[18px]" aria-hidden />}
    </button>
  );
}
