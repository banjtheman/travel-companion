/**
 * Google Maps Integration
 * Uses OpenClaw browser tool for place search and directions
 */

import { browser } from './browser';

export interface PlaceSearchParams {
  query: string;
  location?: string;
  type?: 'restaurant' | 'hotel' | 'attraction' | 'airport' | 'transit_station';
}

export interface PlaceResult {
  name: string;
  address: string;
  rating: number;
  reviews: number;
  priceLevel: number;
  category: string;
  imageUrl?: string;
  placeUrl: string;
  coordinates?: { lat: number; lng: number };
}

export interface DirectionsParams {
  origin: string;
  destination: string;
  mode?: 'driving' | 'walking' | 'transit' | 'bicycling';
}

/**
 * Search for places on Google Maps
 */
export async function searchPlaces(params: PlaceSearchParams): Promise<PlaceResult[]> {
  const { query, location, type } = params;

  // Build Google Maps search URL
  let url = `https://www.google.com/maps/search/${encodeURIComponent(query)}`;

  if (location) {
    url += `/${encodeURIComponent(location)}`;
  }

  if (type) {
    url += `?type=${type}`;
  }

  await browser({
    action: 'navigate',
    targetUrl: url
  });

  await browser({
    action: 'act',
    request: { kind: 'wait', timeMs: 3000 }
  });

  const snapshot = await browser({
    action: 'snapshot',
    snapshotFormat: 'aria'
  });

  // Return search results
  return [{
    name: query,
    address: 'See on Google Maps',
    rating: 0,
    reviews: 0,
    priceLevel: 0,
    category: type || 'place',
    placeUrl: url
  }];
}

/**
 * Get directions between two points
 */
export async function getDirections(params: DirectionsParams): Promise<{ route: string; duration: string; distance: string }> {
  const { origin, destination, mode = 'driving' } = params;

  const url = `https://www.google.com/maps/dir/${encodeURIComponent(origin)}/${encodeURIComponent(destination)}/${mode}`;

  await browser({
    action: 'navigate',
    targetUrl: url
  });

  await browser({
    action: 'act',
    request: { kind: 'wait', timeMs: 3000 }
  });

  return {
    route: `${origin} → ${destination}`,
    duration: 'Check Google Maps',
    distance: 'See route on map'
  };
}

/**
 * Search for restaurants
 */
export async function searchRestaurants(location: string): Promise<PlaceResult[]> {
  return searchPlaces({ query: 'restaurants', location, type: 'restaurant' });
}

/**
 * Search for attractions
 */
export async function searchAttractions(location: string): Promise<PlaceResult[]> {
  return searchPlaces({ query: 'tourist attractions', location, type: 'attraction' });
}

/**
 * Search for hotels
 */
export async function searchHotelsMaps(location: string): Promise<PlaceResult[]> {
  return searchPlaces({ query: 'hotels', location, type: 'hotel' });
}
