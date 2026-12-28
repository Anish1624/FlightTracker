// Lookup tables for major Indian airports and airlines.
// AirLabs /schedules often returns IATA codes (like "DEL" or "6E") without full names,
// so these fallbacks keep the UI clean and readable.

export const INDIAN_AIRPORTS = {
  DEL: { iata: 'DEL', city: 'New Delhi', name: 'Indira Gandhi International Airport' },
  BOM: { iata: 'BOM', city: 'Mumbai', name: 'Chhatrapati Shivaji Maharaj International Airport' },
  BLR: { iata: 'BLR', city: 'Bengaluru', name: 'Kempegowda International Airport' },
  HYD: { iata: 'HYD', city: 'Hyderabad', name: 'Rajiv Gandhi International Airport' },
  MAA: { iata: 'MAA', city: 'Chennai', name: 'Chennai International Airport' },
  CCU: { iata: 'CCU', city: 'Kolkata', name: 'Netaji Subhas Chandra Bose International Airport' },
  AMD: { iata: 'AMD', city: 'Ahmedabad', name: 'Sardar Vallabhbhai Patel International Airport' },
  PNQ: { iata: 'PNQ', city: 'Pune', name: 'Pune Airport' },
  GOI: { iata: 'GOI', city: 'Goa (Dabolim)', name: 'Dabolim Airport' },
  GOX: { iata: 'GOX', city: 'Goa (Mopa)', name: 'Manohar International Airport' },
  COK: { iata: 'COK', city: 'Kochi', name: 'Cochin International Airport' },
  JAI: { iata: 'JAI', city: 'Jaipur', name: 'Jaipur International Airport' },
  LKO: { iata: 'LKO', city: 'Lucknow', name: 'Chaudhary Charan Singh International Airport' },
  PAT: { iata: 'PAT', city: 'Patna', name: 'Jay Prakash Narayan Airport' },
  GAU: { iata: 'GAU', city: 'Guwahati', name: 'Lokpriya Gopinath Bordoloi International Airport' },
  BBI: { iata: 'BBI', city: 'Bhubaneswar', name: 'Biju Patnaik International Airport' },
  TRV: { iata: 'TRV', city: 'Thiruvananthapuram', name: 'Thiruvananthapuram International Airport' },
  IXC: { iata: 'IXC', city: 'Chandigarh', name: 'Shaheed Bhagat Singh International Airport' },
  VNS: { iata: 'VNS', city: 'Varanasi', name: 'Lal Bahadur Shastri International Airport' },
  SXR: { iata: 'SXR', city: 'Srinagar', name: 'Sheikh ul-Alam International Airport' },
  IXB: { iata: 'IXB', city: 'Bagdogra', name: 'Bagdogra International Airport' },
  IDR: { iata: 'IDR', city: 'Indore', name: 'Devi Ahilya Bai Holkar Airport' },
  NAG: { iata: 'NAG', city: 'Nagpur', name: 'Dr. Babasaheb Ambedkar International Airport' },
  CJB: { iata: 'CJB', city: 'Coimbatore', name: 'Coimbatore International Airport' },
  VTZ: { iata: 'VTZ', city: 'Visakhapatnam', name: 'Visakhapatnam Airport' },
  ATQ: { iata: 'ATQ', city: 'Amritsar', name: 'Sri Guru Ram Dass Jee International Airport' },
  IXE: { iata: 'IXE', city: 'Mangaluru', name: 'Mangaluru International Airport' },
  UDR: { iata: 'UDR', city: 'Udaipur', name: 'Maharana Pratap Airport' },
  IXR: { iata: 'IXR', city: 'Ranchi', name: 'Birsa Munda Airport' },
  RPR: { iata: 'RPR', city: 'Raipur', name: 'Swami Vivekananda Airport' },
  DXB: { iata: 'DXB', city: 'Dubai', name: 'Dubai International Airport' },
  SIN: { iata: 'SIN', city: 'Singapore', name: 'Singapore Changi Airport' },
  DOH: { iata: 'DOH', city: 'Doha', name: 'Hamad International Airport' },
  LHR: { iata: 'LHR', city: 'London', name: 'Heathrow Airport' },
};

export const AIRLINE_NAMES = {
  '6E': 'IndiGo',
  AI: 'Air India',
  IX: 'Air India Express',
  QP: 'Akasa Air',
  SG: 'SpiceJet',
  UK: 'Vistara',
  S5: 'Star Air',
  '9I': 'Alliance Air',
  I7: 'IndiaOne Air',
  EK: 'Emirates',
  QR: 'Qatar Airways',
  SQ: 'Singapore Airlines',
  EY: 'Etihad Airways',
  BA: 'British Airways',
  LH: 'Lufthansa',
};

export function getAirportFallback(iata) {
  if (!iata) return null;
  return INDIAN_AIRPORTS[String(iata).toUpperCase()] || null;
}

export function getAirlineFallback(iata) {
  if (!iata) return null;
  return AIRLINE_NAMES[String(iata).toUpperCase()] || null;
}
