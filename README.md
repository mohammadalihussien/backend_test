# E-Commerce Backend API

A robust backend service built with **NestJS**, **PostgreSQL**, and **Prisma**, following **Domain-Driven Design (DDD)** principles. This API provides user authentication with JWT, role-based access control, and comprehensive product management with multi-image handling.

## 🏗️ Architecture

This project follows **Domain-Driven Design (DDD)** with clear separation of concerns:

```
src/
├── domain/              # Business logic & entities
│   ├── user/           # User aggregate
│   │   ├── entities/   # User entity
│   │   ├── value-objects/  # Email, Password
│   │   └── repositories/   # User repository interface
│   └── product/        # Product aggregate
│       ├── entities/   # Product entity
│       ├── value-objects/  # ProductImage
│       ├── services/   # Product domain service
│       └── repositories/   # Product repository interface
├── application/        # Use cases & orchestration
│   ├── auth/          # Authentication use cases
│   └── product/       # Product use cases
├── infrastructure/    # External concerns
│   ├── persistence/   # Prisma repositories
│   └── storage/       # File storage service
├── presentation/      # API layer
│   ├── auth/         # Auth controllers & DTOs
│   └── product/      # Product controllers & DTOs
└── modules/          # NestJS modules
```

### DDD Layers:

1. **Domain Layer**: Pure business logic, entities, value objects, domain services
2. **Application Layer**: Use cases that orchestrate domain operations
3. **Infrastructure Layer**: Database, file storage, external services
4. **Presentation Layer**: HTTP controllers, DTOs, validation

## ✨ Features

### Authentication & Authorization
- ✅ User registration with email/password
- ✅ JWT-based authentication
- ✅ Role-based access control (MERCHANT, CUSTOMER)
- ✅ Password hashing with bcrypt
- ✅ Email validation
- ✅ Secure token expiration

### Product Management
- ✅ Create products with 1-5 images (MERCHANT only)
- ✅ Edit product details (name, description, price, stock)
- ✅ Upload multiple images (max 5 total)
- ✅ Delete specific images
- ✅ Manual image reordering
- ✅ Automatic image reordering after deletion
- ✅ Owner-only editing (merchants can only edit their own products)
- ✅ Physical file cleanup (deleted images removed from storage)

### Business Rules (Enforced in Domain Layer)
- ✅ Minimum 1 image per product
- ✅ Maximum 5 images per product
- ✅ Email format validation
- ✅ Password minimum 6 characters
- ✅ Only MERCHANT role can create/edit products
- ✅ Only product owner can edit their products
- ✅ Price and stock must be non-negative

### API Documentation
- ✅ Interactive Swagger UI at `/api`
- ✅ Complete request/response examples
- ✅ JWT authentication support in Swagger
- ✅ File upload testing in Swagger UI
- ✅ Error response documentation

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL (v14+)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd backend-test
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
# Copy example env file
cp .env.example .env

# Edit .env with your database credentials
DATABASE_URL="postgresql://username:password@localhost:5432/backend_test?schema=public"
JWT_SECRET="your-secret-key-here"
JWT_EXPIRATION="1h"
PORT=3000
NODE_ENV="development"
```

4. **Set up the database**
```bash
# Generate Prisma client
npx prisma generate

# Create database schema
npx prisma db push
```

5. **Start the development server**
```bash
npm run start:dev
```

The application will be running at:
- **API**: http://localhost:3000
- **Swagger UI**: http://localhost:3000/api

## 📚 API Endpoints

### Authentication

#### Register User
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "merchant@example.com",
  "password": "SecurePass123",
  "role": "MERCHANT"
}
```

#### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "merchant@example.com",
  "password": "SecurePass123"
}

# Response
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "merchant@example.com",
    "role": "MERCHANT"
  }
}
```

### Products (MERCHANT only)

#### Create Product
```bash
POST /products
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data

name: Gaming Laptop
description: High-performance gaming laptop
price: 2499.99
stock: 15
images: @image1.jpg
images: @image2.jpg
images: @image3.jpg
```

#### Edit Product
```bash
PATCH /products/:id
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data

# Update fields (all optional)
name: Updated Name
description: Updated description
price: 149.99
stock: 25

# Add new images
images: @new-image.jpg

# Delete images by order number
deleteImageOrders: 0,2
```

## 🧪 Testing with Swagger UI

1. Navigate to http://localhost:3000/api
2. Click **"Authorize"** button
3. Enter your JWT token: `Bearer <your-token>`
4. Test endpoints with the **"Try it out"** button

### Example Testing Flow:

1. **Register** a merchant user
2. **Login** to get JWT token
3. **Authorize** in Swagger with the token
4. **Create** a product with images
5. **Edit** the product (update details, add/delete images)

## 🗄️ Database Schema

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  role      Role
  products  Product[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Product {
  id          String         @id @default(uuid())
  name        String
  description String
  price       Float
  stock       Int
  merchantId  String
  merchant    User           @relation(fields: [merchantId], references: [id])
  images      ProductImage[]
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
}

model ProductImage {
  id        String   @id @default(uuid())
  url       String
  order     Int
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
}

enum Role {
  MERCHANT
  CUSTOMER
}
```

## 📁 Project Structure

### Key Files

