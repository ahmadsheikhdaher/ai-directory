# Profile image verification

Verified original images: 73/76. Unverified: 3.

Direct HTTPS GET to every original X URL; require matching handle in og:title, original pbs.twimg.com/profile_images og:image, and successful image response.

Verification establishes source identity and public availability, not a copyright license. Images remain remotely hosted by X and linked to their original profiles. No third-party search images or invented avatars are used.

## Unverified accounts

- [@xai](https://x.com/xai): The returned profile identity does not match the source handle, or a profile avatar is unavailable. Final URL: https://x.com/spacexsi. Returned title: SpaceX Super Intelligence (@SpaceXSI) on X. No replacement image selected.
- [@AIatBreakfast](https://x.com/AIatBreakfast): X returned HTTP 404; account availability cannot be concluded.
- [@LangChainAI](https://x.com/LangChainAI): X returned HTTP 404; account availability cannot be concluded.

The full per-account record, source URLs, response statuses, and timestamps are in [profile-audit.json](profile-audit.json). Run `npm run audit:profiles` to refresh. Avatars can change after this snapshot; unavailable images render a neutral initial, never a replacement photograph.
