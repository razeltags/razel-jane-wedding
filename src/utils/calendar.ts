import { VenueDetails, weddingData } from '../data/weddingData';

function toUtcIcsDate(isoWithOffset: string): string {
  const date = new Date(isoWithOffset);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function getVenueIcsPath(venue: VenueDetails): string {
  return venue.id === 'ceremony'
    ? './razel-jane-ceremony.ics'
    : './razel-jane-reception.ics';
}

export function getVenueGoogleCalendarUrl(venue: VenueDetails): string {
  const dtStart = toUtcIcsDate(venue.startIso);
  const dtEnd = toUtcIcsDate(venue.endIso);
  const title = `${weddingData.couple.groomFirst} & ${weddingData.couple.brideFirst} Wedding — ${venue.title}`;
  const details = `${venue.timeDisplay}\n${venue.note}\nGoogle Maps: ${venue.googleMapsUrl}\nWaze: ${venue.wazeUrl}`;
  const location = `${venue.name}, ${venue.address}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${dtStart}/${dtEnd}`,
    ctz: 'Asia/Manila',
    details,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadVenueIcs(venue: VenueDetails): void {
  const nowStamp = toUtcIcsDate(new Date().toISOString());
  const dtStart = toUtcIcsDate(venue.startIso);
  const dtEnd = toUtcIcsDate(venue.endIso);

  const summary = `${weddingData.couple.groomFirst} & ${weddingData.couple.brideFirst} Wedding — ${venue.title}`;
  const description = `${venue.timeDisplay}\n${venue.note}\nGoogle Maps: ${venue.googleMapsUrl}\nWaze: ${venue.wazeUrl}`;
  const location = `${venue.name}, ${venue.address}`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Filipino Wedding E-Invite//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${venue.id}-${(weddingData.couple.hashtag || 'razel-jane-2027').replace('#', '')}@wedding-invite`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${weddingData.couple.groomFirst}-${weddingData.couple.brideFirst}-${venue.id}.ics`.toLowerCase();
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
