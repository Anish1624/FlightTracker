// Sample Indian flights formatted in AirLabs v9 response shape.
// Used ONLY when DEMO_MODE=true in server/.env.

function makeUtcFields(dateStr, istHhMm) {
  const ms = Date.parse(`${dateStr}T${istHhMm}:00+05:30`);
  const d = new Date(ms);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const min = String(d.getUTCMinutes()).padStart(2, '0');
  return {
    utc: `${yyyy}-${mm}-${dd} ${hh}:${min}`,
    ts: Math.floor(ms / 1000),
  };
}

function makeOffsetFields(offsetMinutes) {
  const ms = Date.now() + offsetMinutes * 60000;
  const d = new Date(ms);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const min = String(d.getUTCMinutes()).padStart(2, '0');
  return {
    utc: `${yyyy}-${mm}-${dd} ${hh}:${min}`,
    ts: Math.floor(ms / 1000),
  };
}

export function getDemoFlights(dateStr) {
  const f1Dep = makeUtcFields(dateStr, '14:30');
  const f1DepEst = makeUtcFields(dateStr, '15:05');
  const f1Arr = makeUtcFields(dateStr, '16:45');
  const f1ArrEst = makeUtcFields(dateStr, '17:20');

  const f2Dep = makeUtcFields(dateStr, '17:15');
  const f2Arr = makeUtcFields(dateStr, '19:30');

  const f3Dep = makeUtcFields(dateStr, '11:00');
  const f3DepAct = makeUtcFields(dateStr, '11:12');
  const f3Arr = makeUtcFields(dateStr, '13:15');
  const f3ArrEst = makeUtcFields(dateStr, '13:20');

  const f4Dep = makeUtcFields(dateStr, '19:45');
  const f4Arr = makeUtcFields(dateStr, '22:00');

  const f5Dep = makeUtcFields(dateStr, '08:00');
  const f5DepAct = makeUtcFields(dateStr, '08:04');
  const f5Arr = makeUtcFields(dateStr, '09:45');
  const f5ArrAct = makeUtcFields(dateStr, '09:40');

  const f6Dep = makeUtcFields(dateStr, '20:30');
  const f6Arr = makeUtcFields(dateStr, '23:20');

  return [
    {
      flight_iata: '6E2045',
      flight_number: '2045',
      airline_iata: '6E',
      airline_name: 'IndiGo',
      status: 'scheduled',
      delayed: 35,
      dep_delayed: 35,
      arr_delayed: 35,
      dep_iata: 'DEL',
      dep_terminal: 'T1',
      dep_gate: '14',
      dep_time_utc: f1Dep.utc,
      dep_time_ts: f1Dep.ts,
      dep_estimated_utc: f1DepEst.utc,
      dep_estimated_ts: f1DepEst.ts,
      arr_iata: 'BOM',
      arr_terminal: 'T2',
      arr_gate: '42',
      arr_time_utc: f1Arr.utc,
      arr_time_ts: f1Arr.ts,
      arr_estimated_utc: f1ArrEst.utc,
      arr_estimated_ts: f1ArrEst.ts,
      duration: 135,
      reg_number: 'VT-IJU',
      aircraft_icao: 'A20N',
    },
    {
      flight_iata: 'AI865',
      flight_number: '865',
      airline_iata: 'AI',
      airline_name: 'Air India',
      status: 'scheduled',
      delayed: 0,
      dep_iata: 'DEL',
      dep_terminal: 'T3',
      dep_gate: '28',
      dep_time_utc: f2Dep.utc,
      dep_time_ts: f2Dep.ts,
      arr_iata: 'BOM',
      arr_terminal: 'T2',
      arr_time_utc: f2Arr.utc,
      arr_time_ts: f2Arr.ts,
      duration: 135,
      reg_number: 'VT-TNK',
      aircraft_icao: 'A321',
    },
    {
      flight_iata: 'QP1120',
      flight_number: '1120',
      airline_iata: 'QP',
      airline_name: 'Akasa Air',
      status: 'en-route',
      delayed: 12,
      dep_delayed: 12,
      dep_iata: 'DEL',
      dep_terminal: 'T1',
      dep_gate: '08',
      dep_time_utc: f3Dep.utc,
      dep_time_ts: f3Dep.ts,
      dep_actual_utc: f3DepAct.utc,
      dep_actual_ts: f3DepAct.ts,
      arr_iata: 'BOM',
      arr_terminal: 'T1',
      arr_gate: '05',
      arr_time_utc: f3Arr.utc,
      arr_time_ts: f3Arr.ts,
      arr_estimated_utc: f3ArrEst.utc,
      arr_estimated_ts: f3ArrEst.ts,
      duration: 135,
      reg_number: 'VT-YAA',
      aircraft_icao: 'B38M',
      lat: 23.82,
      lng: 74.91,
      alt: 10668,
      speed: 830,
      dir: 204,
      percent: 54,
      eta: 62,
    },
    {
      flight_iata: 'SG8169',
      flight_number: '8169',
      airline_iata: 'SG',
      airline_name: 'SpiceJet',
      status: 'cancelled',
      dep_iata: 'DEL',
      dep_terminal: 'T3',
      dep_time_utc: f4Dep.utc,
      dep_time_ts: f4Dep.ts,
      arr_iata: 'BOM',
      arr_terminal: 'T2',
      arr_time_utc: f4Arr.utc,
      arr_time_ts: f4Arr.ts,
      duration: 135,
      reg_number: null,
      aircraft_icao: 'B738',
    },
    {
      flight_iata: '6E5312',
      flight_number: '5312',
      airline_iata: '6E',
      airline_name: 'IndiGo',
      status: 'landed',
      delayed: 0,
      dep_iata: 'BOM',
      dep_terminal: 'T2',
      dep_gate: '51',
      dep_time_utc: f5Dep.utc,
      dep_time_ts: f5Dep.ts,
      dep_actual_utc: f5DepAct.utc,
      dep_actual_ts: f5DepAct.ts,
      arr_iata: 'BLR',
      arr_terminal: 'T1',
      arr_gate: '11',
      arr_baggage: '4',
      arr_time_utc: f5Arr.utc,
      arr_time_ts: f5Arr.ts,
      arr_actual_utc: f5ArrAct.utc,
      arr_actual_ts: f5ArrAct.ts,
      duration: 105,
      reg_number: 'VT-IZD',
      aircraft_icao: 'A320',
    },
    {
      flight_iata: 'AI2955',
      flight_number: '2955',
      airline_iata: 'AI',
      airline_name: 'Air India',
      status: 'scheduled',
      delayed: 0,
      dep_iata: 'DEL',
      dep_terminal: 'T3',
      dep_gate: '33',
      dep_time_utc: f6Dep.utc,
      dep_time_ts: f6Dep.ts,
      arr_iata: 'BLR',
      arr_terminal: 'T2',
      arr_time_utc: f6Arr.utc,
      arr_time_ts: f6Arr.ts,
      duration: 170,
      reg_number: 'VT-RTU',
      aircraft_icao: 'A20N',
    },
  ];
}

