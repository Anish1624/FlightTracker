import MyFlights from '../components/MyFlights.jsx';

export default function MyFlightsPage({
  savedFlights,
  onSelectFlight,
  onRemoveFlight,
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-xl font-bold text-[#F5F7FF] sm:text-2xl">
          Saved Flights
        </h1>
        <p className="mt-0.5 text-xs text-[#A7B3C8] sm:text-sm">
          Stored locally in your browser. Click any flight to check its live status.
        </p>
      </div>

      <MyFlights
        flights={savedFlights}
        onSelectFlight={onSelectFlight}
        onRemoveFlight={onRemoveFlight}
      />
    </div>
  );
}
