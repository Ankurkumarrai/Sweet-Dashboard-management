# 🍭 Sweet Shop Management System - TDD Kata

A comprehensive full-stack application built with Test-Driven Development principles for managing a sweet shop inventory. This project demonstrates modern web development practices, authentication, real-time updates, and beautiful UI design.

## 🚀 Features

### Core Functionality
- **User Authentication**: Secure registration and login with JWT tokens
- **Sweet Inventory Management**: Full CRUD operations for sweet products
- **Real-time Purchase System**: Instant inventory updates with purchase functionality
- **Advanced Search & Filtering**: Search by name, category, and price range
- **Role-based Access Control**: Admin and customer roles with different permissions
- **Responsive Design**: Beautiful UI that works on all devices

### Admin Features
- Add, edit, and delete sweet products
- Inventory restocking capabilities
- Real-time dashboard with key metrics
- Stock level monitoring and alerts

### Customer Features
- Browse and search sweet catalog
- Purchase products with quantity selection
- Real-time stock availability
- Intuitive shopping experience

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling and responsive design
- **Lucide React** for beautiful icons
- **Vite** for fast development and building

### Backend & Database
- **Supabase** for database, authentication, and real-time updates
- **PostgreSQL** with Row Level Security (RLS)
- **RESTful API** design patterns

### Testing
- **Vitest** for unit and integration testing
- **React Testing Library** for component testing
- **Test-Driven Development** (TDD) methodology

### Development Tools
- **TypeScript** for type safety
- **ESLint** for code linting
- **Git** for version control

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account (free tier available)

## 🚦 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/sweet-shop-tdd-kata.git
cd sweet-shop-tdd-kata
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings → API to get your project URL and anon key
3. Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Set Up the Database

In your Supabase dashboard, go to the SQL Editor and run the migration script located at `supabase/migrations/create_sweets_schema.sql`. This will:

- Create the necessary tables (`sweets`, `purchases`, `user_profiles`)
- Set up Row Level Security policies
- Insert sample data
- Create database triggers for automatic profile creation

### 5. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 6. Test Account Setup

To access admin features, create an account with the email `admin@sweetshop.com`. The system automatically assigns admin privileges to this email address.

## 🧪 Running Tests

### Run All Tests
```bash
npm test
```

### Run Tests with UI
```bash
npm run test:ui
```

### Run Tests Once (for CI)
```bash
npm run test:run
```

### Test Coverage
The test suite includes:
- Unit tests for custom hooks (`useAuth`, `useSweets`)
- Component tests for UI components
- Integration tests for user workflows
- TDD approach with red-green-refactor cycles

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── AuthForms.tsx   # Authentication forms
│   ├── Dashboard.tsx   # Main dashboard
│   ├── Header.tsx      # Application header
│   ├── SearchFilters.tsx # Search and filter controls
│   ├── SweetCard.tsx   # Individual sweet display
│   └── SweetForm.tsx   # Add/edit sweet form
├── hooks/              # Custom React hooks
│   ├── useAuth.ts      # Authentication logic
│   └── useSweets.ts    # Sweet management logic
├── lib/                # Utilities and configuration
│   └── supabase.ts     # Supabase client and types
├── test/               # Test files and utilities
│   ├── components/     # Component tests
│   ├── hooks/          # Hook tests
│   └── utils/          # Test utilities
└── App.tsx             # Main application component

supabase/
└── migrations/         # Database migration files
    └── create_sweets_schema.sql
```

## 🎨 Design System

### Color Palette
- **Primary**: Purple (#8B5CF6) - Main brand color
- **Secondary**: Emerald (#10B981) - Success states
- **Accent**: Pink (#EC4899) - Highlights and CTAs
- **Neutral**: Gray scale for text and backgrounds
- **Semantic**: Red (errors), Yellow (warnings), Green (success)

### Typography
- Clean, readable fonts with proper hierarchy
- Consistent spacing using 8px grid system
- Responsive text sizing

### Layout
- Mobile-first responsive design
- Card-based components for easy scanning
- Consistent spacing and alignment
- Intuitive navigation patterns

## 🔒 Security Features

- **Row Level Security (RLS)**: Database-level access control
- **JWT Authentication**: Secure token-based auth
- **Role-based Permissions**: Admin and customer role separation
- **Input Validation**: Client and server-side validation
- **SQL Injection Protection**: Parameterized queries

## 📊 Database Schema

### Tables

**users** (managed by Supabase Auth)
- User authentication data

**user_profiles**
- `id` (FK to auth.users)
- `full_name`
- `role` ('admin' | 'customer')
- Timestamps

**sweets**
- `id` (UUID, primary key)
- `name` (unique)
- `category`
- `price` (decimal)
- `quantity` (integer)
- `description`
- `image_url`
- Timestamps and audit fields

**purchases**
- `id` (UUID, primary key)
- `sweet_id` (FK to sweets)
- `user_id` (FK to auth.users)
- `quantity`
- `total_price`
- `created_at`

## 🚀 Deployment

### Building for Production

```bash
npm run build
```

### Deploy to Bolt Hosting (Recommended)

The application is configured for easy deployment to Bolt Hosting with automatic builds and deployments.

### Manual Deployment

The built files in the `dist` directory can be deployed to any static hosting service like:
- Vercel
- Netlify
- AWS S3 + CloudFront
- GitHub Pages

## 🤖 My AI Usage

### AI Tools Used
- **Claude Sonnet 4**: Used throughout the development process for:
  - Initial project architecture and setup
  - Component design and implementation
  - Test writing and TDD implementation
  - Database schema design
  - Code review and optimization suggestions

### How AI Impacted My Workflow
1. **Rapid Prototyping**: AI helped quickly generate boilerplate code and component structures
2. **Test Writing**: Generated comprehensive test cases following TDD principles
3. **Problem Solving**: Provided solutions for complex state management and API integration
4. **Code Quality**: Suggested improvements for performance and maintainability
5. **Documentation**: Assisted in creating comprehensive README and code documentation

### AI Usage Reflection
AI significantly accelerated development while maintaining high code quality. The TDD approach combined with AI assistance created a powerful workflow where:
- Tests were written first to define requirements
- AI generated initial implementations
- Manual refinement ensured code quality and business logic accuracy
- Continuous refactoring improved the codebase

The key was using AI as a sophisticated tool while maintaining human oversight for critical decisions, architecture choices, and business logic implementation.

## 🧰 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests in watch mode
- `npm run test:run` - Run tests once
- `npm run test:ui` - Run tests with UI
- `npm run lint` - Lint code
- `npm run typecheck` - Type checking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

If you encounter any issues or have questions:
1. Check the [Issues](https://github.com/yourusername/sweet-shop-tdd-kata/issues) page
2. Create a new issue with detailed description
3. Include steps to reproduce any bugs

---

Built with ❤️ using modern web technologies and TDD principles.