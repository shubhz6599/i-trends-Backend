# Backend Audit

Date: 2026-12-08

## Scope and runtime

- Runtime: Node.js with a strict TypeScript entry layer (`src/`) compiled to CommonJS
- Existing controllers and models remain in CommonJS during the phased migration
- Framework: Express 5.1.0
- Database: MongoDB through Mongoose 8.13.2
- Entry point: `server.js`
- Current HTTP mount points:
  - `/api/auth`
  - `/api/user`
  - `/`
- CORS: currently allows every origin with `GET`, `POST`, `PUT`, `DELETE`
- JSON body parsing: `express.json()` with Express defaults
- Database startup: `connectDB()` is called before the server is created
- Server startup: port `PORT`, default `5000`
- There is no test suite yet (`npm test` exits with an error)
- No TypeScript, build step, production process manager, Dockerfile, or structured logger is present

## Installed top-level dependencies

| Package | Installed version |
|---|---|
| bcryptjs | 3.0.2 |
| cors | 2.8.5 |
| dotenv | 16.5.0 |
| exceljs | 4.4.0 |
| express | 5.1.0 |
| jsonwebtoken | 9.0.2 |
| mongoose | 8.13.2 |
| multer | 1.4.5-lts.2 |
| nodemon | 3.1.9 |
| razorpay | 2.9.6 |
| resend | 6.37.0 |
| whatsapp-web.js | 1.27.0 |
| xlsx | 0.18.5 |

The npm lockfile is present. `multer`, `whatsapp-web.js`, `xlsx`, `exceljs`, and `payment` are not on the current route flow, or are only partially integrated.

## Route inventory

### Root

| Method | Path | Auth | Controller | Existing success shape | Existing error shape |
|---|---|---|---|---|---|
| GET | `/` | No | Inline in `server.js` | Plain text: `E-Commerce API Running` | N/A |

### Auth and admin routes mounted at `/api/auth`

| Method | Path | Auth | Controller | Existing request fields | Existing success shape |
|---|---|---|---|---|---|
| POST | `/api/auth/signup` | No | `signup` | `name`, `email`, `password`, `dob`, `mobile` | `{ message: "OTP sent to email" }` |
| POST | `/api/auth/login` | No | `login` | `email`, `password`, optional `adminCode` | `{ token, user: { id, name, email, address, isAdmin } }` |
| POST | `/api/auth/forgot-password` | No | `forgotPassword` | `email` | `{ message: "Password reset email sent" }` |
| POST | `/api/auth/reset-password` | No | `resetPassword` | `token`, `newPassword` | `{ message: "Password reset successfully" }` |
| POST | `/api/auth/verifyOtp` | No | `verifyOtp` | `email`, `otp` | `{ message: "Email verified successfully", token, user }` |
| POST | `/api/auth/resendOtp` | No | `resendOtp` | `email` | `{ message: "OTP resent successfully" }` |
| GET | `/api/auth/user` | Bearer | `getUserDetails` | No body | `{ user, isOtpVerified }` |
| PUT | `/api/auth/user` | Bearer | `updateUserDetails` | `name`, `dob`, `mobile`, `street`, `landmark`, `city`, `state`, `pincode` | `{ message: "User details updated successfully" }` |
| POST | `/api/auth/create-order` | Bearer | `createOrder` | `items`, `amount` | `{ success: true, order: RazorpayOrder }` |
| POST | `/api/auth/verify-payment` | Bearer | `verifyPayment` | `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature` | `{ success: true, message, orders }` |
| GET | `/api/auth/orders` | Bearer + admin | `getAllOrders` | Query: `from`, `to`, `userId`, `email`, `mobile` | `{ total, orders }` |
| GET | `/api/auth/feedback` | Bearer + admin | `getAllFeedback` | No body | `{ total, feedbacks }` |
| GET | `/api/auth/export` | Bearer + admin | `exportOrdersToExcel` | Query: `from`, `to`, `userId`, `email`, `mobile` | Excel XLSX download |
| PUT | `/api/auth/order-status/:orderId` | Bearer + admin | `updateOrderStatus` | Path `orderId`; body `orderId` optional, `status` required | `{ msg, emailSent, order }` |

All auth/admin routes currently have inconsistent ad hoc responses. Existing fields must remain stable.

