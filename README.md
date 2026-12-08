# iTrendss Backend

Node.js/Express/MongoDB API for the iTrendss web and Capacitor Android app.

## Requirements

- Node.js 22+
- MongoDB Atlas or MongoDB replica set
- npm

## Setup

1. Copy `.env.example` to `.env`.
2. Set a strong `JWT_SECRET` of at least 32 characters.
3. Set `MONGO_URI`, Razorpay credentials, and email credentials.
4. Install dependencies:

   ```powershell
   npm ci
   npm run build
   npm start
   ```

Development:

```powershell
npm run dev
```

## API compatibility

Existing paths remain available at:

- `/api/auth/*`
- `/api/user/*`

Versioned aliases are available at:

- `/api/v1/auth/*`
- `/api/v1/user/*`

The existing success response bodies are preserved. Error responses use:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Resource not found",
  "details": {},
  "requestId": "uuid"
}
```

`details` is optional.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | No | `development`, `test`, or `production` |
| `PORT` | No | HTTP port, default `5000` |
| `MONGO_URI` | Yes | MongoDB connection URI |
| `JWT_SECRET` | Yes | Access-token signing secret, minimum 32 characters |
| `JWT_ACCESS_TTL` | No | Access-token lifetime, default `15m` |
| `JWT_REFRESH_TTL` | No | Refresh-token lifetime, default `7d` |
| `CORS_ORIGINS` | No | Comma-separated browser origins |
| `TRUST_PROXY` | No | `true` or `false` |
| `RAZORPAY_KEY_ID` | Payment | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | Payment | Razorpay secret |
| `ADMIN_SECRET_CODE` | Legacy | Existing login-based admin promotion code |
| `RESEND_API_KEY` | Email | Resend API key |
| `EMAIL_FROM` | Email | Sender address |
| `SENTRY_DSN` | No | Optional Sentry DSN |
| `BODY_LIMIT` | No | Express JSON limit, default `1mb` |
| `RATE_LIMIT_WINDOW_MS` | No | Global rate-window duration |
| `RATE_LIMIT_MAX` | No | Global request limit |
| `AUTH_RATE_LIMIT_MAX` | No | Auth/payment request limit |
| `COOKIE_SECURE` | No | Set refresh cookies as Secure |
| `LOG_LEVEL` | No | Pino level |
| `MONGO_SERVER_SELECTION_TIMEOUT_MS` | No | MongoDB selection timeout |
| `MONGO_SOCKET_TIMEOUT_MS` | No | MongoDB socket timeout |
| `MONGO_CONNECT_RETRIES` | No | MongoDB startup retry count |

## Health checks

- `GET /health` - liveness
- `GET /ready` - MongoDB readiness

## API documentation

Swagger UI is available at `/docs` in development and test environments. It is disabled in production.

## Testing

```powershell
npm test
npm run lint
npm run format:check
npm run build
```

Tests use an in-memory MongoDB instance.

## Docker

```powershell
docker build -t itrendss-backend .
docker run --env-file .env -p 5000:5000 itrendss-backend
```

The image uses a multi-stage build and runs as a non-root user.

## Deployment

- Rotate the existing secrets before deployment.
- Use a replica set or MongoDB Atlas for order transactions.
- Use HTTPS and set `COOKIE_SECURE=true`.
- Configure `CORS_ORIGINS` explicitly.
- Set `TRUST_PROXY=true` only behind a trusted reverse proxy.
- Configure `/health` and `/ready` in your container platform.
