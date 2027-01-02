import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { weddingData } from '../data/weddingData';
import { SectionHeading } from './SectionHeading';

export function EntourageSection() {
  const { entourage } = weddingData;

  return (
    <section id="entourage" className="paper-texture py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="With Our Beloved"
          title="The Wedding Entourage"
          subtitle="Honoring the parents, sponsors, and cherished friends walking with us down the aisle."
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7 }}
          className="mt-14 rounded-3xl border border-[#78C6C4]/35 border-t-4 border-t-[#438F91] bg-white px-6 py-10 shadow-md sm:px-12 sm:py-14"
        >
          {entourage.isTbd ? (
            <div className="mx-auto max-w-lg py-4 text-center">
              <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#78C6C4]/25 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#22585B]">
                <Sparkles className="h-3.5 w-3.5 text-[#C39B4A]" />
                <span>To Be Announced</span>
              </div>
              <h3 className="mt-5 font-editorial text-3xl text-[#1E3436]">
                Coming Soon
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#587173]">
                {entourage.tbdMessage}
              </p>
            </div>
          ) : (
            <>
              {/* Parents */}
              <div className="grid gap-8 border-b border-[#438F91]/18 pb-10 text-center sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#438F91]">
                    Parents of the Groom
                  </p>
                  <div className="mt-3 space-y-1 font-editorial text-xl text-[#1E3436] sm:text-2xl">
                    {entourage.parentsOfGroom.map((name) => (
                      <p key={name}>{name}</p>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#438F91]">
                    Parents of the Bride
                  </p>
                  <div className="mt-3 space-y-1 font-editorial text-xl text-[#1E3436] sm:text-2xl">
                    {entourage.parentsOfBride.map((name) => (
                      <p key={name}>{name}</p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Principal Sponsors (Ninongs & Ninangs) */}
              <div className="border-b border-[#438F91]/18 py-10 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#438F91]">
                  Principal Sponsors
                </p>
                <p className="mt-1 font-editorial text-lg italic text-[#587173]">
                  Ninongs &amp; Ninangs
                </p>

                <div className="mt-6 space-y-3">
                  {entourage.principalSponsors.map((pair, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-2 items-center gap-3 text-sm sm:gap-8 sm:text-base"
                    >
                      <p className="text-right font-editorial text-lg text-[#1E3436] sm:text-xl">
                        {pair.ninong}
                      </p>
                      <p className="border-l border-[#C39B4A]/35 pl-3 text-left font-editorial text-lg text-[#1E3436] sm:pl-8 sm:text-xl">
                        {pair.ninang}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Best Man & Maid of Honor */}
              <div className="grid gap-8 border-b border-[#438F91]/18 py-10 text-center sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#438F91]">
                    Best Man
                  </p>
                  <p className="mt-2.5 font-editorial text-2xl text-[#1E3436]">
                    {entourage.bestMan}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#438F91]">
                    Maid of Honor
                  </p>
                  <p className="mt-2.5 font-editorial text-2xl text-[#1E3436]">
                    {entourage.maidOfHonor}
                  </p>
                </div>
              </div>

              {/* Secondary Sponsors */}
              <div className="border-b border-[#438F91]/18 py-10 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#438F91]">
                  Secondary Sponsors
                </p>
                {entourage.secondarySponsors.some((item) => item.role) ? (
                  <div className="mt-7 grid gap-8 sm:grid-cols-3">
                    {entourage.secondarySponsors.map((item, idx) => (
                      <div
                        key={item.role ?? idx}
                        className="rounded-2xl bg-[#F4F9F8] px-4 py-5"
                      >
                        {item.role && (
                          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#438F91]">
                            {item.role}
                          </p>
                        )}
                        {item.subtitle && (
                          <p className="mt-0.5 text-[11px] italic text-[#587173]">
                            {item.subtitle}
                          </p>
                        )}
                        <div className="mt-3 space-y-1 font-editorial text-lg text-[#1E3436]">
                          <p>{item.male}</p>
                          <p>{item.female}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 space-y-3">
                    {entourage.secondarySponsors.map((pair, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-2 items-center gap-3 text-sm sm:gap-8 sm:text-base"
                      >
                        <p className="text-right font-editorial text-lg text-[#1E3436] sm:text-xl">
                          {pair.male}
                        </p>
                        <p className="border-l border-[#C39B4A]/35 pl-3 text-left font-editorial text-lg text-[#1E3436] sm:pl-8 sm:text-xl">
                          {pair.female}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Groomsmen & Bridesmaids */}
              <div className="grid grid-cols-2 gap-6 border-b border-[#438F91]/18 py-10 text-center sm:gap-10">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#438F91]">
                    Groomsmen
                  </p>
                  <ul className="mt-4 space-y-1.5 font-editorial text-lg text-[#1E3436] sm:text-xl">
                    {entourage.groomsmen.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#438F91]">
                    Bridesmaids
                  </p>
                  <ul className="mt-4 space-y-1.5 font-editorial text-lg text-[#1E3436] sm:text-xl">
                    {entourage.bridesmaids.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Bearers & Flower Girls */}
              <div className="pt-10 text-center">
                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#438F91]">
                      Bearers
                    </p>
                    <div className="mt-4 space-y-3">
                      {entourage.bearers.map((bearer) => (
                        <div key={bearer.role}>
                          <p className="text-[10px] uppercase tracking-[0.2em] text-[#587173]">
                            {bearer.role}
                          </p>
                          <p className="font-editorial text-lg text-[#1E3436] sm:text-xl">
                            {bearer.name}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#438F91]">
                      {entourage.flowerGirls.length === 1 ? 'Flower Girl' : 'Flower Girls'}
                    </p>
                    <ul className="mt-4 space-y-2 font-editorial text-lg text-[#1E3436] sm:text-xl">
                      {entourage.flowerGirls.map((name) => (
                        <li key={name}>{name}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
