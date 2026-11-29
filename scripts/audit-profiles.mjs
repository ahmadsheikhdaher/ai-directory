import { readFile, writeFile } from 'node:fs/promises';

const accounts = JSON.parse(await readFile('src/data/accounts.json', 'utf8'));
const results = [];
function decode(value) { return value?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'"); }
async function inspect(account) {
  const result = { handle: account.handle, profileUrl: account.url, finalProfileUrl: null, profileTitle: null, checkedAt: new Date().toISOString(), profileStatus: null, imageStatus: null, avatarUrl: null, identityMatched: false, note: '' };
  try {
    const response = await fetch(account.url, { signal: AbortSignal.timeout(25000), headers: { 'User-Agent': 'Mozilla/5.0' } });
    result.profileStatus = response.status;
    result.finalProfileUrl = response.url;
    const html = await response.text();
    const title = decode(html.match(/<meta property="og:title" content="([^"]*)"/)?.[1]);
    result.profileTitle = title || null;
    result.identityMatched = Boolean(title?.toLowerCase().includes(`(@${account.handle.toLowerCase()})`));
    const image = decode(html.match(/<meta property="og:image" content="([^"]*)"/)?.[1]);
    if (response.ok && result.identityMatched && image && new URL(image).hostname === 'pbs.twimg.com' && new URL(image).pathname.startsWith('/profile_images/')) {
      const imageResponse = await fetch(image, { signal: AbortSignal.timeout(20000) });
      result.imageStatus = imageResponse.status;
      if (imageResponse.ok && imageResponse.headers.get('content-type')?.startsWith('image/')) {
        await imageResponse.arrayBuffer();
        result.avatarUrl = image;
        result.note = 'Original avatar referenced by the matching X profile og:image metadata; original X CDN image responded successfully. Referenced remotely without modifying or redistributing the image.';
      } else result.note = 'X profile matched, but its original image could not be loaded.';
    } else result.note = response.ok ? `The returned profile identity does not match the source handle, or a profile avatar is unavailable. Final URL: ${response.url}. Returned title: ${title || 'unavailable'}. No replacement image selected.` : `X returned HTTP ${response.status}; account availability cannot be concluded.`;
  } catch(error) { result.note = `Verification unavailable: ${error.message}`; }
  account.avatar = { status: result.avatarUrl ? 'verified' : 'unverified', url: result.avatarUrl, sourceUrl: account.url, checkedAt: result.checkedAt };
  console.log(`${account.handle}: profile=${result.profileStatus} image=${result.imageStatus} ${account.avatar.status}`);
  return result;
}
// Bound concurrency to avoid overwhelming X. No login, bypass, proxy, or scraping service.
let next = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (next < accounts.length) { const index = next++; results[index] = await inspect(accounts[index]); }
}));
await writeFile('src/data/accounts.json', JSON.stringify(accounts, null, 2) + '\n');
const verified = results.filter(result => result.avatarUrl).length;
const audit = { checkedAt: new Date().toISOString(), method: 'Direct HTTPS GET to every original X URL; require matching handle in og:title, original pbs.twimg.com/profile_images og:image, and successful image response.', verified, unverified: accounts.length - verified, rights: 'Verification establishes source identity and public availability, not a copyright license. Images remain remotely hosted by X and linked to their original profiles. No third-party search images or invented avatars are used.', accounts: results };
await writeFile('docs/profile-audit.json', JSON.stringify(audit, null, 2) + '\n');
await writeFile('public/profile-audit.json', JSON.stringify(audit, null, 2) + '\n');
await writeFile('docs/PROFILE-IMAGES.md', `# Profile image verification\n\nVerified original images: ${verified}/${accounts.length}. Unverified: ${accounts.length - verified}.\n\n${audit.method}\n\n${audit.rights}\n\n## Unverified accounts\n\n${results.filter(r => !r.avatarUrl).map(r => `- [@${r.handle}](${r.profileUrl}): ${r.note}`).join('\n') || 'None at the time of this audit.'}\n\nThe full per-account record, source URLs, response statuses, and timestamps are in [profile-audit.json](profile-audit.json). Run \`npm run audit:profiles\` to refresh. Avatars can change after this snapshot; unavailable images render a neutral initial, never a replacement photograph.\n`);
console.log(`Verified ${verified}/${accounts.length} original avatars.`);
