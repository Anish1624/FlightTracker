import MyFlights from '../components/MyFlights.jsx';

export default function MyFlightsPage({
  savedFlights,
  onSelectFlight,
  onRemoveFlight,
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-slate-900">My Flights</h1>
        <p className="text-xs text-slate-500">
          Saved on this device. Tap any flight to check its live status in IST.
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