export function getDemoFlightsForRoute(fromIata, toIata, dateStr) {
  const exact = getDemoFlights(dateStr).filter(
    (f) => f.dep_iata === fromIata && f.arr_iata === toIata
  );
  if (exact.length > 0) return exact;

  const t1Dep = makeUtcFields(dateStr, '09:20');
  const t1Arr = makeUtcFields(dateStr, '11:25');
  const t2Dep = makeUtcFields(dateStr, '15:40');
  const t2DepEst = makeUtcFields(dateStr, '16:05');
  const t2Arr = makeUtcFields(dateStr, '17:50');
  const t2ArrEst = makeUtcFields(dateStr, '18:15');
  const t3Dep = makeUtcFields(dateStr, '20:10');
  const t3Arr = makeUtcFields(dateStr, '22:15');

  return [
    {
      flight_iata: '6E412',
      flight_number: '412',
      airline_iata: '6E',
      airline_name: 'IndiGo',
      status: 'scheduled',
      delayed: 0,
      dep_iata: fromIata,
      dep_terminal: 'T1',
      dep_gate: '09',
      dep_time_utc: t1Dep.utc,
      dep_time_ts: t1Dep.ts,
      arr_iata: toIata,
      arr_terminal: 'T1',
      arr_time_utc: t1Arr.utc,
      arr_time_ts: t1Arr.ts,
      duration: 125,
      reg_number: 'VT-IVB',
      aircraft_icao: 'A20N',
    },
    {
      flight_iata: 'AI508',
      flight_number: '508',
      airline_iata: 'AI',
      airline_name: 'Air India',
      status: 'scheduled',
      delayed: 25,
      dep_delayed: 25,
      arr_delayed: 25,
      dep_iata: fromIata,
      dep_terminal: 'T2',
      dep_gate: '18',
      dep_time_utc: t2Dep.utc,
      dep_time_ts: t2Dep.ts,
      dep_estimated_utc: t2DepEst.utc,
      dep_estimated_ts: t2DepEst.ts,
      arr_iata: toIata,
      arr_terminal: 'T2',
      arr_time_utc: t2Arr.utc,
      arr_time_ts: t2Arr.ts,
      arr_estimated_utc: t2ArrEst.utc,
      arr_estimated_ts: t2ArrEst.ts,
      duration: 130,
      reg_number: 'VT-IJU',
      aircraft_icao: 'A321',
    },
    {
      flight_iata: 'QP1340',
      flight_number: '1340',
      airline_iata: 'QP',
      airline_name: 'Akasa Air',
      status: 'scheduled',
      delayed: 0,
      dep_iata: fromIata,
      dep_terminal: 'T1',
      dep_time_utc: t3Dep.utc,
      dep_time_ts: t3Dep.ts,
      arr_iata: toIata,
      arr_terminal: 'T1',
      arr_time_utc: t3Arr.utc,
      arr_time_ts: t3Arr.ts,
      duration: 125,
      reg_number: null,
      aircraft_icao: 'B38M',
    },
  ];
}

