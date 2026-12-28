import { Plane } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#080D1A] py-6 text-xs text-[#A7B3C8]">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#111D32] text-[#38BDF8]">
            <Plane className="h-3.5 w-3.5" />
          </span>
          <span className="font-display font-semibold tracking-wider text-[#F5F7FF]">
            FLIGHT TRACKER
          </span>
          <span className="text-slate-600">•</span>
          <span>Live Aviation Intelligence</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#A7B3C8]">
          <span>Times shown in IST (UTC+5:30)</span>
          <span className="text-slate-700">|</span>
          <span>Data: AirLabs API v9</span>
          <span className="text-slate-700">|</span>
          <span>Maps: OpenStreetMap &amp; Leaflet</span>
        </div>
      </div>
    </footer>
  );
}
