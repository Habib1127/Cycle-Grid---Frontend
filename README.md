# ♻️ CycleGrid - Frontend
 
Smart Waste Collection & Recycling Platform
 
## 🔗 Links
 
| Name | Link |
|---|---|
| Live Website | [Click here](https://cycle-grid-frontend.vercel.app) |
| Back-end Repo | [Click here](https://github.com/Habib1127/Cycle-Grid---Backend) |
| Back end Website | [Click here](https://cycle-grid-backend.onrender.com) |

 
## 📖 About
 
CycleGrid helps homes and businesses request waste pickup. The company can manage collection and recycling from one place.
 
## 👥 User Roles
 
| Role | What they can do | Dashboard |
|---|---|---|
| Customer | Request pickup, track status, pay | `/dashboard` |
| Operator | Schedule, collect and record recycling | `/operator/dashboard` |
| Admin | Manage categories, areas, operators and requests | `/admin/dashboard` |
 
## ✨ Features
 
- Email and Google login
- Role based dashboards
- Multi-step pickup request
- Stripe payment
- AI recycling assistant
- In-app notifications
- Charts, search and filters
- Responsive design
 
## 🛠️ Tech Stack
 
| Tool | Use |
|---|---|
| Next.js (App Router) | Framework |
| TypeScript | Language |
| Tailwind CSS | Styling |
| Better Auth | Login |
| Recharts | Charts |
| Lucide React | Icons |
 
## 📄 Public Pages
 
| Route | Page |
|---|---|
| `/` | Home |
| `/about` | About Us |
| `/services` | Services |
| `/waste-categories` | Waste Categories |
| `/login` | Login |
| `/register` | Register |
| `/privacy` | Privacy Policy |
| `/terms` | Terms and Conditions |
 
## 🚀 Run Locally
 
```bash
npm install
cp .env.example .env.local
npm run dev
```
 
Open `http://localhost:3001`. The backend must be running too.
 
## 🔑 Environment Variable
 
| Name | Example |
|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000` |
 