export function getDemoAirportBoard(airportIata, type) {
  const peers = ['DEL', 'BOM', 'BLR', 'MAA', 'CCU', 'GOX'].filter((c) => c !== airportIata);
  const specs = [
    { num: '6E401', airline: '6E', offset: -20, status: 'landed', delay: 0, gate: '12', term: 'T1' },
    { num: 'AI840', airline: 'AI', offset: 25, status: 'boarding', delay: 0, gate: '24', term: 'T2' },
    { num: 'QP1205', airline: 'QP', offset: 45, status: 'active', delay: 0, gate: '06', term: 'T1' },
    { num: '6E6112', airline: '6E', offset: 95, status: 'scheduled', delay: 25, gate: '15', term: 'T1' },
    { num: 'SG472', airline: 'SG', offset: 150, status: 'cancelled', delay: 0, gate: null, term: 'T1' },
    { num: 'AI519', airline: 'AI', offset: 260, status: 'scheduled', delay: 0, gate: '19', term: 'T2' },
    { num: 'UK874', airline: 'UK', offset: 420, status: 'scheduled', delay: 15, gate: '22', term: 'T2' },
    { num: 'EK527', airline: 'EK', offset: 780, status: 'scheduled', delay: 0, gate: '03', term: 'T3' },
  ];

  return specs.map((s, idx) => {
    const peer = peers[idx % peers.length];
    const depIata = type === 'departures' ? airportIata : peer;
    const arrIata = type === 'departures' ? peer : airportIata;
    const mainTime = makeOffsetFields(s.offset);
    const otherTime = makeOffsetFields(type === 'departures' ? s.offset + 125 : s.offset - 125);
    const estTime = s.delay > 0 ? makeOffsetFields(s.offset + s.delay) : null;

    return {
      flight_iata: s.num,
      flight_number: s.num.slice(2),
      airline_iata: s.airline,
      status: s.status,
      delayed: s.delay,
      dep_delayed: s.delay,
      arr_delayed: s.delay,
      dep_iata: depIata,
      dep_terminal: s.term,
      dep_gate: type === 'departures' ? s.gate : null,
      dep_time_utc: type === 'departures' ? mainTime.utc : otherTime.utc,
      dep_time_ts: type === 'departures' ? mainTime.ts : otherTime.ts,
      dep_estimated_utc: type === 'departures' && estTime ? estTime.utc : undefined,
      dep_estimated_ts: type === 'departures' && estTime ? estTime.ts : undefined,
      dep_actual_utc: s.status === 'active' || s.status === 'landed' ? mainTime.utc : undefined,
      arr_iata: arrIata,
      arr_terminal: s.term,
      arr_gate: type === 'arrivals' ? s.gate : null,
      arr_time_utc: type === 'arrivals' ? mainTime.utc : otherTime.utc,
      arr_time_ts: type === 'arrivals' ? mainTime.ts : otherTime.ts,
      arr_estimated_utc: type === 'arrivals' && estTime ? estTime.utc : undefined,
      arr_estimated_ts: type === 'arrivals' && estTime ? estTime.ts : undefined,
      arr_actual_utc: s.status === 'landed' ? mainTime.utc : undefined,
      duration: 125,
    };
  });
}

export function getDemoInboundFlight(reg, airportIata, dateStr) {
  if (reg === 'VT-IJU') {
    const arr = makeUtcFields(dateStr, '13:25');
    const arrEst = makeUtcFields(dateStr, '13:55');
    return {
      flight_iata: '6E6142',
      airline_iata: '6E',
      airline_name: 'IndiGo',
      dep_iata: airportIata === 'BLR' ? 'HYD' : 'BLR',
      arr_iata: airportIata,
      status: 'en-route',
      delayed: 30,
      arr_delayed: 30,
      arr_time_utc: arr.utc,
      arr_time_ts: arr.ts,
      arr_estimated_utc: arrEst.utc,
      arr_estimated_ts: arrEst.ts,
      reg_number: 'VT-IJU',
    };
  }
  return null;
}
