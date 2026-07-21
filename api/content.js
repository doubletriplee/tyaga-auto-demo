const query = encodeURIComponent(`{
  "settings": *[_type == "siteSettings"][0]{heroKicker, heroTitle, heroAccent, heroText, address, schedule, phone, email},
  "services": *[_type == "service"] | order(order asc){title, description, order},
  "gallery": *[_type == "galleryItem"] | order(order asc){title, subtitle, order, "image": image.asset->url}
}`);

export default async function handler(_request, response) {
  try {
    const sanityResponse = await fetch(`https://r81dpvyu.api.sanity.io/v2025-02-19/data/query/production?query=${query}`, { headers: { Authorization: `Bearer ${process.env.SANITY_API_TOKEN}` } });
    if (!sanityResponse.ok) throw new Error('Sanity request failed');
    response.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return response.status(200).json((await sanityResponse.json()).result);
  } catch (error) {
    console.error('Sanity content request failed:', error.message);
    return response.status(502).json({ error: 'Content is temporarily unavailable.' });
  }
}
