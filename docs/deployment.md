# Deploy to GitHub Pages and `funisp.com`

This is a no-build static site. For the intended setup, use GitHub's branch
publishing rather than a Pages Actions workflow. A public repository can use
GitHub Pages without a separate hosting subscription; domain registration, DNS,
and GitHub's current usage terms still apply. This build is a non-transactional
showcase and contact site. Re-check GitHub Pages' current usage limits before
adding commerce, payments, account services, or SaaS behavior.

## 1. Preview and preflight

From the repository root:

```bash
python3 -m http.server 8000
npm run validate
npm test
```

Open `http://localhost:8000/`, not `file://`. Complete
`tests/smoke-test.md`. Every standard page asset path is relative so the same
source works at the custom-domain root and in a repository-path preview.

The custom `404.html` is the deliberate exception: GitHub serves its contents
while preserving the missing URL, so that page establishes `/` as its base on
the production domain and detects the first path segment on `*.github.io`
previews. This keeps its assets and recovery links working even for deeply
nested missing routes.

## 2. Push the repository

Create an empty repository on GitHub, then connect and push your production
branch. Replace the placeholders:

```bash
git init
git add .
git commit -m "Launch FunISP showcase"
git branch -M main
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

Do not commit credentials, API keys, registrar logins, or DNS tokens.

## 3. Verify domain ownership first

Domain verification protects the domain from being claimed by another GitHub
account:

1. In the owning GitHub user or organization, open **Settings → Pages**.
2. Add `funisp.com` under verified domains.
3. GitHub supplies a TXT host similar to
   `_github-pages-challenge-OWNER` and a unique value.
4. Add that exact TXT record at the DNS provider. Do not copy an example value.
5. Wait for DNS propagation, then click **Verify** in GitHub.
6. Keep the verification TXT record in DNS after verification.

Avoid wildcard DNS records such as `*.funisp.com` pointing to GitHub Pages.

## 4. Enable branch publishing

In the repository:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` (or the chosen production branch), folder `/(root)`, and save.
4. In **Custom domain**, enter `funisp.com` and save.

The checked-in root `CNAME` contains exactly `funisp.com`. Branch publishing
honors it. A generic custom Actions artifact deployment does not preserve a root
`CNAME` automatically, which is another reason not to add a workflow here.

## 5. Configure DNS

At the DNS provider, remove conflicting apex A/AAAA records and configure these
GitHub Pages apex A records:

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

Optional IPv6 records:

| Type | Host | Value |
| --- | --- | --- |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |

For the `www` hostname, add:

| Type | Host | Value |
| --- | --- | --- |
| CNAME | `www` | `OWNER.github.io` |

Replace `OWNER` with the account or organization that owns the Pages site. Do not
point `www` to a repository URL. If the DNS provider offers HTTP proxying, keep
the record DNS-only during GitHub validation and certificate issuance.

GitHub can redirect between the apex and `www` when both DNS names are configured
and the repository custom domain is the apex.

## 6. Enable HTTPS

After GitHub reports the DNS check as successful and provisions the certificate,
select **Enforce HTTPS** in **Settings → Pages**. DNS propagation and certificate
issuance are asynchronous; do not repeatedly remove and re-add the domain while
they are pending.

Verify:

```text
https://funisp.com/
https://www.funisp.com/
https://funisp.com/games.html
https://funisp.com/game.html?id=neon-drift-protocol
```

The intended canonical host is the apex `https://funisp.com/`.

## Launch checklist

- Replace or explicitly approve all concept/dummy titles, release states, dates,
  descriptions, ratings, developer names, and structured data.
- Human-review `privacy.html`; it is development copy, not legal advice.
- Confirm `support@funisp.com` receives mail.
- Run tests and the browser validator at the exact pushed commit.
- Check 320, 375, 768, 1024, 1440, and 1920 CSS-pixel widths.
- Check keyboard-only navigation, the mobile menu, filters, pagination, contact
  composer, direct game URLs, reduced motion, and broken-image fallback.
- Confirm `robots.txt`, `sitemap.xml`, manifest, favicon, Open Graph image, and
  404 page return HTTP 200 (the 404 document itself is served for missing paths).
- Test from a clean browser profile and at least one real phone.

## Updates, rollback, and domain safety

Pushing to the published branch updates production. For a content rollback,
revert the problematic commit with Git and push the revert; do not rewrite shared
history.

If the site is permanently moved away from GitHub Pages, remove the GitHub-facing
DNS records promptly so the domain never dangles, then remove the repository
custom-domain setting. Preserve the domain-verification TXT record unless there
is a deliberate ownership change.

## Official references

- [Configure a GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Manage a GitHub Pages custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [Review GitHub Pages usage limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
