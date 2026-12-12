# 🎒 Bunk & Go
**Plan Smart. Split Easy. Travel Together.**

> **Academic Project Title:** *Bunk & Go: A Budget-Aware Group Trip Planning and Unified Booking Platform for College Students*

---

## 💡 Project Overview & Problem Statement
College students love going on weekend getaways and semester-break trips, but planning them across multiple apps creates constant friction:
- **Scattered Planning:** Searching for tourist spots, budget eateries, hostels, and local transport separately takes hours.
- **Strict Student Budgets:** Most travel platforms recommend expensive packages rather than optimizing plans around a tight per-head student budget.
- **Group Coordination & Bill Confusion:** Deciding where to go with a squad and tracking who paid for autos, food, or stays often gets messy.
- **Fragmented Bookings:** Reserving hostel beds, bike rentals, restaurant tables, and entry passes across different sites leads to lost tickets and scattered confirmations.

**Bunk & Go** solves all of this in **one unified full-stack platform**—allowing students to pick a destination (such as Chennai, Pondicherry, Ooty, or Kodaikanal), generate a budget-optimized day-by-day itinerary, collaborate and split bills inside a shared Group Trip Room, and book everything in a single checkout with an instant scannable QR Trip Pass.

---
<<<<<<< HEAD

LOGESH
LOGI 
=======
hariharan final
harihara fttgtga
>>>>>>> a8b826add468b62a79184ed001a8bba0f9ac2eb7
## ✨ Key Features
1. **Destination Explorer & Interactive Maps:**
   - Filter curated student-friendly **Tourist Spots**, **Budget Restaurants**, **Hostels/Stays**, and **Local Transport** by category and per-head cost.
   - View pinned locations and distances on an interactive **Leaflet.js / OpenStreetMap** view.
2. **Smart Budget & Day-Wise Itinerary Generator:**
   - Enter destination, trip duration (days), group size, and per-head budget to auto-generate a balanced day-by-day plan (`Morning`, `Afternoon`, `Evening`).
   - Automatically allocates student budgets across **Stay (35%)**, **Food (30%)**, **Transport (20%)**, and **Activities/Spots (15%)**.
3. **Group Trip Room & Bill Splitter:**
   - Create a private Trip Room and invite friends via a shareable code to vote on spots and customize the itinerary.
   - Log shared group expenses on the go and automatically calculate *"Who owes whom"*.
4. **Unified Booking Cart & QR Trip Pass:**
   - Add hostel stays, bike rentals, restaurant table reservations, and activity passes into a single cart.
   - Complete checkout via **Razorpay Test Mode** and receive a downloadable, scannable **QR e-Ticket Pass**.
5. **Student Auth & Admin Management:**
   - Secure JWT authentication tailored for college students (`college_name` verification).
   - Admin dashboard to add and manage destinations, places, pricing, and availability.

---

## 🛠️ Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, React Router, Leaflet.js, Axios, `qrcode.react`
- **Backend:** Node.js, Express.js (REST API)
- **Database:** PostgreSQL (Neon / Supabase) with Prisma ORM
- **Authentication & Payments:** JSON Web Tokens (JWT) & Razorpay Sandbox

---

## 👥 Team & Module Ownership (5-Member Architecture)

| Member | Role | Assigned Module Folders | Core Responsibilities |
| :--- | :--- | :--- | :--- |
| **Member 1** | Frontend Lead | `client/src/modules/explorer/` | City search, place/food/stay/transport filters, and Leaflet.js map view |
| **Member 2** | Full-Stack Developer | `client/src/modules/planner/`<br>`server/src/modules/trips/` | Day-wise itinerary timeline, Group Trip Room voting, and bill splitter |
| **Member 3** | Backend & DB Lead | `prisma/schema.prisma`<br>`server/src/modules/destinations/` | PostgreSQL schema, destination seed data, and budget allocation engine |
| **Member 4** | Full-Stack Developer | `client/src/modules/booking/`<br>`server/src/modules/bookings/` | Unified booking cart, Razorpay checkout integration, and QR Trip Pass |
| **Member 5** | Auth, Admin & DevOps | `server/src/modules/auth/`<br>`client/src/modules/admin/`<br>`client/src/components/common/` | JWT login/signup, shared layout, Admin place manager, Git PRs & deployment |

---
HARIHARAN A C

## 🚀 Getting Started (Local Setup)

### 1. Clone the Repository
```bash
git clone [https://github.com/](https://github.com/)<your-username>/bunk-and-go.git
cd bunk-and-go
HI THIS IS NITHISH KUMAR 