// Serving only static assets. Product briefs and trackers stay in the visitor's browser.
export default { async fetch(request, env) {
  const url = new URL(request.url);
  if(url.pathname.startsWith('/api/')) return new Response('Use the contact page.',{status:410,headers:{'Cache-Control':'no-store'}});
  return env.ASSETS.fetch(request);
}};
