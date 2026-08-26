# Walkthrough - Razorpay Payment Integration & Meal Booking Flow

We have implemented the complete Razorpay payment integration and meal booking workflow, including database meal price verification prior to payment, payment entry creation, QR code generation with a random hash, meal booking table insertion, and detailed failure logging into `app.log`.

## Changes Made

### Configuration & Dependencies
- Installed `razorpay`, `qrcode`, and `@types/qrcode`.
- Updated [env.ts](file:///d:/Vaya/mess_backend/src/config/env.ts) and [.env.example](file:///d:/Vaya/mess_backend/.env.example) to include `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
- Updated [auth.config.ts](file:///d:/Vaya/mess_backend/src/config/auth.config.ts) to include `/payments` under public route prefixes.

### Services
- Created [payments.services.ts](file:///d:/Vaya/mess_backend/src/services/payments.services.ts):
  1. **`createRazorpayOrderService`**:
     - Fetches meal details from `meal_settings_table` by `mealId`.
     - Validates `expectedPrice` against database `price`. Rejects with a 400 price mismatch error if they differ.
     - Creates Razorpay order and inserts a pending payment entry into `payment_table`.
  2. **`verifyAndProcessPaymentService`**:
     - Verifies Razorpay payment & HMAC signature.
     - Updates/creates entry in `payment_table` setting `paymentStatus: 'success'`.
     - Generates a random 256-bit token hash (`crypto.randomBytes(32).toString('hex')`).
     - Generates a QR code PNG image file on disk in `uploads/qrcodes/qr_<hash>.png`.
     - Inserts record into `meal_booking_table` with `userId`, `mealId`, `paymentId`, `activeMealDate`, `tokenQr`, `tokenHash`, and `tokenStatus: 'unused'`.
     - **Error Logging**: If meal booking insertion throws an error after payment succeeds, formats error details (with ISO timestamp & date, `userId`, `mealId`, `paymentId`, `gatewayOrderId`, `gatewayPaymentId`, `amount`, error stack trace) and logs it directly into `logs/app.log`.

### Controllers & Routes
- Created [payments.controllers.ts](file:///d:/Vaya/mess_backend/src/controllers/payments.controllers.ts): HTTP controllers handling `createPaymentOrderController` and `verifyPaymentController`.
- Created [payments.routes.ts](file:///d:/Vaya/mess_backend/src/routes/payments.routes.ts): Defines routes `POST /payments/create-order` and `POST /payments/verify`.
- Updated [server.ts](file:///d:/Vaya/mess_backend/src/server.ts): Registered `paymentsRoutes` under `/payments` route prefix.

---

## API Documentation

### 1. Create Razorpay Payment Order
**Endpoint**: `POST /payments/create-order`

**Request Body**:
```json
{
  "userId": 1,
  "mealId": 2,
  "expectedPrice": 60.00
}
```

**Response (Success - 200 OK)**:
```json
{
  "status": 200,
  "success": true,
  "data": {
    "paymentId": 12,
    "gatewayOrderId": "order_LXXXXXXXX",
    "amount": 60,
    "amountInPaise": 6000,
    "currency": "INR",
    "mealId": 2,
    "userId": 1
  }
}
```

**Response (Price Mismatch - 400 Bad Request)**:
```json
{
  "status": 400,
  "success": false,
  "message": "Price mismatch! Expected price: 99, but Database price for meal is: 60"
}
```

---

### 2. Verify Payment & Create Meal Booking
**Endpoint**: `POST /payments/verify`

**Request Body**:
```json
{
  "userId": 1,
  "mealId": 2,
  "gatewayOrderId": "order_LXXXXXXXX",
  "gatewayPaymentId": "pay_LYYYYYYYY",
  "razorpaySignature": "optional_hmac_signature",
  "expectedPrice": 60.00
}
```

**Response (Success - 200 OK)**:
```json
{
  "status": 200,
  "success": true,
  "data": {
    "success": true,
    "bookingCreated": true,
    "mealBookingId": 5,
    "paymentId": 12,
    "gatewayOrderId": "order_LXXXXXXXX",
    "gatewayPaymentId": "pay_LYYYYYYYY",
    "tokenHash": "d8f61e2a...",
    "tokenQr": "uploads/qrcodes/qr_d8f61e2a....png",
    "message": "Payment processed and meal booking created successfully"
  }
}
```

---

## Verification Results
- **TypeScript Typecheck**: Executed `npm run typecheck` - passed clean with **0 errors**.
