// Commercial airports (Indian & global hubs) for fast client-side autocomplete,
// plus airline prefixes for intelligent flight number suggestions.

export const AIRPORTS = [
  { iata: 'HYD', city: 'Hyderabad', country: 'India', name: 'Rajiv Gandhi International Airport', aliases: 'shamshabad telangana' },
  { iata: 'DEL', city: 'New Delhi', country: 'India', name: 'Indira Gandhi International Airport', aliases: 'delhi dilli igi' },
  { iata: 'BOM', city: 'Mumbai', country: 'India', name: 'Chhatrapati Shivaji Maharaj International Airport', aliases: 'bombay' },
  { iata: 'BLR', city: 'Bengaluru', country: 'India', name: 'Kempegowda International Airport', aliases: 'bangalore' },
  { iata: 'MAA', city: 'Chennai', country: 'India', name: 'Chennai International Airport', aliases: 'madras' },
  { iata: 'CCU', city: 'Kolkata', country: 'India', name: 'Netaji Subhas Chandra Bose International Airport', aliases: 'calcutta dum dum' },
  { iata: 'AMD', city: 'Ahmedabad', country: 'India', name: 'Sardar Vallabhbhai Patel International Airport', aliases: 'amdavad' },
  { iata: 'PNQ', city: 'Pune', country: 'India', name: 'Pune International Airport', aliases: 'lohegaon' },
  { iata: 'GOI', city: 'Goa (Dabolim)', country: 'India', name: 'Dabolim Airport', aliases: 'goa south' },
  { iata: 'GOX', city: 'Goa (Mopa)', country: 'India', name: 'Manohar International Airport', aliases: 'goa north mopa' },
  { iata: 'COK', city: 'Kochi', country: 'India', name: 'Cochin International Airport', aliases: 'cochin nedumbassery' },
  { iata: 'JAI', city: 'Jaipur', country: 'India', name: 'Jaipur International Airport', aliases: 'sanganer' },
  { iata: 'LKO', city: 'Lucknow', country: 'India', name: 'Chaudhary Charan Singh International Airport', aliases: 'amausi' },
  { iata: 'PAT', city: 'Patna', country: 'India', name: 'Jay Prakash Narayan International Airport', aliases: '' },
  { iata: 'GAU', city: 'Guwahati', country: 'India', name: 'Lokpriya Gopinath Bordoloi International Airport', aliases: 'assam' },
  { iata: 'BBI', city: 'Bhubaneswar', country: 'India', name: 'Biju Patnaik International Airport', aliases: 'odisha' },
  { iata: 'TRV', city: 'Thiruvananthapuram', country: 'India', name: 'Thiruvananthapuram International Airport', aliases: 'trivandrum' },
  { iata: 'IXC', city: 'Chandigarh', country: 'India', name: 'Shaheed Bhagat Singh International Airport', aliases: 'mohali' },
  { iata: 'VNS', city: 'Varanasi', country: 'India', name: 'Lal Bahadur Shastri International Airport', aliases: 'banaras' },
  { iata: 'SXR', city: 'Srinagar', country: 'India', name: 'Sheikh ul-Alam International Airport', aliases: 'kashmir' },
  { iata: 'IXB', city: 'Bagdogra', country: 'India', name: 'Bagdogra International Airport', aliases: 'siliguri darjeeling' },
  { iata: 'IDR', city: 'Indore', country: 'India', name: 'Devi Ahilya Bai Holkar Airport', aliases: '' },
  { iata: 'NAG', city: 'Nagpur', country: 'India', name: 'Dr. Babasaheb Ambedkar International Airport', aliases: '' },
  { iata: 'CJB', city: 'Coimbatore', country: 'India', name: 'Coimbatore International Airport', aliases: '' },
  { iata: 'VTZ', city: 'Visakhapatnam', country: 'India', name: 'Visakhapatnam International Airport', aliases: 'vizag' },
  { iata: 'VGA', city: 'Vijayawada', country: 'India', name: 'Vijayawada International Airport', aliases: 'gannavaram' },
  { iata: 'TIR', city: 'Tirupati', country: 'India', name: 'Tirupati International Airport', aliases: '' },
  { iata: 'ATQ', city: 'Amritsar', country: 'India', name: 'Sri Guru Ram Dass Jee International Airport', aliases: '' },
  { iata: 'IXE', city: 'Mangaluru', country: 'India', name: 'Mangaluru International Airport', aliases: 'mangalore' },
  { iata: 'CCJ', city: 'Kozhikode', country: 'India', name: 'Calicut International Airport', aliases: 'calicut' },
  { iata: 'IXM', city: 'Madurai', country: 'India', name: 'Madurai Airport', aliases: '' },
  { iata: 'TRZ', city: 'Tiruchirappalli', country: 'India', name: 'Tiruchirappalli International Airport', aliases: 'trichy' },
  { iata: 'UDR', city: 'Udaipur', country: 'India', name: 'Maharana Pratap Airport', aliases: '' },
  { iata: 'JDH', city: 'Jodhpur', country: 'India', name: 'Jodhpur Airport', aliases: '' },
  { iata: 'IXR', city: 'Ranchi', country: 'India', name: 'Birsa Munda Airport', aliases: '' },
  { iata: 'RPR', city: 'Raipur', country: 'India', name: 'Swami Vivekananda Airport', aliases: '' },
  { iata: 'BHO', city: 'Bhopal', country: 'India', name: 'Raja Bhoj Airport', aliases: '' },
  { iata: 'STV', city: 'Surat', country: 'India', name: 'Surat Airport', aliases: '' },
  { iata: 'BDQ', city: 'Vadodara', country: 'India', name: 'Vadodara Airport', aliases: 'baroda' },
  { iata: 'DED', city: 'Dehradun', country: 'India', name: 'Jolly Grant Airport', aliases: '' },
  { iata: 'IXL', city: 'Leh', country: 'India', name: 'Kushok Bakula Rimpochee Airport', aliases: 'ladakh' },
  { iata: 'IXZ', city: 'Port Blair', country: 'India', name: 'Veer Savarkar International Airport', aliases: 'andaman' },
  { iata: 'DXB', city: 'Dubai', country: 'UAE', name: 'Dubai International Airport', aliases: 'uae' },
  { iata: 'AUH', city: 'Abu Dhabi', country: 'UAE', name: 'Zayed International Airport', aliases: 'uae' },
  { iata: 'DOH', city: 'Doha', country: 'Qatar', name: 'Hamad International Airport', aliases: 'qatar' },
  { iata: 'SIN', city: 'Singapore', country: 'Singapore', name: 'Singapore Changi Airport', aliases: 'changi' },
  { iata: 'BKK', city: 'Bangkok', country: 'Thailand', name: 'Suvarnabhumi Airport', aliases: 'thailand' },
  { iata: 'KUL', city: 'Kuala Lumpur', country: 'Malaysia', name: 'Kuala Lumpur International Airport', aliases: 'malaysia' },
  { iata: 'LHR', city: 'London', country: 'United Kingdom', name: 'Heathrow Airport', aliases: 'uk london' },
  { iata: 'FRA', city: 'Frankfurt', country: 'Germany', name: 'Frankfurt Airport', aliases: 'germany' },
  { iata: 'JFK', city: 'New York', country: 'United States', name: 'John F. Kennedy International Airport', aliases: 'nyc usa' },
  { iata: 'SFO', city: 'San Francisco', country: 'United States', name: 'San Francisco International Airport', aliases: 'california usa' },
];

