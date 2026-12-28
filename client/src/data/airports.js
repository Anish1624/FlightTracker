// Indian commercial airports + popular international hubs.
// Autocomplete matches against city, airport name, IATA code, and common aliases.

export const AIRPORTS = [
  { iata: 'DEL', city: 'New Delhi', name: 'Indira Gandhi International Airport', aliases: 'delhi dilli igi' },
  { iata: 'BOM', city: 'Mumbai', name: 'Chhatrapati Shivaji Maharaj International Airport', aliases: 'bombay' },
  { iata: 'BLR', city: 'Bengaluru', name: 'Kempegowda International Airport', aliases: 'bangalore' },
  { iata: 'HYD', city: 'Hyderabad', name: 'Rajiv Gandhi International Airport', aliases: 'shamshabad' },
  { iata: 'MAA', city: 'Chennai', name: 'Chennai International Airport', aliases: 'madras' },
  { iata: 'CCU', city: 'Kolkata', name: 'Netaji Subhas Chandra Bose International Airport', aliases: 'calcutta dum dum' },
  { iata: 'AMD', city: 'Ahmedabad', name: 'Sardar Vallabhbhai Patel International Airport', aliases: 'amdavad' },
  { iata: 'PNQ', city: 'Pune', name: 'Pune International Airport', aliases: 'lohegaon' },
  { iata: 'GOI', city: 'Goa (Dabolim)', name: 'Dabolim Airport', aliases: 'goa south' },
  { iata: 'GOX', city: 'Goa (Mopa)', name: 'Manohar International Airport', aliases: 'goa north mopa' },
  { iata: 'COK', city: 'Kochi', name: 'Cochin International Airport', aliases: 'cochin nedumbassery' },
  { iata: 'JAI', city: 'Jaipur', name: 'Jaipur International Airport', aliases: 'sanganer' },
  { iata: 'LKO', city: 'Lucknow', name: 'Chaudhary Charan Singh International Airport', aliases: 'amausi' },
  { iata: 'PAT', city: 'Patna', name: 'Jay Prakash Narayan International Airport', aliases: '' },
  { iata: 'GAU', city: 'Guwahati', name: 'Lokpriya Gopinath Bordoloi International Airport', aliases: 'assam' },
  { iata: 'BBI', city: 'Bhubaneswar', name: 'Biju Patnaik International Airport', aliases: 'odisha' },
  { iata: 'TRV', city: 'Thiruvananthapuram', name: 'Thiruvananthapuram International Airport', aliases: 'trivandrum' },
  { iata: 'IXC', city: 'Chandigarh', name: 'Shaheed Bhagat Singh International Airport', aliases: 'mohali' },
  { iata: 'VNS', city: 'Varanasi', name: 'Lal Bahadur Shastri International Airport', aliases: 'banaras' },
  { iata: 'SXR', city: 'Srinagar', name: 'Sheikh ul-Alam International Airport', aliases: 'kashmir' },
  { iata: 'IXB', city: 'Bagdogra', name: 'Bagdogra International Airport', aliases: 'siliguri darjeeling' },
  { iata: 'IDR', city: 'Indore', name: 'Devi Ahilya Bai Holkar Airport', aliases: '' },
  { iata: 'NAG', city: 'Nagpur', name: 'Dr. Babasaheb Ambedkar International Airport', aliases: '' },
  { iata: 'CJB', city: 'Coimbatore', name: 'Coimbatore International Airport', aliases: '' },
  { iata: 'VTZ', city: 'Visakhapatnam', name: 'Visakhapatnam International Airport', aliases: 'vizag' },
  { iata: 'VGA', city: 'Vijayawada', name: 'Vijayawada International Airport', aliases: 'gannavaram' },
  { iata: 'TIR', city: 'Tirupati', name: 'Tirupati International Airport', aliases: '' },
  { iata: 'ATQ', city: 'Amritsar', name: 'Sri Guru Ram Dass Jee International Airport', aliases: '' },
  { iata: 'IXE', city: 'Mangaluru', name: 'Mangaluru International Airport', aliases: 'mangalore' },
  { iata: 'CCJ', city: 'Kozhikode', name: 'Calicut International Airport', aliases: 'calicut' },
  { iata: 'IXM', city: 'Madurai', name: 'Madurai Airport', aliases: '' },
  { iata: 'TRZ', city: 'Tiruchirappalli', name: 'Tiruchirappalli International Airport', aliases: 'trichy' },
  { iata: 'UDR', city: 'Udaipur', name: 'Maharana Pratap Airport', aliases: '' },
  { iata: 'JDH', city: 'Jodhpur', name: 'Jodhpur Airport', aliases: '' },
  { iata: 'IXR', city: 'Ranchi', name: 'Birsa Munda Airport', aliases: '' },
  { iata: 'RPR', city: 'Raipur', name: 'Swami Vivekananda Airport', aliases: '' },
  { iata: 'BHO', city: 'Bhopal', name: 'Raja Bhoj Airport', aliases: '' },
  { iata: 'STV', city: 'Surat', name: 'Surat Airport', aliases: '' },
  { iata: 'BDQ', city: 'Vadodara', name: 'Vadodara Airport', aliases: 'baroda' },
  { iata: 'DED', city: 'Dehradun', name: 'Jolly Grant Airport', aliases: '' },
  { iata: 'IXL', city: 'Leh', name: 'Kushok Bakula Rimpochee Airport', aliases: 'ladakh' },
  { iata: 'IXZ', city: 'Port Blair', name: 'Veer Savarkar International Airport', aliases: 'andaman' },
  { iata: 'DXB', city: 'Dubai', name: 'Dubai International Airport', aliases: 'uae' },
  { iata: 'AUH', city: 'Abu Dhabi', name: 'Zayed International Airport', aliases: 'uae' },
  { iata: 'DOH', city: 'Doha', name: 'Hamad International Airport', aliases: 'qatar' },
  { iata: 'SIN', city: 'Singapore', name: 'Singapore Changi Airport', aliases: '' },
  { iata: 'BKK', city: 'Bangkok', name: 'Suvarnabhumi Airport', aliases: 'thailand' },
  { iata: 'LHR', city: 'London', name: 'Heathrow Airport', aliases: 'uk' },
];

/**
 * Filter airports by city, airport name, IATA code, or alias.
 */
export function filterAirports(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return AIRPORTS.slice(0, 8);

  return AIRPORTS.filter((a) => {
    const haystack = `${a.iata} ${a.city} ${a.name} ${a.aliases}`.toLowerCase();
    return haystack.includes(q);
  }).slice(0, 10);
}
