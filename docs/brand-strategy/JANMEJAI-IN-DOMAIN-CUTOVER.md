# janmejai.in domain migration checklist

Status: implementation prepared on an isolated branch; production cutover is not complete.

## Code changes in this branch

- Astro canonical site URL set to https://janmejai.in.
- GitHub Pages CNAME artifact file added at site/public/CNAME.
- robots.txt sitemap host changed to janmejai.in.
- generated llms.txt absolute links changed to janmejai.in.
- IndexNow URL generation changed to janmejai.in.
- Existing routes and publishing workflow are otherwise unchanged.

## Owner actions in Spaceship

In Advanced DNS → DNS Records, retain the GitHub Pages verification TXT record and add:

| Type | Host | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | janmejai2002.github.io |

Use TTL 30 minutes if offered. Before saving, inspect for existing A, AAAA, ALIAS/ANAME, or CNAME records at @ or www. Remove/replace only conflicting web-routing records after confirming they are not used by another service. Do not alter MX, mail-related TXT, the GitHub verification TXT, nameservers, or DNSSEC.

## GitHub Pages owner action

After the code PR is reviewed and merged, open the website repository Settings → Pages and set the custom domain to janmejai.in. Save and wait for GitHub's DNS check. Enable Enforce HTTPS only after GitHub has issued the certificate and the option becomes available.

## Verification after cutover

- https://janmejai.in and https://www.janmejai.in resolve; www should canonicalise/redirect to apex.
- Existing /blog/, /news/, /inference/, /about/, /rss.xml, /llms.txt and /sitemap-index.xml routes return successfully.
- Canonical tags, sitemap entries, RSS links and robots sitemap reference janmejai.in.
- Article publishing and close-loop automation still work.
- Old github.io URL remains reachable or redirects as GitHub Pages behaviour permits; do not assume a server-side redirect.

## Rollback

If the custom domain fails, restore the previous Pages custom-domain setting and DNS routing records as needed. Revert the code PR (Astro site URL, CNAME, robots, llms and IndexNow) in one reviewed change. Keep the GitHub verification TXT record unless there is a separate reason to remove it.

No DNS, GitHub Pages settings, or production deployment are changed by this branch alone.
