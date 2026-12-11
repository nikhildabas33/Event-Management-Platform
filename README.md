# 🎟️ Eventra – Event Management & Registration Platform

**Eventra** is a full-stack event management platform that enables organizations to create, customize, publish, and manage events without writing code. It provides a complete solution for event creation, public registration, ticket generation, and participant management through an intuitive dashboard.

Organizations can build customized event landing pages, design dynamic registration forms, manage ticket capacity, and track registrations, while platform administrators can monitor and manage the entire system.

## ✨ Key Features

### 🏢 Organization Management
- Organization registration and secure login.
- JWT-based authentication with bcrypt password hashing.
- Dedicated organization dashboard.
- Profile management and event analytics.

### 📅 Event Management
- Guided 3-step event creation wizard.
- Create, edit, publish, unpublish, close, and cancel events.
- Support for online and offline events.
- Custom event banners, logos, images, and promotional videos.
- Unique public event URLs using SEO-friendly slugs.

### 🎨 Custom Landing Page Builder
- Two customizable templates: Classic and Modern.
- Live landing page preview.
- Customizable themes, colors, fonts, and backgrounds.
- Add, edit, hide, remove, and reorder sections.
- Sections include About, Highlights, Schedule, Speakers, Sponsors, Venue, FAQs, Contact, and Custom.

### 📝 Dynamic Registration Form Builder
- Create customized registration forms.
- Supports 10 field types:
  - Text
  - Textarea
  - Email
  - Phone
  - Number
  - Select
  - Radio
  - Checkbox
  - Date
  - File
- Required field settings and validation rules.
- Configurable options and input restrictions.
- Server-side and client-side validation.

### 🎫 Ticket & Registration Management
- Multiple ticket categories and capacity management.
- Registration opening and closing dates.
- Automatic registration cutoff when capacity is reached.
- Unique registration IDs.
- QR-coded tickets with print and download options.
- Registration confirmation page and email integration.

### 📊 Analytics & Participant Management
- Event registration statistics.
- Registration trends and category-wise analytics.
- Participant search and filtering.
- Detailed participant information.
- Export participant data to CSV.

### 🛡️ Admin Panel
- Separate administrator authentication.
- Platform-wide statistics.
- Organization management and activation controls.
- View and manage all platform events.
- Take down, restore, or delete events.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | REST APIs, Axios |
| Image Upload | Cloudinary, Local Storage |
| Email | Nodemailer, SMTP |
| QR Code | qrcode |
| Deployment | Vercel, Render |

## 📁 Project Structure

```text
Eventra/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   └── pages/
│   │       └── event/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed/
│   │   └── utils/
│   ├── uploads/
│   └── package.json
│
├── .env.example
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Eventra.git
cd Eventra
```

### 2. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory by copying `.env.example`.

```bash
cp .env.example .env
```

Configure the required variables if you want to use external services.

| Variable | Description |
|---|---|
| PORT | Backend server port |
| CLIENT_URL | Frontend application URL |
| JWT_SECRET | JWT signing secret |
| JWT_EXPIRES_IN | Token expiration |
| MONGODB_URI | MongoDB connection string |
| SMTP_HOST | SMTP server host |
| SMTP_PORT | SMTP server port |
| SMTP_USER | SMTP username |
| SMTP_PASS | SMTP password |
| MAIL_FROM | Sender email address |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name |
| CLOUDINARY_API_KEY | Cloudinary API key |
| CLOUDINARY_API_SECRET | Cloudinary API secret |

**Note:** Eventra supports local fallback configurations. When external MongoDB, Cloudinary, or SMTP credentials are not configured, it uses embedded MongoDB, local file storage, and console-based email logging respectively.

### 4. Start the Backend

Open a terminal and run:

```bash
npm --prefix server run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 5. Start the Frontend

Open another terminal and run:

```bash
npm --prefix client run dev
```

Frontend runs at:

```text
http://localhost:5173
```

Open the frontend URL in your browser to start using Eventra.

## 🔐 Demo Credentials

The application automatically seeds demo accounts and sample event data on its first start.

| Role | Email | Password |
|---|---|---|
| Organization | demo@eventra.app | Demo@12345 |
| Admin | admin@eventra.app | Admin@12345 |

**Sample Event:** `techfest-2027`

> These are development/demo credentials. Change them before any public deployment.

## 🔌 API Overview

All backend endpoints use `/api` as the base path.

| Module | Endpoint | Method |
|---|---|---|
| Authentication | `/auth/register` | POST |
| Authentication | `/auth/login` | POST |
| Authentication | `/auth/me` | GET |
| Dashboard | `/dashboard` | GET |
| Events | `/events` | GET, POST |
| Event Details | `/events/:id` | GET, PUT, DELETE |
| Landing Page | `/events/:id/landing` | PUT |
| Registration Form | `/events/:id/form` | PUT |
| Tickets | `/events/:id/tickets` | PUT |
| Event Statistics | `/events/:id/stats` | GET |
| Participants | `/events/:id/participants` | GET |
| CSV Export | `/events/:id/participants/export` | GET |
| Public Event | `/public/events/:slug` | GET |
| Public Registration | `/public/events/:slug/register` | POST |
| QR Ticket | `/public/tickets/:registrationId` | GET |
| Image Upload | `/upload` | POST |

Admin endpoints are available under `/admin/*`.

## ☁️ Deployment

**Frontend – Vercel**
- Set the project root directory to `client`.
- Build command: `npm run build`
- Output directory: `dist`
- Configure `VITE_API_URL` with your deployed backend API URL.

**Backend – Render**
- Set the project root directory to `server`.
- Start command: `npm start`
- Configure `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`.
- Configure SMTP and Cloudinary credentials if required.

Use MongoDB Atlas for persistent production database storage.

## 🧪 Testing & Verification

The application was manually verified through end-to-end workflows, including:

- Organization registration and login.
- Event creation and publishing.
- Landing page and dynamic form configuration.
- Public event registration.
- Duplicate email validation.
- Ticket generation and QR code verification.
- Participant search and CSV export.
- Admin authentication and event management.
- Role-based access control.
- Frontend production build.

## 🔮 Future Improvements

- Drag-and-drop landing page section reordering.
- Actual file storage for registration form file uploads.
- Automated unit and integration testing.
- Atomic registration capacity updates for high-concurrency scenarios.
- Enhanced email delivery and notification management.

## 👨‍💻 Author

**Nikhil Dabas**

B.Tech Computer Science & Engineering

- GitHub: [@nikhildabas33](https://github.com/nikhildabas33)
- LinkedIn: [nikhildabas](https://linkedin.com/in/dabasnikhil)

---

⭐ If you find this project interesting, consider giving the repository a star!
