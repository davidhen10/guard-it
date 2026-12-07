# Guard IT

Guard IT is a security monitoring project I built to keep an eye on Windows computers. A small agent runs on a device, sends its health stats to an API, and checks Windows event logs for activity worth reviewing. The web dashboard puts devices, alerts, and events in one place.

This is a personal/learning project, so it is designed for local development and testing rather than production use.

## What it does

- Registers Windows devices and reports CPU, memory, and disk usage.
- Checks selected Windows Security and PowerShell events, including failed logins and security-log changes.
- Marks devices offline when they stop checking in.
- Creates an alert after repeated failed logins.
- Shows devices, events, alerts, audit logs, and CSV exports in a React dashboard.
- Uses JWTs for dashboard accounts and a unique API key for each monitoring agent.

The agent only reads event logs and sends data to the API. It does not run commands received from the server.

## Tech used

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **API:** Python, FastAPI, SQLAlchemy, Alembic
- **Database:** PostgreSQL
- **Device agent:** Python, psutil, Windows PowerShell

## Run it locally

You will need Python, Node.js/npm, and PostgreSQL installed. These instructions use PowerShell.

### 1. Set up PostgreSQL and the API

Create a PostgreSQL database named `guard_it`, then open a terminal in the project folder:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r ..\requirements.txt
```

Create `backend/.env` with your local database details and a private JWT signing key:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/guard_it
SECRET_KEY=replace-this-with-a-long-random-secret
```

Keep these values private, and don't commit your `.env` file. Agent keys are generated separately for each device.

With the virtual environment active and the terminal still in `backend`, run the database migrations, create the first administrator, and start the API:

```powershell
alembic upgrade head
python create_admin.py
uvicorn app.main:app --reload
```

The API is at `http://127.0.0.1:8000`. Its interactive docs are at `http://127.0.0.1:8000/docs`, and the health check is at `http://127.0.0.1:8000/api/health`.

### 2. Start the dashboard

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local address Vite prints (usually `http://localhost:5173`) and sign in with the administrator account you created above. To add analyst accounts, use `POST /api/auth/register` in the API docs with the administrator's bearer token. New accounts start with the analyst role.

### 3. Run the Windows monitoring agent

In another terminal, install the agent's dependencies:

```powershell
cd agent
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Before running an agent for the first time, provision a credential for its Windows hostname. In a backend terminal with the virtual environment active, run:

```powershell
python create_agent.py
```

The script stores only a hash in the database and prints the device's key once. Copy that key into that device's `agent/.env`:

```env
API_BASE_URL=http://127.0.0.1:8000/api
AGENT_API_KEY=paste-this-device-s-key-here
HEARTBEAT_INTERVAL=60
EVENT_POLL_INTERVAL=30
```

Each device needs its own key. If a key is exposed, rerun `create_agent.py` for that hostname and type `ROTATE` when prompted; the old key will stop working. The agent rejects non-HTTPS API URLs except for localhost, so use HTTPS when connecting to a remotely hosted API.

Then start it:

```powershell
python agent.py
```

The agent registers the computer it runs on, sends metrics, and checks the configured Windows event channels. Reading some event logs may require running the terminal with appropriate Windows permissions. If a log cannot be read, the agent prints a message about it.

## A few notes

- The API and frontend are configured for local development. The frontend currently calls `http://127.0.0.1:8000/api`.
- The monitoring agent is Windows-specific because it uses PowerShell and Windows Event Logs.
- The database needs to be available before starting the API.
- Don't use real credentials or expose this setup to the internet as-is.
