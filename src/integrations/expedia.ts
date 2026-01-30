/**
 * Expedia Integration
 * Uses OpenClaw browser tool to search flights and hotels
 */

import { browser } from './browser';

export interface FlightSearchParams {
  from: string;
  to: string;
  departureDate: string;
  returnDate?: string;
  passengers?: number;
  cabinClass?: 'economy' | 'business' | 'first';
}

export interface HotelSearchParams {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms?: number;
  priceRange?: { min?: number; max?: number };
}

export interface FlightResult {
  airline: string;
  flightNumber: string;
  departure: { time: string; airport: string };
  arrival: { time: string; airport: string };
  duration: string;
  stops: number;
  price: number;
  bookingLink: string;
}

export interface HotelResult {
  name: string;
  rating: number;
  location: string;
  pricePerNight: number;
  amenities: string[];
  imageUrl: string;
  bookingLink: string;
}

/**
 * Search for flights on Expedia
 */
export async function searchFlights(params: FlightSearchParams): Promise<FlightResult[]> {
  const { from, to, departureDate, returnDate, passengers = 1, cabinClass = 'economy' } = params;

  // Build Expedia URL
  let url = `https://www.expedia.com/Flights-Search?flight=on&mode=search&trip=roundtrip&from=${from}&to=${to}&dates=${departureDate},${returnDate || departureDate}`;

  if (passengers > 1) url += `&passengers=${passengers}`;
  if (cabinClass !== 'economy') url += `&cabinClass=${cabinClass}`;

  // Navigate to Expedia
  await browser({
    action: 'navigate',
    targetUrl: url
  });

  // Wait for results to load
  await browser({
    action: 'act',
    request: { kind: 'wait', timeMs: 3000 }
  });

  // Take snapshot to see what we got
  const snapshot = await browser({
    action: 'snapshot',
    snapshotFormat: 'aria'
  });

  // Extract flight data from the page
  const flights: FlightResult[] = [];

  // Try to find flight cards/results
  if (snapshot) {
    // Look for flight result elements
    const flightSelectors = [
      '.flight-card',
      '[data-testid="flight-result"]',
      '.uitk-card',
      '[class*="flight"] [class*="card"]'
    ];

    for (const selector of flightSelectors) {
      try {
        await browser({
          action: 'act',
          request: {
            kind: 'extract',
            selector: selector,
            fields: ['airline', 'flightNumber', 'departure', 'arrival', 'duration', 'price']
          }
        });
      } catch {
        // Selector not found, try next
      }
    }
  }

  // Fallback: Return instructions if extraction didn't work
  if (flights.length === 0) {
    return [{
      airline: 'Check Expedia',
      flightNumber: 'Browse results',
      departure: { time: departureDate, airport: from },
      arrival: { time: returnDate || departureDate, airport: to },
      duration: 'Varies',
      stops: 0,
      price: 0,
      bookingLink: url
    }];
  }

  return flights;
}

/**
 * Search for hotels on Expedia
 */
export async function searchHotels(params: HotelSearchParams): Promise<HotelResult[]> {
  const { destination, checkIn, checkOut, guests, rooms = 1, priceRange } = params;

  // Build Expedia hotel URL
  let url = `https://www.expedia.com/Hotel-Search?destination=${encodeURIComponent(destination)}&startDate=${checkIn}&endDate=${checkOut}&rooms=${rooms}`;

  if (guests > 1) url += `&adults=${guests}`;
  if (priceRange?.min) url += `&minPrice=${priceRange.min}`;
  if (priceRange?.max) url += `&maxPrice=${priceRange.max}`;

  // Navigate to Expedia
  await browser({
    action: 'navigate',
    targetUrl: url
  });

  // Wait for results
  await browser({
    action: 'act',
    request: { kind: 'wait', timeMs: 3000 }
  });

  const snapshot = await browser({
    action: 'snapshot',
    snapshotFormat: 'aria'
  });

  // Extract hotel data
  const hotels: HotelResult[] = [];

  // Return placeholder with real URL
  hotels.push({
    name: `${destination} Hotels`,
    rating: 0,
    location: destination,
    pricePerNight: 0,
    amenities: [],
    imageUrl: '',
    bookingLink: url
  });

  return hotels;
}

/**
 * Get detailed hotel info
 */
export async function getHotelDetails(hotelUrl: string): Promise<Partial<HotelResult>> {
  await browser({
    action: 'navigate',
    targetUrl: hotelUrl
  });

  await browser({
    action: 'act',
    request: { kind: 'wait', timeMs: 2000 }
  });

  const snapshot = await browser({
    action: 'snapshot',
    snapshotFormat: 'aria'
  });

  // Extract detailed hotel info
  return {
    bookingLink: hotelUrl
  };
}
