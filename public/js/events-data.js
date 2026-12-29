import { fetchLiveHackathons, refreshDates } from './hackathons.js';

export const feed = { list: [], meta: null, loading: true, error: '' };

export async function loadFeed() {
  feed.loading = true;
  feed.error = '';
  try {
    const data = await fetchLiveHackathons();
    feed.list = refreshDates(data.hackathons || []);
    feed.meta = data.meta || null;
  } catch (err) {
    feed.error = err.message;
  }
  feed.loading = false;
}

export const isStale = (now = Date.now()) => Boolean(feed.meta?.updatedAt) && now - new Date(feed.meta.updatedAt) > 86400000;
