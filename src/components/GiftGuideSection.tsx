import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, Download, Gift, QrCode, X, ZoomIn } from 'lucide-react';
import { GiftAccount, weddingData } from '../data/weddingData';
import { SectionHeading } from './SectionHeading';

function PlaceholderQrSvg({ label, accountNumber }: { label: string; accountNumber: string }) {
  return (
    <svg
      viewBox="0 0 180 180"
      className="h-full w-full text-[#1E3436]"
      role="img"
      aria-label={`${label} QR Code Placeholder`}
    >
      <rect width="180" height="180" rx="12" fill="#F4F9F8" />
      {/* Finder patterns */}
      <rect x="16" y="16" width="42" height="42" rx="6" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="28" y="28" width="18" height="18" rx="2" fill="currentColor" />

      <rect x="122" y="16" width="42" height="42" rx="6" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="134" y="28" width="18" height="18" rx="2" fill="currentColor" />

      <rect x="16" y="122" width="42" height="42" rx="6" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="28" y="134" width="18" height="18" rx="2" fill="currentColor" />

      {/* Decorative data modules */}
      <g fill="currentColor" opacity="0.85">
        <rect x="72" y="18" width="10" height="10" rx="2" />
        <rect x="88" y="18" width="10" height="10" rx="2" />
        <rect x="104" y="32" width="10" height="10" rx="2" />
        <rect x="72" y="44" width="10" height="10" rx="2" />
        <rect x="18" y="72" width="10" height="10" rx="2" />
        <rect x="34" y="88" width="10" height="10" rx="2" />
        <rect x="52" y="72" width="10" height="10" rx="2" />
        <rect x="122" y="72" width="10" height="10" rx="2" />
        <rect x="140" y="88" width="10" height="10" rx="2" />
        <rect x="154" y="72" width="10" height="10" rx="2" />
        <rect x="72" y="124" width="10" height="10" rx="2" />
        <rect x="90" y="138" width="10" height="10" rx="2" />
        <rect x="108" y="124" width="10" height="10" rx="2" />
        <rect x="124" y="142" width="10" height="10" rx="2" />
        <rect x="148" y="126" width="14" height="14" rx="2" />
        <rect x="142" y="150" width="20" height="10" rx="2" />
        <rect x="74" y="150" width="14" height="10" rx="2" />
      </g>

      {/* Center badge */}
      <rect x="58" y="68" width="64" height="44" rx="8" fill="#EBF5F4" stroke="#438F91" strokeWidth="1.5" />
      <text x="90" y="88" textAnchor="middle" fontSize="11" fontWeight="600" fill="#2F6E70">
        {label}
      </text>
      <text x="90" y="102" textAnchor="middle" fontSize="7" fill="#587173">
        {accountNumber.slice(-4)}
      </text>
    </svg>
  );
}