- **`src/main.ts`** - Application entry point, Swagger configuration
- **`src/app.module.ts`** - Root module
- **`prisma/schema.prisma`** - Database schema
- **`.env`** - Environment configuration

### Domain Layer
- **User Entity**: Business logic for user management
- **Product Entity**: Business logic for products
- **Value Objects**: Email, Password, ProductImage
- **Domain Services**: ProductDomainService for complex operations

### Application Layer
- **Use Cases**: RegisterUser, LoginUser, CreateProduct, EditProduct
- **DTOs**: Data transfer objects for use cases

### Infrastructure Layer
- **Repositories**: UserRepository, ProductRepository (Prisma implementations)
- **File Storage**: FileStorageService for image uploads

### Presentation Layer
- **Controllers**: AuthController, ProductController
- **DTOs**: Request validation with class-validator
- **Guards**: JwtAuthGuard, RolesGuard

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Role-Based Access Control**: MERCHANT and CUSTOMER roles
- **Ownership Validation**: Users can only edit their own products
- **Input Validation**: class-validator for all DTOs
- **CORS Enabled**: Configurable cross-origin requests

## 🛠️ Technologies Used

- **NestJS** - Progressive Node.js framework
- **TypeScript** - Type-safe JavaScript
- **PostgreSQL** - Relational database
- **Prisma** - Modern ORM
- **Passport JWT** - Authentication strategy
- **bcrypt** - Password hashing
- **class-validator** - DTO validation
- **Multer** - File upload handling
- **Swagger** - API documentation

## 📝 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/db` |
| `JWT_SECRET` | Secret key for JWT signing | `your-secret-key` |
| `JWT_EXPIRATION` | Token expiration time | `1h` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |

## 🎯 Business Rules

All business rules are enforced in the **domain layer** following DDD principles:

### User Rules
- Email must be valid format
- Password minimum 6 characters
- Email must be unique

### Product Rules
- Must have 1-5 images (enforced at all times)
- Price must be non-negative
- Stock must be non-negative
- Only MERCHANT role can create products
- Only product owner can edit

### Image Rules
- Minimum 1 image per product
- Maximum 5 images per product
- Deleted images are physically removed from storage
- Images are automatically reordered after deletion

## 🔄 Image Management

### Upload Images
```bash
# Add new images to existing product
curl -X PATCH http://localhost:3000/products/{id} \
  -H "Authorization: Bearer TOKEN" \
  -F "images=@img1.jpg" \
  -F "images=@img2.jpg"
```

### Delete Images
```bash
# Delete images at positions 0 and 2
curl -X PATCH http://localhost:3000/products/{id} \
  -H "Authorization: Bearer TOKEN" \
  -F "deleteImageOrders=0,2"
```

### Replace Images
```bash
# Delete old images and add new ones
curl -X PATCH http://localhost:3000/products/{id} \
  -H "Authorization: Bearer TOKEN" \
  -F "deleteImageOrders=0" \
  -F "images=@new-image.jpg"
```

### Reorder Images
```bash
# Reorder all images - must include ALL current images with new order positions
curl -X PATCH http://localhost:3000/products/{id} \
  -H "Authorization: Bearer TOKEN" \
  -F 'reorderImages=[{"url":"/uploads/products/img1.jpg","order":2},{"url":"/uploads/products/img2.jpg","order":0},{"url":"/uploads/products/img3.jpg","order":1}]'
```

## 🐛 Error Handling

The API returns proper HTTP status codes with descriptive error messages:

- **400 Bad Request**: Validation errors, business rule violations
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: Insufficient permissions or not product owner
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Unexpected server errors

### Example Error Response
```json
{
  "statusCode": 400,
  "message": "Cannot delete 5 images. Product must have at least 1 image",
  "error": "Bad Request"
}
```

## 📦 Available Scripts

```bash
# Development
npm run start:dev        # Start with hot-reload

# Production
npm run build           # Build for production
npm run start:prod      # Run production build

# Database
npx prisma generate     # Generate Prisma client
npx prisma db push      # Push schema to database
npx prisma studio       # Open Prisma Studio GUI

# Code Quality
npm run lint            # Run ESLint
npm run format          # Format code with Prettier
```

## 🏆 DDD Implementation Highlights

### Separation of Concerns
- **Domain logic** is isolated from infrastructure
- **Business rules** are enforced in entities and domain services
- **Use cases** orchestrate operations without business logic
- **Controllers** handle HTTP concerns only

### Repository Pattern
- Interfaces defined in domain layer
- Implementations in infrastructure layer
- Easy to swap database implementations

### Value Objects
- **Email**: Validates email format
- **Password**: Handles hashing and verification
- **ProductImage**: Encapsulates image URL and order

### Domain Services
- **ProductDomainService**: Handles complex product operations
  - Add images with validation
  - Delete images with reordering
  - Replace images at specific positions
  - Reorder images manually

## 🔮 Future Enhancements

- [ ] Product search and filtering
- [ ] Pagination for product listings
- [ ] Product categories
- [ ] Product reviews and ratings
- [ ] Inventory management
- [ ] Order processing
- [ ] Payment integration


## 👨‍💻 Author

Built with Mohammed Ali Hussien following Domain-Driven Design principles and best practices.

---

**Happy Coding! 🚀**
