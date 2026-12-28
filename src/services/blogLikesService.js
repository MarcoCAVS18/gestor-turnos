// src/services/blogLikesService.js
// Likes on blog articles, through the blogLikes Cloud Function. Readers have
// no account: a random id kept in this browser stands for the visitor.

import { FUNCTIONS_URL } from './firebase';

const VISITOR_KEY = 'orary_blog_visitor';
const LIKED_KEY = 'orary_blog_liked';
const ENDPOINT = `${FUNCTIONS_URL}/blogLikes`;

// Storage throws in some private modes: likes then last until the page closes
const memory = {};
const read = (key) => {
  try { return localStorage.getItem(key) ?? memory[key] ?? null; } catch { return memory[key] ?? null; }
};
const write = (key, value) => {
  memory[key] = value;
  try { localStorage.setItem(key, value); } catch { /* kept in memory */ }
};

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

const visitorId = () => {
  let id = read(VISITOR_KEY);
  if (!id) {
    id = newId();
    write(VISITOR_KEY, id);
  }
  return id;
};

const likedSlugs = () => {
  try {
    const list = JSON.parse(read(LIKED_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

export const hasLiked = (slug) => likedSlugs().includes(slug);

const parse = async (response) => {
  if (!response.ok) throw new Error(`blogLikes ${response.status}`);
  return (await response.json()).count;
};

/** @returns {Promise<number>} public like count of an article */
export const fetchLikes = async (slug) => parse(await fetch(`${ENDPOINT}?slug=${encodeURIComponent(slug)}`));

/** @returns {Promise<number>} the count after the change */
export const sendLike = async (slug, liked) => {
  const count = await parse(await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug, visitorId: visitorId(), liked }),
  }));
  const others = likedSlugs().filter((s) => s !== slug);
  write(LIKED_KEY, JSON.stringify(liked ? [...others, slug] : others));
  return count;
};
