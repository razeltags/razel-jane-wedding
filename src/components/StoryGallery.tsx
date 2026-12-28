import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { weddingData } from '../data/weddingData';
import { SectionHeading } from './SectionHeading';

function MilestoneVideo({
  src,
  poster,
  title,
}: {
  src: string;
  poster?: string;
  title: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (typeof IntersectionObserver === 'undefined') {
      video.play().catch(() => {});
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={title}
      className="h-full w-full object-cover"
    />
  );
}

function MilestoneSlideshow({
  slides,
  title,
}: {
  slides: string[];
  title: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [index, setIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setIsVisible(entry.isIntersecting));
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-advance every 3s while scrolled into view
  useEffect(() => {
    if (!isVisible || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isVisible, slides.length, index]);

  // Preload upcoming slide smoothly while visible
  useEffect(() => {
    if (!isVisible || slides.length <= 1) return;
    const nextImg = new Image();
    nextImg.src = slides[(index + 1) % slides.length];
  }, [isVisible, index, slides]);

  const currentSrc = slides[index];

  const goPrev = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % slides.length);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#1E3436]">
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={currentSrc}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          {/* Soft blurred backdrop so portrait & landscape photos fit without cropping faces */}
          <img
            src={currentSrc}
            alt=""
            aria-hidden="true"
            className="h-full w-full scale-110 object-cover blur-xl brightness-75"
          />
          <img
            src={currentSrc}
            alt={`${title} — photo ${index + 1} of ${slides.length}`}
            className="absolute inset-0 h-full w-full object-contain"
          />
        </motion.div>
      </AnimatePresence>

      {/* Subtle manual controls */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute top-1/2 left-2 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#102628]/45 text-white backdrop-blur-xs transition hover:bg-[#102628]/70 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute top-1/2 right-2 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#102628]/45 text-white backdrop-blur-xs transition hover:bg-[#102628]/70 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Indicator dots */}
          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 flex items-center justify-center gap-1.5">
            {slides.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                aria-label={`View photo ${dotIdx + 1}`}
                onClick={() => setIndex(dotIdx)}
                className={`pointer-events-auto h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                  dotIdx === index
                    ? 'w-4 bg-white shadow'
                    : 'w-1.5 bg-white/55 hover:bg-white/85'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function StoryGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const photos = weddingData.gallery;

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, photos.length]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section id="story" className="paper-texture py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {/* Bible Verse Prelude */}
        <motion.blockquote
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <p className="font-editorial text-2xl italic leading-relaxed text-[#1E3436] sm:text-3xl">
            “{weddingData.couple.bibleVerse.text}”
          </p>
          <footer className="mt-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#438F91]">
            &mdash; {weddingData.couple.bibleVerse.reference}
          </footer>
        </motion.blockquote>

        {/* Love Story Milestones */}
        <SectionHeading
          eyebrow="Our Journey"
          title="Our Love Story"
          subtitle="A few cherished chapters that led us to forever."
        />

        <div className="mt-14 grid gap-8 sm:grid-cols-2">
          {weddingData.story.map((milestone, idx) => (
            <motion.article
              key={milestone.year}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.65, delay: idx * 0.1 }}
              className="group overflow-hidden rounded-2xl border border-[#78C6C4]/35 border-t-4 border-t-[#78C6C4] bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#D5ECE9]">
                {milestone.video ? (
                  <MilestoneVideo
                    src={milestone.video}
                    poster={milestone.poster ?? milestone.image}
                    title={milestone.title}
                  />
                ) : milestone.slides?.length ? (
                  <MilestoneSlideshow
                    slides={milestone.slides}
                    title={milestone.title}
                  />
                ) : (
                  <img
                    src={milestone.image}
                    alt={milestone.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="p-6 text-center">
                <span className="inline-block rounded-full bg-[#78C6C4]/25 px-3 py-1 text-[11px] font-semibold tracking-[0.22em] text-[#22585B]">
                  {milestone.year}
                </span>
                <h3 className="mt-3 font-editorial text-2xl text-[#1E3436]">
                  {milestone.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#587173]">
                  {milestone.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Prenup Photo Gallery */}
        <div className="mt-24">
          <SectionHeading
            eyebrow="Prenup Portraits"
            title="Captured Moments"
            subtitle="Tap any photograph to view in full screen."
          />

          <div className="mt-12 columns-2 gap-3.5 space-y-3.5 sm:columns-3 sm:gap-5 sm:space-y-5">
            {photos.map((photo, index) => (
              <motion.button
                key={photo.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: (index % 3) * 0.08 }}
                onClick={() => setActiveIndex(index)}
                className="group relative block w-full cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-[#78C6C4]/30 bg-[#D5ECE9] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#438F91]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-auto w-full object-cover transition duration-700 group-hover:scale-105"
                />
                {photo.caption && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#102628]/75 via-[#102628]/25 to-transparent px-3 pt-8 pb-2.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <p className="text-xs font-medium text-white">
                      {photo.caption}
                    </p>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2325]/92 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close photo"
              className="absolute top-4 right-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((activeIndex - 1 + photos.length) % photos.length);
              }}
              aria-label="Previous photo"
              className="absolute left-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[86dvh] max-w-4xl flex-col items-center"
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[76dvh] w-auto rounded-lg object-contain shadow-2xl"
              />
              {activePhoto.caption && (
                <p className="mt-3 font-editorial text-lg italic text-[#DFC385]">
                  {activePhoto.caption}
                </p>
              )}
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-white/60">
                {activeIndex + 1} / {photos.length}
              </p>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((activeIndex + 1) % photos.length);
              }}
              aria-label="Next photo"
              className="absolute right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
