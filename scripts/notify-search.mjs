// Run explicitly after confirming production serves the new pages.
// Example: npm run notify-search -- /research /guides /retired-page
const site = new URL('https://aresyntechnologies.com/');
const key = process.env.INDEXNOW_KEY;
const paths = [...new Set(process.argv.slice(2))];
if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key)) throw Error('Set INDEXNOW_KEY when building and submitting');
if (!paths.length || paths.length > 10000) throw Error('List changed or retired paths, starting with /');
const urlList = paths.map(path => {
  const url = new URL(path, site);
  if (url.origin !== site.origin || url.pathname !== path || !/^\/[a-zA-Z0-9.\-_/]*$/.test(path)) {
    throw Error('Only canonical, same-site paths without parameters are supported');
  }
  return url.href;
});
const keyLocation = new URL(key+'.txt', site);
const challenge = await fetch(keyLocation, {redirect:'error',signal:AbortSignal.timeout(12000)});
if (!challenge.ok || (await challenge.text()).trim() !== key) throw Error('Deploy the ownership file before sending a notification');
const result = await fetch('https://api.indexnow.org/indexnow', {
  method:'POST', headers:{'content-type':'application/json; charset=utf-8'},
  body: JSON.stringify({host:site.host, key, keyLocation:keyLocation.href, urlList}),
  redirect:'error', signal:AbortSignal.timeout(20000)
});
console.log('IndexNow HTTP',result.status,'for',urlList.length,'URLs');
if (![200,202].includes(result.status)) process.exitCode = 1;