### User routes mounted at `/api/user`

| Method | Path | Auth | Controller | Existing request fields | Existing success shape |
|---|---|---|---|---|---|
| GET | `/api/user/cart` | Bearer | `getCart` | No body; controller reads `req.params.userId` (currently undefined) | `{ success: true, cart }` |
| POST | `/api/user/cart` | Bearer | `addToCart` | `userId`, `productId`, `productType`, `name`, `price`, `quantity`, `imageUrl`, `actualPrice`, `discountedPrice`, `ratings`, `description`, `userSelectionDetails` | `{ success: true, message, cart }` |
| DELETE | `/api/user/cart` | Bearer | `removeFromCart` | `userId`, `productId` | `{ success: true, message, cart }` |
| POST | `/api/user/order` | Bearer | `placeOrder` | `razorpay_order_id`, `paymentId` | `{ success: true, message, order }` |
| POST | `/api/user/confirm-order` | Bearer | `confirmOrder` | `paymentId`, `totalAmount`, `items` | `{ success: true, message, order }` |
| GET | `/api/user/user-orders` | Bearer | `getOrdersByUser` | No body | `{ success: true, orders }` |
| GET | `/api/user/:orderId` | Bearer | `getOrderDetailsById` | Path `orderId` | `{ success: true, order: { user, items, totalAmount, paymentId, status } }` |
| GET | `/api/user/orders` | Bearer | `getMyOrders` | No body | Raw array of orders |
| GET | `/api/user/track/:orderId` | Bearer | `trackOrder` | Path `orderId` | Raw order object |
| POST | `/api/user/feedback` | Bearer | `submitFeedback` | Arbitrary feedback JSON | `{ message, feedback }` |
| GET | `/api/user/feedback` | Bearer | `getMyFeedback` | No body | Raw array; each `message` is parsed JSON |

Route conflicts:

- `/api/user/:orderId` is declared before `/api/user/orders`, so `GET /api/user/orders` is likely consumed by `getOrderDetailsById` with `orderId="orders"` rather than by `getMyOrders`.
- `/api/user/:orderId` also captures `/api/user/feedback`, but the exact `/api/user/feedback` route is declared later and Express path matching should test route order; declared parameter route can intercept it.
- `/:orderId` and `/track/:orderId` need route-order and behavior verification.

## Middleware inventory

| File | Responsibility | Current behavior |
|---|---|---|
| `middleware/authMiddleware.js` | JWT authentication | Reads `Authorization: Bearer <token>`, verifies `JWT_SECRET`; missing token returns 401 `{ message }`, invalid/expired token returns 403 `{ message }` |
| `middleware/isAdmin.js` | Admin role gate | Reads `req.user.isAdmin`; otherwise returns 403 `{ error }` |
| `middleware/razorPayInstance.js` | Razorpay SDK initialization | Creates a singleton from `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` |
| Express CORS middleware | Cross-origin requests | Allows all origins and a fixed method/header set |
| Express JSON middleware | JSON parsing | Parses request JSON with default limits; no 404, payload-size, or centralized error handling |

There is no validation middleware, async wrapper, centralized error middleware, request-ID middleware, upload middleware, rate limiter, security headers, compression, HPP protection, sanitization, or process shutdown handler.

## Model inventory

### `User`

- Fields: `name`, `email`, `password`, `dob`, `mobile`, `otp`, `otpExpiry`, `resendOtpCount`, `lastResendTimestamp`, `isOtpVerified`, `isAdmin`, `resetToken`, `resetTokenExpiry`, `address`
- Required: `name`, `email`, `password`, `dob`, `mobile`
- Indexes: `email` is unique; `mobile` is not unique despite duplicate checks
- Risks: OTP reset fields are stored on the user in addition to a process-local signup cache; password reset tokens are stored unhashed; no password policy or account lockout fields; timestamps are implicit because `timestamps` is not enabled

### `Cart`

- Fields: `userId`, `items`
- Items include `productId`, `productType`, `name`, `price`, `quantity`, `img`, `actualPrice`, `discountedPrice`, `ratings`, `description`, `userSelectionDetails`
- Risk: both `userId` and most item fields lack required/type constraints; no unique cart-per-user index; no product stock or variant validation

### `Order`

