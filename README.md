# Login and registration with React and Django

Needs Python 3.11+ and Node.js 22+. Use two terminals.

**Terminal 1, server.** On Windows, activate with `.venv\Scripts\activate` and type `py` for the first `python3`.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

**Terminal 2, website.** Then open http://localhost:5173

```bash
cd frontend
npm install
npm run dev
```

Tests: `python manage.py test` in `backend`.

| Address | Sends | Answers |
|---|---|---|
| `POST /api/register/` | `full_name`, `email`, `password` | `access`, `refresh`, `user` |
| `POST /api/login/` | `email`, `password` | `access`, `refresh`, `user` |
| `POST /api/refresh/` | `refresh` | new `access` |
| `POST /api/logout/` | `refresh` | ends the login |
| `GET /api/me/` | header `Authorization: Bearer <access>` | the logged-in user |

Before going live: set `SECRET_KEY`, `DEBUG=False` and `ALLOWED_HOSTS`, use HTTPS and a shared cache for the limit on tries.
Tokens are kept in the browser's localStorage, which is simple but readable by any script on the page; do not add untrusted scripts.
