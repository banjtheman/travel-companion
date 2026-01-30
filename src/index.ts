/**
 * OpenClaw Travel Companion Skill
 * AI Travel Assistant with real-time browser integrations
 */

import { skill } from 'openclaw';
import { searchFlights, searchHotels, FlightSearchParams, HotelSearchParams } from './integrations/expedia';
import { searchPlaces, getDirections, searchRestaurants, searchAttractions } from './integrations/maps';
import { searchInstagramLocation, getPopularSpots } from './integrations/instagram';
import { browser } from './integrations/browser';

export interface TripPlan {
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  interests: string[];
  flights?: any[];
  hotels?: any[];
  activities?: any[];
  weather?: any;
}

let currentTrip: TripPlan | null = null;

/**
 * Plan a new trip
 */
skill.command('plan', async (ctx) => {
  const { destination, dates, budget } = ctx.params;

  if (!destination) {
    return ctx.reply('🌍 Let me help you plan a trip! Where do you want to go?');
  }

  currentTrip = {
    destination,
    startDate: dates?.split(',')[0] || '',
    endDate: dates?.split(',')[1] || '',
    budget: budget ? parseFloat(budget) : 1000,
    interests: []
  };

  await ctx.reply(`✈️ Planning your trip to **${destination}**...`);

  // Search for flights if dates provided
  if (currentTrip.startDate && currentTrip.endDate) {
    await ctx.reply('🔍 Searching flights...');
    try {
      const flights = await searchFlights({
        from: 'NYC',
        to: destination,
        departureDate: currentTrip.startDate,
        returnDate: currentTrip.endDate
      });
      currentTrip.flights = flights;
      await ctx.reply(`Found ${flights.length} flight options!`);
    } catch (e) {
      await ctx.reply('Could not search flights - check Expedia manually');
    }
  }

  // Search for popular spots on Instagram
  await ctx.reply('📸 Checking Instagram for popular spots...');
  try {
    const spots = await getPopularSpots(destination);
    currentTrip.activities = spots;
    await ctx.reply(`Found ${spots.length} popular spots to explore!`);
  } catch (e) {
    await ctx.reply('Could not load Instagram spots');
  }

  await ctx.reply(`✅ Trip to **${destination}** initialized! Use 'flights', 'hotels', or 'explore' to search.`);
});

/**
 * Search for flights
 */
skill.command('flights', async (ctx) => {
  const { from, to, dates } = ctx.params;

  if (!currentTrip && !to) {
    return ctx.reply('❌ No trip planned. Use "plan [destination]" first, or "flights [from] [to] [dates]"');
  }

  const params: FlightSearchParams = {
    from: from || 'NYC',
    to: to || currentTrip?.destination || '',
    departureDate: dates?.split(',')[0] || new Date().toISOString().split('T')[0],
    returnDate: dates?.split(',')[1] || ''
  };

  await ctx.reply(`🔍 Searching flights from ${params.from} to ${params.to}...`);

  try {
    const flights = await searchFlights(params);
    currentTrip.flights = flights;

    let response = `✈️ **Flight Options:**\n\n`;
    flights.slice(0, 5).forEach((f, i) => {
      response += `${i + 1}. ${f.airline} ${f.flightNumber} - $${f.price}\n`;
      response += `   ${f.departure.time} → ${f.arrival.time} (${f.duration})\n\n`;
    });

    response += `[Book on Expedia](${flights[0]?.bookingLink || 'https://expedia.com'})`;
    await ctx.reply(response);
  } catch (e) {
    await ctx.reply('❌ Error searching flights. Try navigating to Expedia directly.');
  }
});

/**
 * Search for hotels
 */
skill.command('hotels', async (ctx) => {
  const { destination, dates, guests } = ctx.params;

  if (!currentTrip && !destination) {
    return ctx.reply('❌ No trip planned. Use "plan [destination]" first, or "hotels [destination] [dates]"');
  }

  const dest = destination || currentTrip?.destination;
  const checkIn = dates?.split(',')[0] || currentTrip?.startDate || new Date().toISOString().split('T')[0];
  const checkOut = dates?.split(',')[1] || currentTrip?.endDate || checkIn;

  await ctx.reply(`🏨 Searching hotels in ${dest}...`);

  try {
    const hotels = await searchHotels({
      destination: dest,
      checkIn,
      checkOut,
      guests: parseInt(guests) || 2
    });

    currentTrip.hotels = hotels;

    let response = `🏨 **Hotel Options in ${dest}:**\n\n`;
    hotels.slice(0, 5).forEach((h, i) => {
      response += `${i + 1}. ${h.name} - $${h.pricePerNight}/night\n`;
      if (h.rating) response += `   ⭐ ${h.rating} stars\n`;
      response += `\n`;
    });

    response += `[Search on Expedia](${hotels[0]?.bookingLink || 'https://expedia.com'})`;
    await ctx.reply(response);
  } catch (e) {
    await ctx.reply('❌ Error searching hotels.');
  }
});

/**
 * Explore destination (Instagram + Maps)
 */
