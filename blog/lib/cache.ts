// Cache-Control values for the public API. A briefing that exists may be cached; a "not found"
// must not be, or a briefing published a minute later stays missing for clients and shared caches.
// Kept free of imports so the policy can be tested on its own.
export const CACHE_HIT = 'public, max-age=600, s-maxage=86400, stale-while-revalidate=604800';
export const CACHE_NOT_FOUND = 'no-store';