- Fields: `userId`, `items`, `totalAmount`, `paymentId`, `status`, `shippedTo`, `deliveryDate`, `deliveredAt`, `createdAt`
- Enums: `productType` and `status`
- Risk: `userId` is not currently required; `paymentId` is unique in neither code nor schema; no order-level index for user/date/payment lookup; no transaction or stock update

### `TempOrder`

- Fields: Razorpay order ID, product details, amount, status, timestamp, product type, selection details
- Status enum: `created`, `verified`
- Risk: no TTL cleanup, no index on `razorpay_order_id`, no expiration, no user association, and no unique idempotency key

### `Feedback`

- Fields: `userId`, `message`, `createdAt`
- Risks: `message` is stored as a JSON string; no schema for feedback payload; no indexes

### `Payment`

- Fields: `order_id`, `payment_id`, `signature`, `amount`, `status`, `createdAt`
- Risk: model exists but is not used by current payment controllers; no uniqueness or indexes

## Environment variables

| Variable | Used by | Purpose | Required at startup | Current concern |
|---|---|---|---|---|
| `MONGO_URI` | `config/db.js` | MongoDB Atlas/local connection | Yes | No validation or timeout/retry policy |
| `PORT` | `server.js` | HTTP port | No (default 5000) | Should be validated as a numeric port |
| `JWT_SECRET` | Auth and JWT middleware | Sign/verify access tokens | Yes | Single long-lived 1-day token; no rotation |
| `EMAIL_USER` | None found | Legacy email credential | No | Undefined/unused |
| `EMAIL_PASS` | None found | Legacy email credential | No | Undefined/unused |
| `RAZORPAY_KEY_ID` | Razorpay instance | Razorpay API key | Yes for payment flows | Secret should remain server-only |
| `RAZORPAY_KEY_SECRET` | Razorpay instance/payment HMAC | Razorpay secret | Yes for payment flows | Secret should remain server-only |
| `ADMIN_SECRET_CODE` | Login | Promotes a user to admin | No for normal login | Code sent through login request is dangerous and should be replaced by provisioning/admin policy |
| `SENDGRID_USERNAME` | None found | Legacy provider credential | No | Undefined/unused |
| `SENDGRID_PASSWORD` | None found | Legacy provider credential | No | Undefined/unused |
| `RESEND_API_KEY` | `utils/sendEmail.js` | Resend email API | Yes for email flows | Missing startup fail-fast currently |
| `EMAIL_FROM` | `utils/sendEmail.js` | Resend sender | Yes for email flows | No validation |

No `.env.example` exists.

## External services

- MongoDB/MongoDB Atlas: primary application database
- Razorpay: order creation and payment signature verification
- Resend: OTP, welcome, password-reset, order, and status emails
- Public website URL: `https://itrendss.com` is used for password reset links
- Google Public DNS: `8.8.8.8` and `1.1.1.1` are forced for Atlas SRV resolution
- Potential legacy services: SendGrid and SMTP variables appear in `.env`, but no corresponding implementation is used
- `whatsapp-web.js`, `xlsx`, `multer`, and the `Payment` model have dependencies/imports or models but are not connected to current routes

## Hardcoded secrets and sensitive configuration

The local `.env` file contains live-looking values for `MONGO_URI`, `JWT_SECRET`, `EMAIL_PASS`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `ADMIN_SECRET_CODE`, and `RESEND_API_KEY`. It is ignored by Git according to `.gitignore`, but the values must still be rotated because they may have been shared, copied, or exposed through backups/logs.

Additional issues:

- `JWT_SECRET` is stored with a single, long-lived 1-day token design.
- `ADMIN_SECRET_CODE` is compared directly in the login request path.
- No secrets are logged in source except `req.body` and signatures may be logged by payment verification.
- Database URI can appear in startup or connection error logs.
- The password reset link uses a hardcoded public domain.

## Important compatibility risks