export const AIRLINE_PREFIXES = [
  { code: 'AI', name: 'Air India', example: 'AI840' },
  { code: '6E', name: 'IndiGo', example: '6E409' },
  { code: 'QP', name: 'Akasa Air', example: 'QP1205' },
  { code: 'IX', name: 'Air India Express', example: 'IX108' },
  { code: 'SG', name: 'SpiceJet', example: 'SG8169' },
  { code: 'UK', name: 'Vistara', example: 'UK874' },
  { code: 'EK', name: 'Emirates', example: 'EK527' },
  { code: 'QR', name: 'Qatar Airways', example: 'QR501' },
  { code: 'SQ', name: 'Singapore Airlines', example: 'SQ523' },
  { code: 'EY', name: 'Etihad Airways', example: 'EY274' },
  { code: 'BA', name: 'British Airways', example: 'BA277' },
  { code: 'LH', name: 'Lufthansa', example: 'LH753' },
];

/**
 * Filter airports by IATA code, city, airport name, or alias, ranking exact IATA matches first.
 */
export function filterAirports(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return AIRPORTS.slice(0, 8);

  const scored = [];
  for (const airport of AIRPORTS) {
    const iataLower = airport.iata.toLowerCase();
    const cityLower = airport.city.toLowerCase();
    const haystack = `${iataLower} ${cityLower} ${airport.name} ${airport.aliases} ${airport.country}`.toLowerCase();
    if (!haystack.includes(q)) continue;

    let score = 3;
    if (iataLower === q) score = 0;
    else if (iataLower.startsWith(q) || cityLower.startsWith(q)) score = 1;
    else if (cityLower.includes(q)) score = 2;

    scored.push({ airport, score });
  }

  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, 10).map((s) => s.airport);
}
