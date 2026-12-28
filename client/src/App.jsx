import { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import FlightTracking from './pages/FlightTracking.jsx';
import MyFlightsPage from './pages/MyFlightsPage.jsx';
import { useFlights } from './hooks/useFlights.js';

export default function App() {
  const [page, setPage] = useState('home'); // 'home' | 'detail' | 'my-flights'
  const [returnPage, setReturnPage] = useState('home');
  const [selectedFlight, setSelectedFlight] = useState(null);

  const {
    results,
    loading,
    error,
    emptyMessage,
    infoNote,
    isDemo,
    hasSearched,
    savedFlights,
    clearResults,
    searchFlightNumber,
    searchRoute,
    isFlightSaved,
    toggleSaveFlight,
    removeSavedFlight,
  } = useFlights();

  function openFlightDetail(flight, fromPage = 'home') {
    setSelectedFlight(flight);
    setReturnPage(fromPage);
    setPage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        activePage={page}
        onNavigate={(target) => setPage(target)}
        savedCount={savedFlights.length}
        isDemo={isDemo}
      />

      <main className="mx-auto max-w-2xl px-4 py-5 pb-12">
        {page === 'home' && (
          <Home
            results={results}
            loading={loading}
            error={error}
            emptyMessage={emptyMessage}
            infoNote={infoNote}
            isDemo={isDemo}
            hasSearched={hasSearched}
            onSearchNumber={searchFlightNumber}
            onSearchRoute={searchRoute}
            onTabChange={clearResults}
            onSelectFlight={(flight) => openFlightDetail(flight, 'home')}
            isFlightSaved={isFlightSaved}
            onToggleSave={toggleSaveFlight}
          />
        )}

        {page === 'detail' && selectedFlight && (
          <FlightTracking
            initialFlight={selectedFlight}
            isSaved={isFlightSaved(selectedFlight.id)}
            onToggleSave={toggleSaveFlight}
            onBack={() => setPage(returnPage)}
          />
        )}

        {page === 'my-flights' && (
          <MyFlightsPage
            savedFlights={savedFlights}
            onSelectFlight={(flight) => openFlightDetail(flight, 'my-flights')}
            onRemoveFlight={removeSavedFlight}
          />
        )}
      </main>
    </div>
  );
}