- Existing endpoint paths and method shapes must remain unchanged.
- Existing success bodies must remain unchanged; only additive fields or deprecation documentation may be added to existing responses.
- `GET /api/user/orders` is shadowed by `GET /api/user/:orderId`; reorder or version aliases before changing it.
- `GET /api/user/feedback` may be intercepted by `GET /api/user/:orderId`; reorder exact routes before changing behavior.
- `GET /api/user/cart` uses `req.params.userId` instead of `req.user.id`, so it is likely not compatible with authenticated cart lookup.
- Cart add/remove trust `userId` from the request body; validation and auth-derived identity must not break the existing request shape.
- `confirmOrder` uses `req.user._id` while JWTs currently contain `id`; this may create `Mongoose` cast/ID mismatches.
- `placeOrder` matches temporary orders by Razorpay ID and marks them as verified, while `confirmOrder` separately confirms by payment ID; flows can duplicate or race.
- `totalAmount` is stored or returned inconsistently (`totalAmount` in orders, `total` in Excel export).
- Payment verification compares an HMAC with normal string comparison and has no stored duplicate receipt or webhook handling.
- Mongoose 11000 duplicate-key and cast errors currently become generic 500 responses.
- JWT middleware returns 403 for missing/expired/invalid tokens inconsistently with the requested standardized 401.
- OTP signup stores the plaintext password in an in-memory `Map` and bcrypt hashes it only after verification.
- Signup/resend/login endpoints have no rate limiting or brute-force protection.
- OTP resend has two implementations: signup cache plus user fields, which are inconsistent.
- User and order Mongoose operations do not use `lean()` for several read paths.
- Missing schema indexes for user email/mobile, cart user ID, order user/payment/date, and temp-order Razorpay ID.
- No stock inventory model or stock decrement exists, so order creation cannot atomically reserve stock.
- Raw error strings and Mongoose/internal errors are returned in several controllers.
- `process.exit(1)` is used for database startup failure, bypassing graceful shutdown patterns.
- SMTP environment names are unused and should not be assumed to be active unless implementation is added.

## Phase 5 status

Implemented:

- MongoDB connect retry, pool limits, selection/socket timeouts, and connection event logging
- User email uniqueness, mobile lookup index, non-TTL refresh-expiry index, and timestamps
- Unique cart-per-user index
- Order user/date, status/date, and unique payment ID indexes
- Temp-order Razorpay/status index and 24-hour TTL
- Feedback user/date index and payment record uniqueness
- Transaction for payment-confirmed order creation and temporary-order cleanup
- Payment/order duplicate protection and timing-safe Razorpay signature comparison
- Auth-derived cart identity instead of untrusted cart `userId`
- Authenticated order reads using `lean()` and user/payment duplicate checks
- In-memory cache abstraction for future hot-read caching
- Shared pagination and product filter/sort helpers

Not yet available:

- No product inventory or stock model exists, so stock reservation/decrement cannot be implemented safely yet
- No product listing endpoint/model exists, so helper integration waits for a product source
- Redis caching is optional and not required for the current in-memory hot-read helper

Breaking-risk notes:

- Existing MongoDB deployments may need unique indexes to be built before startup; existing duplicate payments/carts/users can block index creation
- Standalone MongoDB instances do not support transactions; Atlas or replica-set deployments are required for order transactions
- `confirmOrder` now uses `req.user.id`, matching the JWT payload

## Phase 6 status

Implemented:

- `/api/v1/auth/*` and `/api/v1/user/*` aliases preserving legacy route compatibility
- Swagger UI at `/docs` outside production
- OpenAPI 3 document covering authentication, cart, and order surfaces
- Vitest and Supertest setup with MongoDB Memory Server
- API compatibility, validation, 404, health, cart, order, and version-alias smoke tests
- ESLint, Prettier, build, test, lint, and format scripts
- Multi-stage non-root Dockerfile
- Setup, environment, deployment, testing, and Docker documentation

New endpoint success format:

- `/health`, `/ready`, and future versioned-only endpoints may use success envelopes
- Existing success bodies remain unchanged

Breaking-risk notes:

- Swagger UI is unavailable in production
- MongoDB Memory Server may download a MongoDB binary when it is not cached
- Existing controller behavior remains the compatibility baseline until tests are expanded

## CORS follow-up

- Added `http://localhost:4200` to default development CORS allowlist for the Angular web frontend.
- Added `https://itrendss.com` for the hosted frontend. CORS origin values do not include a trailing slash.
- Enabled credentialed CORS for the allowlisted origins so browser requests can use the HTTP-only refresh cookie.
- Ensure `CORS_ORIGINS` in the active `.env` contains exact frontend origins (scheme, hostname, and port), comma-separated without trailing whitespace.
- `.env.example` contains placeholders only; never copy live credentials into it.

