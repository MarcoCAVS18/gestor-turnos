// functions/blogLikes.js
// Likes on blog articles. Readers have no account, so a like belongs to a
// random id kept in their browser. Counters live in blog_likes/{slug}, and
// each visitor's like in blog_likes/{slug}/visitors/{hash}, both closed to
// clients by the Firestore rules.

const crypto = require('crypto');

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const VISITOR = /^[A-Za-z0-9-]{16,64}$/;

const hash = (value) => crypto.createHash('sha256').update(value).digest('hex').slice(0, 32);

const isValidSlug = (slug) => typeof slug === 'string' && slug.length <= 90 && SLUG.test(slug);

/** Checked body of a like request, or null. */
const parseLike = (body) => {
  const { slug, visitorId, liked } = body || {};
  if (!isValidSlug(slug) || typeof liked !== 'boolean') return null;
  if (typeof visitorId !== 'string' || !VISITOR.test(visitorId)) return null;
  return { slug, visitorId, liked };
};

/**
 * The caller's IP, for rate limiting. Google sets x-appengine-user-ip itself;
 * the first entries of x-forwarded-for can be forged, the last one can't.
 */
const clientIp = (req) => {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  return String(req.headers['x-appengine-user-ip'] || forwarded.pop() || req.ip || 'unknown');
};

const getLikes = async (db, slug) => {
  const snap = await db.collection('blog_likes').doc(slug).get();
  return snap.get('count') || 0;
};

/** Sets or removes one visitor's like. Repeating it changes nothing. */
const setLike = (db, { slug, visitorId, liked }) => {
  const postRef = db.collection('blog_likes').doc(slug);
  const visitorRef = postRef.collection('visitors').doc(hash(visitorId));
  return db.runTransaction(async (tx) => {
    const [post, visitor] = await tx.getAll(postRef, visitorRef);
    const count = post.get('count') || 0;
    if (visitor.exists === liked) return count;
    const next = Math.max(0, count + (liked ? 1 : -1));
    tx.set(postRef, { count: next }, { merge: true });
    if (liked) tx.set(visitorRef, { createdAt: new Date() });
    else tx.delete(visitorRef);
    return next;
  });
};

module.exports = { isValidSlug, parseLike, clientIp, hash, getLikes, setLike };
