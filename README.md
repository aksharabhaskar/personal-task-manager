# TaskFlow

TaskFlow is a full-stack task manager monorepo with:
- `frontend/` React + Vite single-page app
- `backend/` Node.js + Express + PostgreSQL API

## 1) Local development setup

### Prerequisites
- Node.js 20+
- npm 10+
- PostgreSQL 14+

### Clone and install
```bash
git clone <your-repo-url> taskflow
cd taskflow
npm install
cd frontend && npm install
cd ../backend && npm install
```

### Create backend environment file
Create `backend/.env`:
```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/taskflow
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

### Create database and run Postgres
Make sure PostgreSQL is running and the `taskflow` database exists:
```sql
CREATE DATABASE taskflow;
```

### Run both apps
From repository root:
```bash
npm run dev
```

Or run separately:
```bash
npm run dev:backend
npm run dev:frontend
```

App URLs:
- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:3001/api/health`

## 2) First-time Hetzner server setup

### Install base tooling
On Ubuntu/Debian server:
```bash
sudo apt update
sudo apt install -y nginx postgresql postgresql-contrib git curl build-essential
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### Setup PostgreSQL
```bash
sudo -u postgres psql
```
Then:
```sql
CREATE DATABASE taskflow;
CREATE USER taskflow_user WITH ENCRYPTED PASSWORD 'strong_password_here';
GRANT ALL PRIVILEGES ON DATABASE taskflow TO taskflow_user;
\q
```

### Clone project
```bash
sudo mkdir -p /var/www/taskflow
sudo chown -R $USER:$USER /var/www/taskflow
git clone <your-repo-url> /var/www/taskflow
cd /var/www/taskflow
```

### Configure backend environment
Create `/var/www/taskflow/backend/.env`:
```env
DATABASE_URL=postgres://taskflow_user:strong_password_here@localhost:5432/taskflow
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://your-domain-or-ip
```

### Install production deps
```bash
cd /var/www/taskflow/backend
npm ci --omit=dev
```

### Setup PM2
```bash
cd /var/www/taskflow/backend
pm2 start ecosystem.config.cjs --env production
pm2 save
pm2 startup
```

### Setup Nginx
Copy the included config:
```bash
sudo cp /var/www/taskflow/infra/nginx/taskflow.conf /etc/nginx/sites-available/taskflow
sudo ln -sf /etc/nginx/sites-available/taskflow /etc/nginx/sites-enabled/taskflow
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

### Open firewall ports
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

## 3) GitHub Actions secrets to add

In repository settings, add:
- `HETZNER_HOST`
- `HETZNER_USER`
- `HETZNER_SSH_KEY`
- `HETZNER_SSH_PORT` (optional, defaults to `22`)

## 4) Deploy flow explanation

On every push to `main`:
1. CI builds `frontend` and `backend` with Node 20.
2. CI uploads `frontend/dist` as an artifact.
3. Deploy job downloads artifact, SSHs into server, and runs:
   - `git pull origin main` in `/var/www/taskflow`
   - `npm ci --omit=dev` in `backend/`
   - `rsync` of frontend build to `/var/www/taskflow/frontend/dist`
   - `pm2 restart taskflow-api || pm2 start src/index.js --name taskflow-api`
   - `sudo nginx -s reload`

## API summary

- `GET /api/health`
- `GET /api/tasks`
- `GET /api/tasks?status=todo|in_progress|done`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/tasks/stats/summary`
