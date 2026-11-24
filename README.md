# Royalgrandin Resort — Admin Console

A modern, standalone administration dashboard and content management system for **Royalgrandin Resort** (Maredumilli, Andhra Pradesh), built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **MongoDB Atlas**.

---

## 🚀 Features

- **Dashboard & KPIs**: Real-time revenue metrics, occupancy rates, ADR, upcoming check-ins/check-outs, and booking conversion tracking.
- **Bookings Management**: Complete reservation lifecycle (All, Confirmed, Completed, Cancelled, Refunded) with instant status updates and guest lookup.
- **Rooms & Inventory**: Full room catalog (Forest Suites, Jungle Villas, etc.), dynamic night pricing, amenities, and real-time inventory allocation.
- **Packages & Experiences**: Custom stay packages, inclusions, seasonal pricing, and local safari/trekking excursion manager.
- **Guest Profiles & CRM**: Centralized guest directory, booking histories, contact information, and spending analytics.
- **Payments & Billing**: Transaction history, Razorpay gateway reconciliation, refund processing, and invoice generation.
- **Media & Cloudinary Library**: Direct asset uploads, CDN image optimization, media categorization, and gallery management.
- **Reviews & Ratings**: Guest testimonials, ratings moderation, and spotlighting Indian traveler reviews.
- **SEO & Marketing**: Meta titles, canonicals, OpenGraph previews, coupon codes, and newsletter subscriber exports.
- **Resort Settings & Policies**: Contact details, social links, cancellation terms, privacy policies, and brand assets.
- **Role-Based Security**: Cryptographically signed HttpOnly cookie sessions, protected API endpoints, and brute-force prevention.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19, Lucide Icons, Recharts
- **Styling**: Tailwind CSS v4
- **Database**: MongoDB Atlas via Mongoose
- **Cloud Storage**: Cloudinary SDK
- **Authentication**: Secure Session Cookies & Middleware Route Guard

---

## ⚙️ Getting Started

### 1. Prerequisites

- Node.js 20+ installed
- MongoDB Atlas cluster URL
- Cloudinary credentials (optional, for asset uploads)

### 2. Environment Setup

Clone the repository and copy the environment template:

```bash
git clone https://github.com/SaiDinesh012/resort-admin.git
cd resort-admin
cp .env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# MongoDB Atlas Database URI
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/resort_booking?retryWrites=true&w=majority

# Backend Express API URL
NEXT_PUBLIC_API_URL=https://resort-booking-1bou.onrender.com/api

# Public Guest Website
NEXT_PUBLIC_SITE_URL=https://royalgrandin.com

# Cloudinary Storage
CLOUDINARY_CLOUD_NAME=dewdakkvj
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dewdakkvj

# Auth Secret
ADMIN_SESSION_SECRET=your_secure_secret_key
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

---

## 🔒 Default Admin Credentials

Default credentials for initial setup:
- **Email**: `admingrandin12@gmail.com`
- **Password**: Configured in MongoDB `Setting` document or via seeding.

---

## 📦 Production Build

```bash
npm run build
npm start
```

---

## 🛡️ License

Private and confidential — Property of Royalgrandin Resort.
