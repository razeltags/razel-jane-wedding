import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  QrCode,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { GalleryPhoto, weddingData } from '../data/weddingData';
import {
  GuestPhoto,
  fetchGuestPhotos,
  getPhotoGalleryWebhookUrl,
  uploadGuestPhoto,
} from '../utils/photoGalleryService';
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

type CombinedGalleryItem = (GalleryPhoto & {
  thumbSrc?: string;
  fallbackSrc?: string;
  guestName?: string;
  isGuestUpload?: boolean;
}) | GuestPhoto;

export function StoryGallery({ guestName: initialGuestName }: { guestName?: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [guestPhotos, setGuestPhotos] = useState<GuestPhoto[]>([]);
  const [isLoadingGuestPhotos, setIsLoadingGuestPhotos] = useState(false);

  // Upload & QR modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [uploaderName, setUploaderName] = useState(initialGuestName ?? '');
  const [uploaderCaption, setUploaderCaption] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccessCount, setUploadSuccessCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isGalleryConnected = Boolean(getPhotoGalleryWebhookUrl());
  const maxBatch = weddingData.photoGallery.maxPhotosPerBatch;
  const shareUrl = weddingData.photoGallery.shareUrl;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=480x480&margin=16&color=1E3436&bgcolor=FFFFFF&data=${encodeURIComponent(
    shareUrl
  )}`;

  useEffect(() => {
    if (initialGuestName && !uploaderName) {
      setUploaderName(initialGuestName);
    }
  }, [initialGuestName, uploaderName]);

  useEffect(() => {
    if (!isGalleryConnected) return;
    let active = true;
    setIsLoadingGuestPhotos(true);
    fetchGuestPhotos()
      .then((items) => {
        if (active) setGuestPhotos(items);
      })
      .finally(() => {
        if (active) setIsLoadingGuestPhotos(false);
      });
    return () => {
      active = false;
    };
  }, [isGalleryConnected]);

  const photos = useMemo<CombinedGalleryItem[]>(
    () => [...guestPhotos, ...weddingData.gallery],
    [guestPhotos]
  );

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

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    setUploadSuccessCount(0);
    const files = Array.from(e.target.files ?? []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length === 0) {
      setSelectedFiles([]);
      return;
    }
    if (files.length > maxBatch) {
      setUploadError(`You can upload up to ${maxBatch} photos at a time.`);
      setSelectedFiles(files.slice(0, maxBatch));
      return;
    }
    setSelectedFiles(files);
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isGalleryConnected || selectedFiles.length === 0 || isUploading) return;

    setIsUploading(true);
    setUploadError('');
    setUploadSuccessCount(0);

    let uploaded = 0;
    const newlyUploaded: GuestPhoto[] = [];

    try {
      for (let i = 0; i < selectedFiles.length; i += 1) {
        setUploadProgress(`Uploading photo ${i + 1} of ${selectedFiles.length}…`);
        const saved = await uploadGuestPhoto({
          file: selectedFiles[i],
          guestName: uploaderName,
          caption: uploaderCaption,
        });
        newlyUploaded.push(saved);
        uploaded += 1;
      }

      if (newlyUploaded.length > 0) {
        // Show newly uploaded photos immediately inside Captured Moments (Instant-Live)
        setGuestPhotos((prev) => [...newlyUploaded.reverse(), ...prev]);
        setUploadSuccessCount(uploaded);
        setSelectedFiles([]);
        setUploaderCaption('');
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Upload failed. Please try again.'
      );
      if (newlyUploaded.length > 0) {
        setGuestPhotos((prev) => [...newlyUploaded.reverse(), ...prev]);
        setUploadSuccessCount(uploaded);
      }
    } finally {
      setIsUploading(false);
      setUploadProgress('');
    }
  };

  const handleDownloadQr = async () => {
    try {
      const response = await fetch(qrImageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'razel-jane-captured-moments-qr.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      window.open(qrImageUrl, '_blank', 'noopener,noreferrer');
    }
  };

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

        {/* Prenup & Live Guest Photo Gallery */}
        <div id="captured-moments" className="mt-24 scroll-mt-10">
          <SectionHeading
            eyebrow="Our Living Album"
            title="Captured Moments"
            subtitle="Relive our celebration through the eyes of everyone we love—share your candid shots and come back anytime to browse the memories."
          />

          {/* Key Visual Banner with Overlaid Call-to-Action */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7 }}
            className="relative mt-9 overflow-hidden rounded-3xl border border-[#C39B4A]/35 bg-[#163134] shadow-lg"
          >
            <img
              src="./images/captured-moments-kv.jpg"
              alt="Captured Moments — your shared wedding photos belong here"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0E2426]/18 via-[#112E31]/38 to-[#0E2426]/32" />
            <div className="pointer-events-none absolute inset-3 rounded-2xl border border-[#DFC385]/28 sm:inset-4" />

            <div className="relative z-10 flex min-h-[16rem] flex-col items-center justify-center px-6 py-11 text-center sm:min-h-[19rem] sm:px-12 sm:py-14">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC385]/45 bg-[#102628]/45 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#DFC385] backdrop-blur-xs">
                <Sparkles className="h-3 w-3" />
                <span>Live Wedding Album</span>
              </span>

              <h3 className="mt-4 max-w-xl font-editorial text-3xl leading-tight text-white drop-shadow-sm sm:text-4xl">
                Your Captured Moments Belong Here
              </h3>

              <p className="mt-3 max-w-md text-xs leading-relaxed text-[#E3F1EF]/90 sm:text-sm">
                Every photo you capture and share on our special day appears right here in our living album.
              </p>

              {/* Guest Photo Sharing Actions */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setUploadError('');
                    setUploadSuccessCount(0);
                    setUploadModalOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#438F91] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-white shadow-md transition hover:bg-[#53A2A4]"
                >
                  <Camera className="h-4 w-4 text-[#DFC385]" />
                  <span>Share Your Photos</span>
                </button>

                <button
                  type="button"
                  onClick={() => setQrModalOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#DFC385]/60 bg-[#FAF8F2]/92 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#1E3436] shadow-sm transition hover:bg-[#DFC385] hover:text-[#102628]"
                >
                  <QrCode className="h-4 w-4 text-[#438F91]" />
                  <span>Table QR Code</span>
                </button>
              </div>
            </div>
          </motion.div>

          {isLoadingGuestPhotos && (
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-[#587173]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#438F91]" />
              <span>Loading guest photos…</span>
            </p>
          )}

          {photos.length > 0 && (
            <div className="mt-12 columns-2 gap-3.5 space-y-3.5 sm:columns-3 sm:gap-5 sm:space-y-5">
              {photos.map((photo, index) => {
                const displaySrc = photo.thumbSrc ?? photo.src;
                return (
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
                      src={displaySrc}
                      alt={photo.alt}
                      loading="lazy"
                      onError={(e) => {
                        if (photo.fallbackSrc && e.currentTarget.src !== photo.fallbackSrc) {
                          e.currentTarget.src = photo.fallbackSrc;
                        }
                      }}
                      className="h-auto w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    {photo.isGuestUpload && (
                      <span className="absolute top-2 left-2 rounded-full bg-[#15393C]/75 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#DFC385] backdrop-blur-xs">
                        Guest Shot
                      </span>
                    )}
                    {(photo.caption || photo.guestName) && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#102628]/80 via-[#102628]/30 to-transparent px-3 pt-8 pb-2.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        {photo.caption && (
                          <p className="text-xs font-medium text-white">
                            {photo.caption}
                          </p>
                        )}
                        {photo.guestName && (
                          <p className="mt-0.5 text-[10px] text-[#DFC385]">
                            Captured by {photo.guestName}
                          </p>
                        )}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          )}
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
                onError={(e) => {
                  if (
                    activePhoto.fallbackSrc &&
                    e.currentTarget.src !== activePhoto.fallbackSrc
                  ) {
                    e.currentTarget.src = activePhoto.fallbackSrc;
                  }
                }}
                className="max-h-[76dvh] w-auto rounded-lg object-contain shadow-2xl"
              />
              {activePhoto.caption && (
                <p className="mt-3 font-editorial text-lg italic text-[#DFC385]">
                  {activePhoto.caption}
                </p>
              )}
              {activePhoto.guestName && (
                <p className="mt-0.5 text-xs text-white/80">
                  Captured by {activePhoto.guestName}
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

      {/* Guest Photo Upload Modal */}
      <AnimatePresence>
        {uploadModalOpen && (
          <motion.div
            key="upload-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isUploading && setUploadModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2325]/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-[#78C6C4]/40 border-t-4 border-t-[#C39B4A] bg-white p-6 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                disabled={isUploading}
                onClick={() => setUploadModalOpen(false)}
                aria-label="Close upload modal"
                className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#587173] transition hover:bg-[#EBF5F4] hover:text-[#1E3436] disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#438F91]">
                <Camera className="h-3.5 w-3.5" />
                <span>Instant-Live Album</span>
              </div>
              <h3 className="mt-1 font-editorial text-3xl text-[#1E3436]">
                Share Your Photos
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#587173]">
                Photos you upload appear right inside <strong>Captured Moments</strong> for
                everyone to enjoy. Large phone photos are automatically resized so uploads
                stay fast.
              </p>

              {!isGalleryConnected ? (
                <div className="mt-6 rounded-2xl border border-[#C39B4A]/35 bg-[#FAF8F2] p-5 text-center">
                  <Sparkles className="mx-auto h-6 w-6 text-[#C39B4A]" />
                  <p className="mt-2 text-sm font-medium text-[#1E3436]">
                    Photo upload opens soon
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#587173]">
                    Connect your Google Drive Apps Script URL in{' '}
                    <code className="rounded bg-white px-1 py-0.5 text-[11px]">
                      weddingData.ts
                    </code>{' '}
                    to activate Instant-Live guest photo uploads.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleUploadSubmit} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="photo-guest-name"
                      className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#587173]"
                    >
                      Your Name (Optional)
                    </label>
                    <input
                      id="photo-guest-name"
                      type="text"
                      value={uploaderName}
                      onChange={(e) => setUploaderName(e.target.value)}
                      placeholder="e.g. Kim Clavecillas"
                      disabled={isUploading}
                      className="mt-1.5 w-full rounded-xl border border-[#438F91]/30 bg-[#F4F9F8] px-3.5 py-2.5 text-sm text-[#1E3436] focus:border-[#438F91] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="photo-caption"
                      className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#587173]"
                    >
                      Caption (Optional)
                    </label>
                    <input
                      id="photo-caption"
                      type="text"
                      value={uploaderCaption}
                      onChange={(e) => setUploaderCaption(e.target.value)}
                      placeholder="e.g. Cheers to Razel & Jane!"
                      maxLength={180}
                      disabled={isUploading}
                      className="mt-1.5 w-full rounded-xl border border-[#438F91]/30 bg-[#F4F9F8] px-3.5 py-2.5 text-sm text-[#1E3436] focus:border-[#438F91] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="photo-files"
                      className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#78C6C4]/60 bg-[#EDF7F6]/60 px-4 py-5 text-center transition hover:border-[#438F91] hover:bg-[#EBF5F4]"
                    >
                      <Upload className="h-6 w-6 text-[#438F91]" />
                      <span className="mt-2 text-xs font-medium text-[#1E3436]">
                        {selectedFiles.length > 0
                          ? `${selectedFiles.length} ${
                              selectedFiles.length === 1 ? 'photo' : 'photos'
                            } selected — tap to change`
                          : `Tap to select up to ${maxBatch} photos`}
                      </span>
                      <span className="mt-0.5 text-[11px] text-[#587173]">
                        JPEG, PNG, or WebP (photos only)
                      </span>
                      <input
                        ref={fileInputRef}
                        id="photo-files"
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={isUploading}
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {uploadError && (
                    <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-red-700">
                      {uploadError}
                    </p>
                  )}

                  {uploadSuccessCount > 0 && (
                    <p className="flex items-center gap-2 rounded-xl bg-[#EBF5F4] px-3.5 py-2.5 text-xs font-medium text-[#22585B]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#438F91]" />
                      <span>
                        {uploadSuccessCount}{' '}
                        {uploadSuccessCount === 1 ? 'photo is' : 'photos are'} now live in
                        Captured Moments!
                      </span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={selectedFiles.length === 0 || isUploading}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#438F91] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-white shadow-sm transition hover:bg-[#327274] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{uploadProgress || 'Uploading…'}</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 text-[#DFC385]" />
                        <span>Upload to Album</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Printable Table QR Code Modal */}
      <AnimatePresence>
        {qrModalOpen && (
          <motion.div
            key="qr-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2325]/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl border border-[#78C6C4]/40 border-t-4 border-t-[#C39B4A] bg-white p-7 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                aria-label="Close QR modal"
                className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#587173] transition hover:bg-[#EBF5F4] hover:text-[#1E3436]"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#438F91]">
                {weddingData.couple.monogram} &bull; Reception Table Card
              </p>
              <h3 className="mt-1 font-editorial text-3xl text-[#1E3436]">
                Share Your Photos
              </h3>
              <p className="mt-1.5 text-xs text-[#587173]">
                Scan to open <strong>Captured Moments</strong> and upload your candid
                photos straight to our wedding album.
              </p>

              <div className="mx-auto mt-5 inline-flex rounded-2xl border border-[#78C6C4]/35 bg-[#FAFDFC] p-3 shadow-inner">
                <img
                  src={qrImageUrl}
                  alt="QR code for Razel & Jane Captured Moments"
                  className="h-52 w-52 rounded-lg"
                />
              </div>

              <button
                type="button"
                onClick={handleDownloadQr}
                className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#438F91] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-[#327274]"
              >
                <Download className="h-4 w-4 text-[#DFC385]" />
                <span>Download QR Code</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
