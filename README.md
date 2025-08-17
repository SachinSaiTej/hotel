# Tiffin Order Management System

A modern, real-time order management system built with Next.js 14, TypeScript, and TailwindCSS. Designed for tiffin services to efficiently manage orders between cashiers and receivers.

## 🚀 Features

### Core Functionality
- **Real-time Order Management**: Orders appear instantly on receiver dashboard using Server-Sent Events
- **Quick Order Entry**: Streamlined cashier interface for fast order processing
- **Comprehensive Analytics**: Daily metrics, trends, and performance insights with interactive charts
- **Search & Filter**: Advanced filtering by customer name, order number, and meal type
- **Dark Mode Support**: Modern UI with light and dark theme options
- **Responsive Design**: Optimized for desktop and mobile devices

### Order Features
- Auto-generated order numbers
- Customer name and contact management
- Parcel count tracking
- Meal type classification (Vegetarian/Non-Vegetarian)
- Special notes for custom requirements
- Timestamp tracking for all orders

### Analytics Dashboard
- **Today's Metrics**: Total orders, parcels, and meal type distribution
- **Peak Hour Analysis**: Identifies busiest times of the day
- **7-Day Trends**: Historical data with interactive charts
- **Data Export**: CSV export functionality for reporting
- **Real-time Updates**: Auto-refreshing dashboard every 30 seconds

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + shadcn/ui components
- **Database**: SQLite (development) / PostgreSQL (production ready)
- **ORM**: Prisma
- **Charts**: Recharts
- **Real-time**: Server-Sent Events (SSE)
- **Notifications**: Sonner (toast notifications)
- **Icons**: Lucide React
- **Date Handling**: date-fns

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tiffin-order-management
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Create and migrate database
   npx prisma db push
   ```

4. **Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="file:./dev.db"
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open in browser**
   Navigate to `http://localhost:3000`

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js 14 App Router
│   ├── api/               # API routes
│   │   ├── orders/        # Order CRUD operations
│   │   │   ├── route.ts   # GET/POST orders
│   │   │   └── stream/    # Server-Sent Events
│   │   └── analytics/     # Analytics data
│   ├── cashier/           # Cashier dashboard
│   ├── receiver/          # Receiver dashboard
│   ├── analytics/         # Analytics dashboard
│   ├── layout.tsx         # Root layout with navigation
│   └── page.tsx           # Home page
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── navigation.tsx     # Main navigation
│   ├── theme-provider.tsx # Dark mode support
│   └── theme-toggle.tsx   # Theme switcher
├── lib/
│   ├── prisma.ts          # Prisma client setup
│   └── utils.ts           # Utility functions
└── prisma/
    └── schema.prisma      # Database schema
```

## 🎯 Usage

### For Cashiers
1. Navigate to `/cashier`
2. Fill in customer details:
   - Customer name (required)
   - Number of parcels (1-100)
   - Meal type (Vegetarian/Non-Vegetarian)
   - Special notes (optional)
3. Submit the order
4. Receive instant confirmation with order number

### For Receivers
1. Navigate to `/receiver`
2. View real-time order updates
3. Use search to find specific orders
4. Filter by meal type
5. Orders automatically appear without refresh

### For Analytics
1. Navigate to `/analytics`
2. View today's key metrics
3. Analyze hourly order patterns
4. Review 7-day trends
5. Export data for reporting

## 🔄 Real-time Updates

The system uses Server-Sent Events (SSE) for real-time communication:
- New orders appear instantly on receiver dashboard
- Connection status indicator shows real-time connectivity
- Automatic fallback to polling if SSE connection fails
- Toast notifications for new incoming orders

## 📊 Database Schema

```sql
model Order {
  id           String   @id @default(cuid())
  orderNumber  Int      @unique
  customerName String
  parcelsCount Int
  mealType     MealType
  specialNotes String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

enum MealType {
  VEG
  NON_VEG
}
```

## 🚀 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set up PostgreSQL database (Vercel Postgres)
4. Update `DATABASE_URL` environment variable
5. Deploy

### Self-hosting
1. Build the application: `npm run build`
2. Set up PostgreSQL database
3. Run migrations: `npx prisma db push`
4. Start the server: `npm start`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Check existing documentation
- Review the troubleshooting section below

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure SQLite file permissions are correct
   - Run `npx prisma db push` to recreate database

2. **Real-time Updates Not Working**
   - Check browser console for SSE connection errors
   - Verify server is running and accessible
   - System falls back to polling automatically

3. **Build Errors**
   - Clear `.next` folder: `rm -rf .next`
   - Reinstall dependencies: `rm -rf node_modules && npm install`
   - Check TypeScript errors: `npm run type-check`

## 📈 Performance

- **SSE Connection**: Efficient real-time updates with minimal server load
- **Optimized Queries**: Indexed database queries for fast performance
- **Client-side Caching**: React state management for smooth user experience
- **Responsive Design**: Optimized for various screen sizes and devices