// Tells the page which country a visitor is in, so it can show that market's prices.
// Vercel adds the country header at the edge; nothing is stored or logged here.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vary', 'x-vercel-ip-country');
  const country = String(req.headers['x-vercel-ip-country'] || '').slice(0, 2).toUpperCase() || null;
  res.status(200).json({ country });
}