## Phase 1 status

Implemented:

- Strict TypeScript build configuration (`tsconfig.json`)
- TypeScript application entry (`src/server.ts`) and app factory (`src/app.ts`)
- Zod environment validation (`src/config/env.ts`)
- Central `.env.example`
- TypeScript route and controller adapter layers under `src/routes/` and `src/controllers/`
- Repository and service boundary directories under `src/repositories/` and `src/services/`
- CORS strict-origin parsing with the existing `*:`, localhost, and Capacitor origin requirements preserved as defaults
- Build, start, dev, and placeholder test npm scripts

Compatibility notes:

- Existing `/api/auth` and `/api/user` paths and legacy controller implementations are unchanged
- Existing exact route handlers remain wrapped in TypeScript `RequestHandler` types
- The parameterized `/api/user/:orderId` route was moved behind exact cart, order, and feedback routes to prevent route shadowing
- Direct `node server.js` uses `ts-node/register` for compatibility
- `npm start` runs the compiled `dist/server.js`
- Legacy JavaScript business logic has not yet been fully migrated to services/repositories; that work continues in later phases

## Phase 2 status

Implemented:

- `AppError` and `BadRequest`, `Unauthorized`, `Forbidden`, `NotFound`, `Conflict`, `ValidationError`, `TooManyRequests`, and `ServiceUnavailable` classes
- Reusable `asyncHandler` wrappers for legacy route controllers
- Request ID generation and `X-Request-Id` response propagation
- Central 404 and centralized error middleware
- Normalization for Zod, Mongoose validation/cast/duplicate-key, JWT, Multer, malformed JSON, payload-too-large, and Mongo network errors
- Standardized error JSON: `{ success: false, code, message, details?, requestId }`
- Production-safe error responses without stack or internal database details
- Server-side full error logging
- `SIGTERM`, `SIGINT`, `unhandledRejection`, and `uncaughtException` shutdown hooks
- HTTP server closure and Mongoose disconnect during graceful shutdown
- JWT and admin middleware now emit normalized centralized error objects

Existing success response compatibility:

- All existing success bodies remain unchanged
- The root response remains plain text
- Existing route paths and request fields remain unchanged
- New error fields are additive and should not be merged into existing success responses

Breaking-risk notes:

- Several legacy controllers still catch errors internally and return old ad hoc 500 bodies. These will be migrated to `next(error)` in subsequent phases so every error passes through the central normalizer
- Authentication now returns 401 with centralized JSON for missing, expired, or invalid tokens instead of the old 403 for invalid tokens

## Phase 4 status

Implemented:

- Pino structured application and request logging
- Pino redaction for authorization, cookies, passwords, tokens, payment IDs, and signatures
- Request-ID correlation in request logs and response headers
- Log levels controlled by `NODE_ENV` and optional `LOG_LEVEL`
- MongoDB connection event logs
- Optional Sentry initialization through `SENTRY_DSN`
- `/health` liveness endpoint
- `/ready` MongoDB readiness endpoint

Response compatibility:

- `/health` and `/ready` are additive endpoints
- Existing endpoint success bodies remain unchanged
- Every response now includes `X-Request-Id`

## Phase 3 status

Implemented:

- Zod reusable request validator for body/query/params
- Zod schemas for existing route request shapes
- Helmet, compression, HPP, cookie parsing, MongoDB operator sanitization, and JSON body limits
- Global and stricter auth/payment rate limits
- Strict CORS allowlist including browser, localhost, and Capacitor origins
- 12-round bcrypt hashing for signup and password reset
- 15-minute access tokens and 7-day rotating refresh-token sessions
- HTTP-only refresh cookie plus `/api/auth/refresh` and `/api/auth/logout`
- Five-failure account lockout for 15 minutes

Existing success compatibility:

- Existing success fields remain unchanged
- Login and OTP verification add an HTTP-only refresh cookie while retaining `token` and existing response fields
- Refresh and logout are additive endpoints

Breaking-risk notes:

- Existing `JWT_SECRET` values must be rotated and at least 32 characters
- Access tokens now expire after 15 minutes instead of 1 day
- Web and Android clients must implement refresh or reacquire a token on expiry
- Admin promotion by `adminCode` remains only as legacy compatibility
