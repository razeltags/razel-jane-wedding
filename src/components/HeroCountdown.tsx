import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { weddingData } from '../data/weddingData';

interface TimeLeft {
  months: number;
  days: number;
  hours: number;
  minutes: number;
  isPast: boolean;
}

const MANILA_OFFSET_MS = 8 * 60 * 60 * 1000;

function addMonthsClampedUtc(base: Date, monthsToAdd: number): Date {
  const rawMonth = base.getUTCMonth() + monthsToAdd;
  const year = base.getUTCFullYear() + Math.floor(rawMonth / 12);
  const month = ((rawMonth % 12) + 12) % 12;
  const lastDayOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const day = Math.min(base.getUTCDate(), lastDayOfMonth);
  return new Date(
    Date.UTC(
      year,
      month,
      day,
      base.getUTCHours(),
      base.getUTCMinutes(),
      base.getUTCSeconds(),
      base.getUTCMilliseconds()
    )
  );
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const targetMs = new Date(targetIso).getTime();
  const nowMs = Date.now();

  if (targetMs <= nowMs) {
    return { months: 0, days: 0, hours: 0, minutes: 0, isPast: true };
  }

  const nowManila = new Date(nowMs + MANILA_OFFSET_MS);
  const targetManila = new Date(targetMs + MANILA_OFFSET_MS);

  let months =
    (targetManila.getUTCFullYear() - nowManila.getUTCFullYear()) * 12 +
    (targetManila.getUTCMonth() - nowManila.getUTCMonth());

  let cursor = addMonthsClampedUtc(nowManila, months);
  if (cursor.getTime() > targetManila.getTime()) {
    months = Math.max(0, months - 1);
    cursor = addMonthsClampedUtc(nowManila, months);
  }

  const remainingMs = Math.max(0, targetManila.getTime() - cursor.getTime());
  const days = Math.floor(remainingMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((remainingMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((remainingMs / (1000 * 60)) % 60);

  return { months, days, hours, minutes, isPast: false };
}

export function HeroCountdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    calculateTimeLeft(weddingData.date.ceremonyStartIso)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(weddingData.date.ceremonyStartIso));
    }, 10_000);
    return () => window.clearInterval(timer);
  }, []);

  const units = [
    { label: timeLeft.months === 1 ? 'Month' : 'Months', value: timeLeft.months },
    { label: timeLeft.days === 1 ? 'Day' : 'Days', value: timeLeft.days },
    { label: timeLeft.hours === 1 ? 'Hour' : 'Hours', value: timeLeft.hours },
    { label: timeLeft.minutes === 1 ? 'Minute' : 'Minutes', value: timeLeft.minutes },
  ];

  return (
    <section
      id="home"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-end overflow-hidden bg-[#194447] px-5 pt-24 pb-12 text-center text-[#FAFDFC] sm:pb-16"
    >
      {/* Full-bleed prenup hero photo */}
      <motion.img
        initial={{ scale: 1.08, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        src={weddingData.media.heroImage}
        alt={`${weddingData.couple.groomFirst} and ${weddingData.couple.brideFirst}`}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Luxury vignette gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#15393C]/55 via-[#255E61]/30 to-[#15393C]/90" />

      {/* Top subtle navigation bar */}
      <nav className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 py-5 sm:px-10">
        <span className="shrink-0 whitespace-nowrap font-editorial text-lg tracking-widest text-[#FAFDFC] sm:text-xl">
          {weddingData.couple.monogram}
        </span>
        <div className="flex items-center gap-2.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#FAFDFC]/85 sm:gap-5 sm:text-[11px] sm:tracking-[0.18em]">
          <a href="#venues" className="whitespace-nowrap transition hover:text-[#A0CCC1]">
            Venues
          </a>
          <a href="#entourage" className="hidden whitespace-nowrap transition hover:text-[#A0CCC1] md:inline">
            Entourage
          </a>
          <a href="#attire" className="whitespace-nowrap transition hover:text-[#A0CCC1]">
            Dress Code
          </a>
          <a href="#gifts" className="hidden whitespace-nowrap transition hover:text-[#A0CCC1] md:inline">
            Gifts
          </a>
          <a href="#faqs" className="whitespace-nowrap transition hover:text-[#A0CCC1]">
            FAQs
          </a>
          <a
            href="#rsvp"
            className="whitespace-nowrap rounded-full border border-[#78C6C4]/65 bg-[#FAFDFC]/10 px-3 py-1 text-[#FAFDFC] backdrop-blur-sm transition hover:bg-[#78C6C4] hover:text-[#102628] sm:px-4 sm:py-1.5"
          >
            RSVP
          </a>
        </div>
      </nav>

      {/* Hero Center/Bottom Content */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto w-full max-w-2xl"
      >
        <p className="mx-auto max-w-xl text-[11px] font-medium uppercase leading-relaxed tracking-[0.2em] text-[#D8ECEA] sm:text-xs sm:tracking-[0.22em]">
          {weddingData.couple.formalLine}
        </p>

        <h1 className="mt-4 font-editorial text-5xl font-normal leading-[1.05] tracking-tight sm:text-7xl">
          {weddingData.couple.groomFirst}{' '}
          <span className="italic text-[#A0CCC1]">&amp;</span>{' '}
          {weddingData.couple.brideFirst}
        </h1>

        <p className="mt-4 text-sm font-medium uppercase tracking-[0.24em] text-[#FAFDFC]/90 sm:text-base">
          {weddingData.date.displayDate}
        </p>
        <p className="mt-1 text-xs tracking-[0.18em] text-[#D8ECEA]/90">
          {weddingData.date.dayAndTime} &bull; {weddingData.date.locationSummary}
        </p>

        {/* Live Countdown Timer — Months, Days, Hours, Minutes (Asia/Manila UTC+8) */}
        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[#78C6C4]/45 bg-[#15393C]/60 px-4 py-4 backdrop-blur-md sm:px-6 sm:py-5">
          {timeLeft.isPast ? (
            <p className="font-editorial text-2xl italic text-[#DFC385]">
              Today we say “I Do”
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2 sm:gap-5">
              {units.map((unit) => (
                <div key={unit.label} className="flex flex-col items-center">
                  <span className="font-editorial text-3xl font-medium tabular-nums text-[#FAFDFC] sm:text-4xl">
                    {String(unit.value).padStart(2, '0')}
                  </span>
                  <span className="mt-1 text-[9px] uppercase tracking-[0.16em] text-[#78C6C4] sm:text-[10px] sm:tracking-[0.22em]">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scroll prompt */}
        <a
          href="#story"
          aria-label="Scroll to Our Story"
          className="mt-8 inline-flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.26em] text-[#D8ECEA]/85 transition hover:text-white"
        >
          <span>Scroll Down</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </a>
      </motion.div>
    </section>
  );
}
