import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import IntroSequence from './components/IntroSequence.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import FlightTracking from './pages/FlightTracking.jsx';
import MyFlightsPage from './pages/MyFlightsPage.jsx';
import { useFlights } from './hooks/useFlights.js';

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [page, setPage] = useState('home'); // 'home' | 'detail' | 'my-flights'
  const [returnPage, setReturnPage] = useState('home');
  const [selectedFlight, setSelectedFlight] = useState(null);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  const {
    searchMode,
    results,
    loading,
    error,
    errorCode,
    emptyMessage,
    infoNote,
    isDemo,
    hasSearched,
    airportInfo,
    arrivalsData,
    departuresData,
    airportHours,
    airportRefreshing,
    savedFlights,
    recentAirports,
    recentFlights,
    recentRoutes,
    clearHistory,
    handleModeChange,
    searchFlightNumber,
    searchRoute,
    searchAirport,
    changeAirportHours,
    refreshAirportBoard,
    retryLastSearch,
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
    <div className="relative flex min-h-screen flex-col bg-[#080D1A] text-[#F5F7FF]">
      {/* Subtle midnight ambient gradient accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.10),transparent_68%)]"
      />

      {!introDone && <IntroSequence onComplete={handleIntroComplete} />}

      <Navbar
        activePage={page}
        onNavigate={(target) => setPage(target)}
        savedCount={savedFlights.length}
        isDemo={isDemo}
      />

      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-14"
      >
        <AnimatePresence mode="wait">
          {page === 'home' && (
            <motion.div
              key="page-home"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <Home
                searchMode={searchMode}
                results={results}
                loading={loading}
                error={error}
                errorCode={errorCode}
                emptyMessage={emptyMessage}
                infoNote={infoNote}
                isDemo={isDemo}
                hasSearched={hasSearched}
                airportInfo={airportInfo}
                arrivalsData={arrivalsData}
                departuresData={departuresData}
                airportHours={airportHours}
                airportRefreshing={airportRefreshing}
                recentAirports={recentAirports}
                recentFlights={recentFlights}
                recentRoutes={recentRoutes}
                onClearHistory={clearHistory}
                onModeChange={handleModeChange}
                onSearchRoute={searchRoute}
                onSearchNumber={searchFlightNumber}
                onSearchAirport={searchAirport}
                onChangeAirportHours={changeAirportHours}
                onRefreshAirport={refreshAirportBoard}
                onRetry={retryLastSearch}
                onSelectFlight={(flight) => openFlightDetail(flight, 'home')}
                isFlightSaved={isFlightSaved}
                onToggleSave={toggleSaveFlight}
              />
            </motion.div>
          )}

          {page === 'detail' && selectedFlight && (
            <motion.div
              key="page-detail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <FlightTracking
                initialFlight={selectedFlight}
                isSaved={isFlightSaved(selectedFlight.id)}
                onToggleSave={toggleSaveFlight}
                onBack={() => setPage(returnPage)}
              />
            </motion.div>
          )}

          {page === 'my-flights' && (
            <motion.div
              key="page-saved"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <MyFlightsPage
                savedFlights={savedFlights}
                onSelectFlight={(flight) => openFlightDetail(flight, 'my-flights')}
                onRemoveFlight={removeSavedFlight}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.main>

      <Footer />
    </div>
  );
}
