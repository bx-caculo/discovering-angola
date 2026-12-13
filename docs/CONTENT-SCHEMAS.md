# Verified content schemas (`src/lib/content.ts`)
A record is rendered only if: `verification.status === "verified"` AND `sources.length > 0` AND `verifiedBy` AND `verifiedAt` (stories additionally need `rights.cleared`). Anything else is silently excluded from the UI.
`npm run media:validate` also fails the build gate when a record is marked verified without those fields or references an unknown `imageId`/`videoId`.

## Partner (`src/data/partners.json`)
`id, kind (hotel|resort|guesthouse|restaurant|tour-operator|travel-agency|guide), name, provinceId|null, summary{pt,en}, website?, imageId?, rights.imagesCleared, verification{status, verifiedBy, verifiedAt, sources[]}`
## Story (`src/data/stories.json`)
`id, title{pt,en}, summary{pt,en}, creator{name,url?}, videoId?, imageId?, rights{cleared,license}, verification{...}`
Tested: a record verified + a record in-review + a record "verified" without sources → only the first rendered; the validator flagged the third.
