# Permanent hosting guide

This project is designed to run permanently on a small Linux server using
**Docker Compose** and **Caddy** for automatic HTTPS.

```
Internet ── HTTPS ── Caddy ── Next.js app ── /data
                                              ├── db.json
                                              └── uploads/
```

Everything the couple creates — invitations, guest lists, RSVPs, photos and
music — lives in the `/data` Docker volume and survives restarts, updates and
server reboots.

---

## What you need

- A **VPS** (virtual private server) running Ubuntu 22.04 or 24.04.
  - 2 GB RAM / 1 vCPU is comfortable (1 GB works with swap).
  - Providers: DigitalOcean, Vultr, Hetzner, Contabo, Linode, or a local host.
  - A Singapore or nearby region gives the best speed for Cambodia.
- A **domain name** (optional but recommended).
  - No domain? Use a free `sslip.io` hostname, e.g. `203.0.113.10.sslip.io`
    where `203.0.113.10` is your server IP. Caddy will still obtain HTTPS.
- About 15 minutes.

---

## Step 1 — Point a hostname at the server

**With a domain**

Add an `A` record:

```
wedding.yourdomain.com → YOUR_SERVER_IP
```

**Without buying a domain**

Use:

```
YOUR_SERVER_IP.sslip.io
```

No DNS setup is needed for sslip.io; it resolves automatically. Caddy can issue a
real Let's Encrypt certificate for it.

---

## Step 2 — Install Docker

SSH into the server:

```bash
ssh root@YOUR_SERVER_IP
```

Install Docker and the Compose plugin:

```bash
curl -fsSL https://get.docker.com | sh
apt-get update
apt-get install -y git docker-compose-plugin
docker compose version
```

Optional swap for a 1 GB server:

```bash
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

---

## Step 3 — Put the project on the server

**Recommended: GitHub**

On your computer, in the project folder:

```bash
git init
git add .
git commit -m "Khmer Vows"
# create an empty repository on GitHub, then:
git remote add origin https://github.com/YOUR_NAME/khmer-vows.git
git push -u origin main
```

On the server:

```bash
mkdir -p /opt/khmer-vows
git clone https://github.com/YOUR_NAME/khmer-vows.git /opt/khmer-vows
cd /opt/khmer-vows
```

The database and uploads are gitignored and never uploaded to GitHub.

**Alternative: copy with SCP from Windows PowerShell**

```powershell
scp -r "C:\Users\windo\Desktop\teacher dach board" root@YOUR_SERVER_IP:/opt/khmer-vows
```

If the folder contains `node_modules`, `.next` or test data, remove those first.

---

## Step 4 — Create the production environment file

Inside `/opt/khmer-vows`:

```bash
cat > .env <<EOF
AUTH_SECRET=$(openssl rand -base64 48)
NEXT_PUBLIC_SITE_URL=https://YOUR_HOST
SITE_ADDRESS=YOUR_HOST
EOF
```

Example:

```env
AUTH_SECRET=long-random-value
NEXT_PUBLIC_SITE_URL=https://wedding.yourdomain.com
SITE_ADDRESS=wedding.yourdomain.com
```

`AUTH_SECRET` signs login cookies. Keep it private and never change it after
guests start logging in, otherwise everyone is signed out.

---

## Step 5 — Build and start

```bash
cd /opt/khmer-vows
docker compose up -d --build
docker compose ps
```

Open:

```
https://YOUR_HOST
```

The first request automatically creates the database and demo wedding. Caddy
obtains an HTTPS certificate within a few seconds.

Useful commands:

```bash
docker compose logs -f app      # application logs
docker compose logs -f caddy    # HTTPS / certificate logs
docker compose restart app
```

---

## Moving your current drafts to the server (optional)

The hosted site starts with a fresh demo database. If you need the invitations,
accounts or media currently on your computer, tell me and I’ll prepare a
one-command migration. Otherwise skip this step and create your real invitation
directly on the live site.

## Step 6 — Secure the demo accounts immediately

The demo accounts have public passwords. Before sharing your link:

```bash
docker compose exec app node scripts/set-password.mjs demo@khmervows.com 'a-new-strong-password'
docker compose exec app node scripts/set-password.mjs admin@khmervows.com 'another-strong-password'
```

Or create your own account at `/register`, then log in as admin and delete the
demo user from the admin console.

> If you do not need the sample wedding, sign in as the demo user, delete the
> sample invitation, then delete the demo account. Your own invitations are not
> affected.

---

## Step 7 — Firewall

```bash
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

Only SSH (22), HTTP (80) and HTTPS (443) need to be public. Port 3000 is internal
to Docker and is not exposed.

---

## Step 8 — Backups

Everything important is in the `khmer_data` volume.

```bash
cd /opt/khmer-vows
mkdir -p backups
docker compose exec -T app tar czf - -C /data . > "backups/khmer-vows-$(date +%F).tar.gz"
```

Copy backups off the server regularly:

```powershell
scp root@YOUR_SERVER_IP:/opt/khmer-vows/backups/*.tar.gz .
```

Restore a backup:

```bash
docker compose stop app
cat backups/khmer-vows-2027-01-01.tar.gz | docker compose run --rm -T app tar xzf - -C /data
docker compose start app
```

---

## Updating the site

```bash
cd /opt/khmer-vows
git pull
docker compose up -d --build
```

Never run `docker compose down -v` — the `-v` flag deletes the database and
uploaded photos.

---

## Using a domain with Cloudflare

1. Add the domain to Cloudflare.
2. Create an `A` record pointing to the server IP.
3. Set SSL/TLS mode to **Full (strict)**.
4. Keep the orange-cloud proxy enabled if you want Cloudflare caching and DDoS
   protection.

Caddy will still manage a certificate on the origin. If you use Cloudflare's
proxy, port 80/443 must remain open.

---

## Why not Vercel with the current code?

Vercel is excellent, but its filesystem is ephemeral: `data/db.json` and
`storage/uploads` would disappear between deployments and instances. This
project is ready for Vercel only after wiring its data layer to Supabase
(database + storage). The Supabase schema and RLS policies are already included
in `supabase/`; ask if you want that adapter implemented.

For a permanent wedding site with this codebase, the Docker/VPS setup above is
the straightforward, production-ready path.

---

## Deployment checklist

- [ ] VPS created, IP noted
- [ ] Domain or `IP.sslip.io` hostname ready
- [ ] Docker installed
- [ ] Project on server
- [ ] `.env` created with a strong `AUTH_SECRET`
- [ ] `docker compose up -d --build` succeeds
- [ ] HTTPS opens
- [ ] Demo/admin passwords changed
- [ ] Own account and invitation created
- [ ] Firewall enabled
- [ ] First backup downloaded
- [ ] Invitation published and link tested on a phone using mobile data