export function GiftGuideSection() {
  const accounts = weddingData.gifts.accounts;
  const isTbd = weddingData.gifts.isTbd || accounts.length === 0;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<GiftAccount['id']>(
    accounts[0]?.id ?? 'gcash'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const currentAccount =
    accounts.find((a) => a.id === activeTab) ?? accounts[0];

  const hasCopyableNumber = Boolean(
    currentAccount?.accountNumber &&
      !/[*•]/.test(currentAccount.accountNumber) &&
      !/^account ending/i.test(currentAccount.accountNumber)
  );

  const handleCopy = (account: GiftAccount) => {
    const cleanNumber = account.accountNumber.replace(/\s+/g, '');
    navigator.clipboard?.writeText(cleanNumber).then(() => {
      setCopiedId(account.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    });
  };

  return (
    <section id="gifts" className="paper-texture py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <SectionHeading eyebrow="Monetary Registry" title="A Note on Gifts" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7 }}
          className="mt-10 rounded-3xl border border-[#78C6C4]/35 border-t-4 border-t-[#C39B4A] bg-white px-7 py-10 text-center shadow-md sm:px-12 sm:py-12"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#78C6C4]/25 text-[#22585B]">
            <Gift className="h-5 w-5" />
          </div>

          <p className="mx-auto mt-6 max-w-xl font-editorial text-xl italic leading-relaxed text-[#1E3436] sm:text-2xl">
            “{weddingData.gifts.note}”
          </p>

          {isTbd ? (
            <div className="mx-auto mt-8 inline-flex items-center justify-center gap-2 rounded-full border border-[#438F91]/35 bg-[#78C6C4]/20 px-5 py-2.5 text-xs font-medium text-[#22585B]">
              <QrCode className="h-4 w-4 shrink-0 text-[#438F91]" />
              <span>{weddingData.gifts.tbdMessage}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="mt-8 inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#2F6E70] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-white shadow-md transition hover:bg-[#235658]"
            >
              <QrCode className="h-4 w-4 text-[#DFC385]" />
              <span>View Gift QR Codes</span>
            </button>
          )}
        </motion.div>
      </div>

      {/* Gift QR Modal */}
      <AnimatePresence>
        {isModalOpen && currentAccount && (
          <motion.div
            key="gift-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setIsModalOpen(false);
              setIsZoomed(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#102628]/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#C39B4A]/30 bg-[#FAFDFC] p-6 shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setIsZoomed(false);
                }}
                aria-label="Close Gift QR Modal"
                className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#EBF5F4] text-[#587173] transition hover:bg-[#D8ECEA] hover:text-[#1E3436]"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#438F91]">
                Gift Registry
              </p>
              <h3 className="mt-1 font-editorial text-3xl text-[#1E3436]">
                Send a Blessing
              </h3>

              {/* Provider Tabs */}
              <div
                className="mt-5 grid gap-1.5 rounded-full bg-[#EBF5F4] p-1"
                style={{
                  gridTemplateColumns: `repeat(${accounts.length}, minmax(0, 1fr))`,
                }}
              >
                {accounts.map((acc) => {
                  const isActive = acc.id === activeTab;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(acc.id);
                        setIsZoomed(false);
                      }}
                      className={`cursor-pointer rounded-full py-2 text-xs font-medium transition ${
                        isActive
                          ? 'bg-[#2F6E70] text-white shadow-sm'
                          : 'text-[#587173] hover:text-[#1E3436]'
                      }`}
                    >
                      {acc.label}
                    </button>
                  );
                })}
              </div>

              {/* QR Display Area */}
              <div className="mt-6 flex flex-col items-center text-center">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  className={`group relative cursor-pointer overflow-hidden rounded-2xl border border-[#438F91]/25 bg-white p-2 shadow-inner transition-all duration-300 ${
                    isZoomed ? 'h-[26rem] w-72 sm:w-80' : 'h-80 w-60'
                  }`}
                  title="Tap to zoom QR code"
                >
                  {currentAccount.qrImage ? (
                    <img
                      src={currentAccount.qrImage}
                      alt={`${currentAccount.label} QR Code`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <PlaceholderQrSvg
                      label={currentAccount.label}
                      accountNumber={currentAccount.accountNumber}
                    />
                  )}
                  <span className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#1A3B3D]/85 text-white opacity-80 transition group-hover:opacity-100">
                    <ZoomIn className="h-3.5 w-3.5" />
                  </span>
                </button>

                <p className="mt-2 text-[11px] text-[#587173]">
                  Tap QR to {isZoomed ? 'reset size' : 'zoom in'}
                </p>

                <div className="mt-4 w-full rounded-2xl bg-[#EBF5F4]/85 px-4 py-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#438F91]">
                    {currentAccount.provider}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#1E3436]">
                    {currentAccount.accountName}
                  </p>
                  <p className="mt-0.5 font-mono text-base font-semibold tracking-wider text-[#1E3436]">
                    {currentAccount.accountNumber}
                  </p>
                  {currentAccount.branchOrNote && (
                    <p className="mt-1.5 text-[11px] text-[#587173]">
                      {currentAccount.branchOrNote}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex w-full gap-2.5">
                  {hasCopyableNumber ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleCopy(currentAccount)}
                        className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2F6E70] px-4 py-3 text-xs font-medium text-white transition hover:bg-[#235658]"
                      >
                        {copiedId === currentAccount.id ? (
                          <>
                            <Check className="h-4 w-4 text-[#DFC385]" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 text-[#DFC385]" />
                            <span>Copy Account Number</span>
                          </>
                        )}
                      </button>

                      {currentAccount.qrImage && (
                        <a
                          href={currentAccount.qrImage}
                          download={`razel-jane-${currentAccount.id}-qr.jpg`}
                          aria-label="Download QR Code"
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#438F91]/35 bg-white text-[#438F91] transition hover:bg-[#EBF5F4]"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                      )}
                    </>
                  ) : (
                    currentAccount.qrImage && (
                      <a
                        href={currentAccount.qrImage}
                        download={`razel-jane-${currentAccount.id}-qr.jpg`}
                        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2F6E70] px-4 py-3 text-xs font-medium text-white transition hover:bg-[#235658]"
                      >
                        <Download className="h-4 w-4 text-[#DFC385]" />
                        <span>Save / Download QR Code</span>
                      </a>
                    )
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
