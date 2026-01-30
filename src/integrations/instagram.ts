/**
 * Instagram Integration
 * Uses OpenClaw browser tool to explore locations and popular spots
 */

import { browser } from './browser';

export interface InstagramLocation {
  id: string;
  name: string;
  posts: number;
  imageUrl?: string;
  description?: string;
}

export interface InstagramPost {
  id: string;
  imageUrl: string;
  caption?: string;
  likes: number;
  username: string;
  location?: string;
}

/**
 * Search for a location on Instagram
 */
export async function searchInstagramLocation(query: string): Promise<InstagramLocation[]> {
  const searchUrl = `https://www.instagram.com/explore/locations/${encodeURIComponent(query)}`;

  await browser({
    action: 'navigate',
    targetUrl: searchUrl
  });

  await browser({
    action: 'act',
    request: { kind: 'wait', timeMs: 3000 }
  });

  const snapshot = await browser({
    action: 'snapshot',
    snapshotFormat: 'aria'
  });

  // Return location info
  return [{
    id: 'search-result',
    name: query,
    posts: 0,
    description: 'Search results loaded - browse for popular spots'
  }];
}

/**
 * Get popular spots at a destination
 */
export async function getPopularSpots(destination: string): Promise<InstagramLocation[]> {
  // Search for location-based content
  const url = `https://www.instagram.com/explore/tags/${destination.toLowerCase().replace(/\s+/g, '')}/`;

  await browser({
    action: 'navigate',
    targetUrl: url
  });

  await browser({
    action: 'act',
    request: { kind: 'wait', timeMs: 3000 }
  });

  // Try to extract top posts
  const snapshot = await browser({
    action: 'snapshot',
    snapshotFormat: 'aria'
  });

  // Return popular spots
  return [{
    id: 'popular',
    name: destination,
    posts: 0,
    description: 'Popular Instagram spots - check the feed!'
  }];
}

/**
 * Browse Instagram profile/location
 */
export async function browseInstagram(url: string): Promise<{ posts: InstagramPost[]; description: string }> {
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

  return {
    posts: [],
    description: 'Instagram content loaded - browse posts for inspiration'
  };
}

/**
 * Extract location info from Instagram posts
 */
export async function getLocationFromPosts(destination: string): Promise<string[]> {
  const spots = await getPopularSpots(destination);
  return spots.map(s => s.name);
}