skill.command('explore', async (ctx) => {
  const { destination } = ctx.params;
  const dest = destination || currentTrip?.destination;

  if (!dest) {
    return ctx.reply('❌ Where do you want to explore? Usage: explore [destination]');
  }

  await ctx.reply(`📸 Exploring **${dest}**...`);

  // Search Instagram
  await ctx.reply('Checking Instagram for popular spots...');
  const spots = await getPopularSpots(dest);

  // Search attractions on Maps
  await ctx.reply('Finding top attractions on Google Maps...');
  const attractions = await searchAttractions(dest);

  let response = `🌟 **Things to Do in ${dest}:**\n\n`;

  response += `**📸 Instagram Hotspots:**\n`;
  spots.forEach((s, i) => {
    response += `${i + 1}. ${s.name}\n`;
  });

  response += `\n**🗺️ Top Attractions:**\n`;
  attractions.slice(0, 5).forEach((a, i) => {
    response += `${i + 1}. ${a.name} - ${a.category}\n`;
  });

  await ctx.reply(response);
});

/**
 * Check weather at destination
 */
skill.command('weather', async (ctx) => {
  const { destination } = ctx.params;
  const dest = destination || currentTrip?.destination;

  if (!dest) {
    return ctx.reply('❌ Where? Usage: weather [destination]');
  }

  await ctx.reply(`🌤️ Checking weather in ${dest}...`);

  // Open weather.com
  await browser({
    action: 'navigate',
    targetUrl: `https://weather.com/weather/today/l/${encodeURIComponent(dest)}`
  });

  await browser({
    action: 'act',
    request: { kind: 'wait', timeMs: 2000 }
  });

  await ctx.reply(`✅ Weather for **${dest}** loaded. Check your browser for details!`);
});

/**
 * Get directions
 */
skill.command('directions', async (ctx) => {
  const { from, to } = ctx.params;

  if (!from || !to) {
    return ctx.reply('📍 Usage: directions [from] [to]');
  }

  await ctx.reply(`🗺️ Getting directions from ${from} to ${to}...`);

  const directions = await getDirections({
    origin: from,
    destination: to
  });

  await ctx.reply(`**Route:** ${directions.route}\n**Duration:** ${directions.duration}\n**Distance:** ${directions.distance}\n\n[Open in Google Maps](https://www.google.com/maps/dir/${encodeURIComponent(from)}/${encodeURIComponent(to)})`);
});

/**
 * Show current itinerary
 */
skill.command('itinerary', async (ctx) => {
  if (!currentTrip) {
    return ctx.reply('📋 No trip planned yet. Use "plan [destination]" to start!');
  }

  let response = `📋 **Current Trip:**\n\n`;
  response += `✈️ **Destination:** ${currentTrip.destination}\n`;
  response += `📅 **Dates:** ${currentTrip.startDate} → ${currentTrip.endDate}\n`;
  response += `💰 **Budget:** $${currentTrip.budget}\n`;

  if (currentTrip.flights?.length) {
    response += `\n✈️ **Flights:** ${currentTrip.flights.length} options found`;
  }
  if (currentTrip.hotels?.length) {
    response += `\n🏨 **Hotels:** ${currentTrip.hotels.length} options found`;
  }
  if (currentTrip.activities?.length) {
    response += `\n🌟 **Activities:** ${currentTrip.activities.length} spots identified`;
  }

  await ctx.reply(response);
});

/**
 * Help command
 */
skill.command('help', async (ctx) => {
  const helpText = `
🤖 **Travel Companion Commands:**

✈️ **Plan & Search**
- \`plan [destination] [dates] [budget]\` - Start planning a trip
- \`flights [from] [to] [dates]\` - Search flights
- \`hotels [destination] [dates]\` - Search hotels

🗺️ **Explore**
- \`explore [destination]\` - Find popular spots & attractions
- \`directions [from] [to]\` - Get directions

🌤️ **Info**
- \`weather [destination]\` - Check weather
- \`itinerary\` - View current trip

💬 Just chat naturally and I'll help!
`;

  await ctx.reply(helpText);
});

// Default handler for natural chat
skill.onMessage(async (ctx) => {
  const message = ctx.message.toLowerCase();

  // Detect trip planning intent
  if (message.includes('plan') || message.includes('trip') || message.includes('travel')) {
    return ctx.reply('🌍 I can help you plan a trip! Just tell me:\n- Where do you want to go?\n- When?\n- What\'s your budget?\n\nTry: `plan tokyo 2025-06-01,2025-06-08 $2000`');
  }

  // Detect flight search
  if (message.includes('flight') || message.includes('fly') || message.includes('plane')) {
    return ctx.reply('✈️ Looking for flights? Try: `flights NYC to Tokyo 2025-06-01,2025-06-08`');
  }

  // Detect hotel search
  if (message.includes('hotel') || message.includes('stay') || message.includes('accommodation')) {
    return ctx.reply('🏨 Need a hotel? Try: `hotels in Barcelona next weekend`');
  }

  // Detect weather
  if (message.includes('weather') || message.includes('forecast')) {
    return ctx.reply('🌤️ Want a weather check? Try: `weather in paris next week`');
  }

  // Detect exploration
  if (message.includes('explore') || message.includes('things to do') || message.includes('popular')) {
    return ctx.reply('📸 Want to discover cool spots? Try: `explore in Bali` or `what\'s popular in Tokyo`');
  }

  // Default response
  await ctx.reply(`🤔 I'm your travel assistant! I can help you:\n\n✈️ Plan trips & search flights\n🏨 Find hotels\n📸 Discover popular spots\n🌤️ Check weather\n\nWhat are you thinking?`);
});

export default skill;
