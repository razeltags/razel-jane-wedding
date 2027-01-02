import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Info, Shirt, Sparkles } from 'lucide-react';
import { weddingData } from '../data/weddingData';
import { SectionHeading } from './SectionHeading';

export function DressCodeSection() {
  const { dressCode } = weddingData;
  const firstHex = dressCode.swatches[0]?.hex ?? '#78C6C4';
  const [selectedHex, setSelectedHex] = useState<string>(firstHex);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const activeSwatch =
    dressCode.swatches.find((s) => s.hex === selectedHex) ?? dressCode.swatches[0];

  const handleSelectSwatch = (hex: string) => {
    setSelectedHex(hex);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hex).then(() => {
        setCopiedHex(hex);
        window.setTimeout(() => setCopiedHex(null), 1600);
      }).catch(() => {});
    }
  };

  return (
    <section id="attire" className="bg-gradient-to-b from-[#D4E7F0] via-[#D8ECEB] to-[#D5ECE9] py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Attire Guide"
          title="Dress Code & Motif"
          subtitle={
            dressCode.isTbd
              ? 'Details on our attire guide and motif colors will be announced soon.'
              : dressCode.subtitle
          }
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7 }}
          className="mt-12 rounded-3xl border border-[#78C6C4]/40 border-t-4 border-t-[#C39B4A] bg-white p-7 text-center shadow-md sm:p-11"
        >
          {dressCode.isTbd ? (
            <div className="mx-auto max-w-lg py-3">
              <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#EBF5F4] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#2F6E70]">
                <Shirt className="h-3.5 w-3.5" />
                <span>Attire &amp; Color Palette &mdash; To Be Announced</span>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[#587173]">
                {dressCode.tbdMessage}
              </p>
              <div className="mx-auto mt-7 flex max-w-lg items-center justify-center gap-2 rounded-full border border-[#C39B4A]/35 bg-[#FAF8F2] px-4 py-2.5 text-xs text-[#587173]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C39B4A]" />
                <span>{dressCode.brideNote}</span>
              </div>
            </div>
          ) : (
            <>
              <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#EBF5F4] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#2F6E70]">
                <Shirt className="h-3.5 w-3.5 text-[#438F91]" />
                <span>{dressCode.title}</span>
              </div>

              <div className="mt-8 grid gap-6 text-left sm:grid-cols-2">
                <div className="rounded-2xl border border-[#78C6C4]/45 bg-[#78C6C4]/15 p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#22585B]">
                    For the Ladies
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#1E3436]">
                    {dressCode.ladies}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#9ABFD4]/50 bg-[#9ABFD4]/18 p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#22585B]">
                    For the Gentlemen
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#1E3436]">
                    {dressCode.gentlemen}
                  </p>
                </div>
              </div>

              {/* Strict Chapel Attire Reminder */}
              {dressCode.chapelNote && (
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#C39B4A]/45 bg-[#FAF8F2] p-4 text-left">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B08635]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8E6A22]">
                      Strict Chapel Attire Reminder (Especially for the Ladies)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4C5F61] sm:text-sm">
                      {dressCode.chapelNote}
                    </p>
                  </div>
                </div>
              )}

              {/* Interactive Color Swatches */}
              <div className="mt-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#587173]">
                  Wedding Color Palette — Tap a Swatch
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-5 sm:gap-7">
                  {dressCode.swatches.map((swatch) => {
                    const isSelected = swatch.hex === selectedHex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => handleSelectSwatch(swatch.hex)}
                        className="group flex cursor-pointer flex-col items-center focus:outline-none"
                      >
                        <span
                          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-inner transition-transform duration-300 group-hover:scale-110 sm:h-16 sm:w-16 ${
                            isSelected
                              ? 'scale-110 border-[#1E3436] ring-4 ring-[#78C6C4]/40'
                              : 'border-white ring-1 ring-[#1E3436]/15'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        >
                          {copiedHex === swatch.hex && (
                            <Check className="h-5 w-5 text-white drop-shadow" />
                          )}
                        </span>
                        <span className="mt-2.5 text-xs font-medium text-[#1E3436]">
                          {swatch.name}
                        </span>
                        <span className="text-[11px] font-mono uppercase text-[#587173]">
                          {swatch.hex}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeSwatch && (
                  <p className="mt-5 text-xs text-[#587173]">
                    Selected:{' '}
                    <span className="font-semibold text-[#1E3436]">
                      {activeSwatch.name}
                    </span>{' '}
                    ({activeSwatch.hex}) &mdash; {activeSwatch.description}
                    {copiedHex === activeSwatch.hex && (
                      <span className="ml-2 font-medium text-[#438F91]">• Copied!</span>
                    )}
                  </p>
                )}
              </div>

              {/* Attire Lookbook — 4 Rounded-Rectangle Cards */}
              {dressCode.lookbook.length > 0 && (
                <div className="mt-10 border-t border-[#78C6C4]/25 pt-9">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#587173]">
                    Style Inspiration &mdash; Suggested Attire
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
                    {dressCode.lookbook.map((item) => (
                      <div
                        key={item.colorName}
                        className="group overflow-hidden rounded-2xl border border-[#78C6C4]/35 bg-[#F4F9F8] text-left shadow-sm transition hover:shadow-md"
                      >
                        <div className="aspect-[3/4] overflow-hidden bg-[#E6F2F0]">
                          <img
                            src={item.image}
                            alt={`${item.category} attire in ${item.colorName} — ${item.outfitLabel}`}
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="px-3 py-2.5">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1E3436]">
                              <span
                                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-[#1E3436]/15"
                                style={{ backgroundColor: item.hex }}
                              />
                              <span className="truncate">{item.colorName}</span>
                            </span>
                            <span className="shrink-0 rounded-full bg-[#EBF5F4] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2F6E70]">
                              {item.category}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-[11px] text-[#587173]">
                            {item.outfitLabel}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Polite Bride White/Ivory Note */}
              <div className="mx-auto mt-8 flex max-w-lg items-center justify-center gap-2 rounded-full border border-[#C39B4A]/35 bg-[#FAF8F2] px-4 py-2.5 text-xs text-[#587173]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C39B4A]" />
                <span>{dressCode.brideNote}</span>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
