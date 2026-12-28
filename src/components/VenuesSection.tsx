import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  Check,
  ChevronDown,
  Clock,
  Download,
  ExternalLink,
  MapPin,
  Navigation,
} from 'lucide-react';
import { VenueDetails, weddingData } from '../data/weddingData';
import { getVenueGoogleCalendarUrl, getVenueIcsPath } from '../utils/calendar';
import { SectionHeading } from './SectionHeading';

function VenueCalendarMenu({ venue }: { venue: VenueDetails }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [icsDownloaded, setIcsDownloaded] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const googleCalendarUrl = getVenueGoogleCalendarUrl(venue);
  const icsPath = getVenueIcsPath(venue);

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <div ref={menuRef} className="col-span-2 flex flex-col">
      <button
        type="button"
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C39B4A]/45 bg-[#FAF8F2] px-4 py-2.5 text-xs font-medium text-[#9E7B34] transition hover:bg-[#C39B4A] hover:text-white"
      >
        <CalendarPlus className="h-3.5 w-3.5" />
        <span>Add to Calendar</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${
            menuOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="mt-2 flex flex-col gap-1 rounded-2xl border border-[#C39B4A]/35 bg-[#FAF8F2] p-1.5 shadow-md"
          >
            <a
              role="menuitem"
              href={googleCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium text-[#1E3436] transition hover:bg-[#EBF5F4]"
            >
              <span>Google Calendar</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#9E7B34]" />
            </a>

            <a
              role="menuitem"
              href={icsPath}
              download={`razel-jane-${venue.id}.ics`}
              onClick={() => {
                setIcsDownloaded(true);
                window.setTimeout(() => {
                  setIcsDownloaded(false);
                  setMenuOpen(false);
                }, 1400);
              }}
              className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium text-[#1E3436] transition hover:bg-[#EBF5F4]"
            >
              <span>{icsDownloaded ? 'Downloaded!' : 'Apple / Outlook (.ics)'}</span>
              {icsDownloaded ? (
                <Check className="h-3.5 w-3.5 text-[#438F91]" />
              ) : (
                <Download className="h-3.5 w-3.5 text-[#9E7B34]" />
              )}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function VenuesSection() {
  return (
    <section
      id="venues"
      className="bg-gradient-to-b from-[#D5ECE9] via-[#DCEEEB] to-[#D4E7F0] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="When & Where"
          title="Ceremony & Reception"
          subtitle="One-tap directions and calendar reminders for your convenience."
        />

        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {weddingData.venues.map((venue, idx) => (
            <motion.div
              key={venue.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.7, delay: idx * 0.12 }}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#78C6C4]/45 bg-white shadow-md"
            >
              <div className="relative h-56 overflow-hidden bg-[#D8ECEA]">
                <img
                  src={venue.image}
                  alt={venue.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#142E30]/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#A0CCC1]">
                    {venue.label}
                  </p>
                  <h3 className="mt-0.5 font-editorial text-3xl font-normal">
                    {venue.title}
                  </h3>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div>
                  <h4 className="font-editorial text-2xl font-medium text-[#1E3436]">
                    {venue.name}
                  </h4>

                  <div className="mt-4 space-y-2.5 text-sm text-[#587173]">
                    <p className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#438F91]" />
                      <span>{venue.address}</span>
                    </p>
                    <p className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#438F91]" />
                      <span className="font-medium text-[#1E3436]">
                        {venue.timeDisplay}
                      </span>
                    </p>
                  </div>

                  <p className="mt-4 rounded-xl border border-[#78C6C4]/25 bg-[#EDF7F6] px-3.5 py-2.5 text-xs leading-relaxed text-[#587173]">
                    {venue.note}
                  </p>
                </div>

                {/* One-Tap Action Buttons */}
                <div className="mt-6 grid grid-cols-2 gap-2.5">
                  <a
                    href={venue.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#438F91] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#327274]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#DFC385]" />
                    <span>Google Maps</span>
                  </a>
                  <a
                    href={venue.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#438F91]/30 bg-white px-4 py-2.5 text-xs font-medium text-[#1E3436] transition hover:border-[#438F91] hover:bg-[#EBF5F4]"
                  >
                    <Navigation className="h-3.5 w-3.5 text-[#438F91]" />
                    <span>Open in Waze</span>
                  </a>
                  <VenueCalendarMenu venue={venue} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
