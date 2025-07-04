# Complete Guide to REST APIs

REST (Representational State Transfer) is an architectural style for designing networked applications. This comprehensive guide covers REST concepts, design principles, implementation, and best practices with practical examples.

## Table of Contents
1. [What is REST?](#what-is-rest)
2. [REST Principles](#rest-principles)
3. [HTTP Methods](#http-methods)
4. [Status Codes](#status-codes)
5. [URL Design](#url-design)
6. [Request and Response Format](#request-and-response-format)
7. [Authentication](#authentication)
8. [Error Handling](#error-handling)
9. [Versioning](#versioning)
10. [Testing REST APIs](#testing-rest-apis)
11. [Implementation Examples](#implementation-examples)
12. [Best Practices](#best-practices)
13. [Tools and Resources](#tools-and-resources)

---

## What is REST?

REST (Representational State Transfer) is an architectural style that defines a set of constraints for creating web services. RESTful web services allow requesting systems to access and manipulate textual representations of web resources using a uniform and predefined set of stateless operations.

### Key Characteristics:
- **Stateless:** Each request contains all information needed to process it
- **Client-Server:** Separation of concerns between client and server
- **Cacheable:** Responses can be cached to improve performance
- **Uniform Interface:** Consistent way to interact with resources
- **Layered System:** Architecture can be composed of hierarchical layers

### REST vs SOAP vs GraphQL

| Feature | REST | SOAP | GraphQL |
|---------|------|------|---------|
| **Protocol** | HTTP | HTTP, SMTP, TCP | HTTP |
| **Data Format** | JSON, XML | XML | JSON |
| **Flexibility** | High | Low | Very High |
| **Caching** | Built-in | Limited | Complex |
| **Learning Curve** | Easy | Steep | Moderate |
| **Use Case** | Web APIs | Enterprise | Complex queries |

---

## REST Principles

### 1. Client-Server Architecture
The client and server are separate entities that communicate over a network.

```
Client (Web Browser, Mobile App) ←→ Server (REST API)
```

### 2. Stateless
Each request must contain all information needed to understand and process the request.

```http
# Bad - Stateful (relies on server-side session)
GET /api/next-page

# Good - Stateless (contains all needed info)
GET /api/users?page=2&limit=10
```

### 3. Cacheable
Responses should be cacheable when appropriate to improve performance.

```http
# Response with cache headers
HTTP/1.1 200 OK
Cache-Control: max-age=3600
ETag: "abc123"
Content-Type: application/json

{
  "id": 1,
  "name": "John Doe"
}
```

### 4. Uniform Interface
Consistent methods and conventions for interacting with resources.

### 5. Layered System
The architecture can include multiple layers (load balancers, proxies, etc.).

### 6. Code on Demand (Optional)
Server can send executable code to the client.

---

## HTTP Methods

HTTP methods define the type of operation to be performed on resources.

### GET - Retrieve Resource
```http
# Get all users
GET /api/users

# Get specific user
GET /api/users/123

# Get user's posts
GET /api/users/123/posts
```

**Characteristics:**
- Safe: No side effects
- Idempotent: Multiple identical requests have same effect
- Cacheable: Responses can be cached

### POST - Create Resource
```http
# Create new user
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Characteristics:**
- Not safe: Has side effects
- Not idempotent: Multiple requests create multiple resources
- Not cacheable: Responses typically not cached

### PUT - Update/Replace Resource
```http
# Update entire user resource
PUT /api/users/123
Content-Type: application/json

{
  "name": "John Smith",
  "email": "johnsmith@example.com",
  "age": 30
}
```

**Characteristics:**
- Not safe: Has side effects
- Idempotent: Multiple identical requests have same effect
- Not cacheable: Responses typically not cached

### PATCH - Partial Update
```http
# Update specific fields
PATCH /api/users/123
Content-Type: application/json

{
  "name": "John Smith"
}
```

**Characteristics:**
- Not safe: Has side effects
- Not necessarily idempotent: Depends on implementation
- Not cacheable: Responses typically not cached

### DELETE - Remove Resource
```http
# Delete user
DELETE /api/users/123
```

**Characteristics:**
- Not safe: Has side effects
- Idempotent: Multiple identical requests have same effect
- Not cacheable: Responses typically not cached

### HEAD - Get Headers Only
```http
# Get headers without body
HEAD /api/users/123
```

**Characteristics:**
- Safe: No side effects
- Idempotent: Multiple identical requests have same effect
- Used for checking resource existence or metadata

### OPTIONS - Get Allowed Methods
```http
# Get allowed methods for resource
OPTIONS /api/users/123
```

**Response:**
```http
HTTP/1.1 200 OK
Allow: GET, POST, PUT, DELETE, HEAD, OPTIONS
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
```

---

## Status Codes

HTTP status codes indicate the result of the HTTP request.

### 1xx - Informational
- **100 Continue:** Request received, continue with request
- **101 Switching Protocols:** Server switching protocols

### 2xx - Success
- **200 OK:** Request successful
- **201 Created:** Resource created successfully
- **202 Accepted:** Request accepted for processing
- **204 No Content:** Request successful, no content to return
- **206 Partial Content:** Partial content delivered

### 3xx - Redirection
- **301 Moved Permanently:** Resource permanently moved
- **302 Found:** Resource temporarily moved
- **304 Not Modified:** Resource not modified since last request
- **307 Temporary Redirect:** Temporary redirect
- **308 Permanent Redirect:** Permanent redirect

### 4xx - Client Error
- **400 Bad Request:** Invalid request syntax
- **401 Unauthorized:** Authentication required
- **403 Forbidden:** Access denied
- **404 Not Found:** Resource not found
- **405 Method Not Allowed:** HTTP method not allowed
- **409 Conflict:** Request conflicts with current state
- **422 Unprocessable Entity:** Validation errors
- **429 Too Many Requests:** Rate limit exceeded

### 5xx - Server Error
- **500 Internal Server Error:** Generic server error
- **501 Not Implemented:** Method not implemented
- **502 Bad Gateway:** Invalid response from upstream
- **503 Service Unavailable:** Service temporarily unavailable
- **504 Gateway Timeout:** Gateway timeout

### Common Usage Examples

```http
# Successful resource retrieval
GET /api/users/123
HTTP/1.1 200 OK

# Successful resource creation
POST /api/users
HTTP/1.1 201 Created
Location: /api/users/124

# Resource not found
GET /api/users/999
HTTP/1.1 404 Not Found

# Validation error
POST /api/users
HTTP/1.1 422 Unprocessable Entity
{
  "error": "Validation failed",
  "details": {
    "email": ["Email is required"]
  }
}
```

---

## URL Design

Well-designed URLs are intuitive, consistent, and follow RESTful conventions.

### Resource Naming Conventions

#### Use Nouns, Not Verbs
```http
# Good - Nouns
GET /api/users
POST /api/users
GET /api/products

# Bad - Verbs
GET /api/getUsers
POST /api/createUser
GET /api/retrieveProducts
```

#### Use Plural Nouns
```http
# Good - Plural
GET /api/users
GET /api/products
GET /api/orders

# Bad - Singular
GET /api/user
GET /api/product
GET /api/order
```

#### Hierarchical Relationships
```http
# User's posts
GET /api/users/123/posts

# Specific post by user
GET /api/users/123/posts/456

# Comments on a post
GET /api/posts/456/comments

# Specific comment
GET /api/posts/456/comments/789
```

### URL Structure Examples

#### Basic CRUD Operations
```http
# Users resource
GET    /api/users           # Get all users
POST   /api/users           # Create new user
GET    /api/users/123       # Get specific user
PUT    /api/users/123       # Update user (full)
PATCH  /api/users/123       # Update user (partial)
DELETE /api/users/123       # Delete user
```

#### Nested Resources
```http
# User's posts
GET    /api/users/123/posts       # Get user's posts
POST   /api/users/123/posts       # Create post for user
GET    /api/users/123/posts/456   # Get specific post
PUT    /api/users/123/posts/456   # Update post
DELETE /api/users/123/posts/456   # Delete post
```

#### Query Parameters
```http
# Filtering
GET /api/users?status=active
GET /api/users?role=admin&status=active

# Sorting
GET /api/users?sort=name
GET /api/users?sort=created_at&order=desc

# Pagination
GET /api/users?page=2&limit=10
GET /api/users?offset=20&limit=10

# Field selection
GET /api/users?fields=id,name,email

# Search
GET /api/users?search=john
GET /api/users?q=john+doe
```

#### Special Operations
```http
# Bulk operations
POST /api/users/bulk         # Bulk create
PUT  /api/users/bulk         # Bulk update
DELETE /api/users/bulk       # Bulk delete

# Actions on resources
POST /api/users/123/activate
POST /api/users/123/deactivate
POST /api/orders/456/cancel
POST /api/orders/456/refund
```

---

## Request and Response Format

### Content Types

#### JSON (Most Common)
```http
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "age": 30
}
```

#### XML
```http
Content-Type: application/xml

<?xml version="1.0" encoding="UTF-8"?>
<user>
  <name>John Doe</name>
  <email>john@example.com</email>
  <age>30</age>
</user>
```

#### Form Data
```http
Content-Type: application/x-www-form-urlencoded

name=John+Doe&email=john%40example.com&age=30
```

#### Multipart (File Upload)
```http
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="name"

John Doe
------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="avatar"; filename="avatar.jpg"
Content-Type: image/jpeg

[file content]
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

### Request Examples

#### GET Request
```http
GET /api/users/123 HTTP/1.1
Host: api.example.com
Accept: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### POST Request
```http
POST /api/users HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

#### PUT Request
```http
PUT /api/users/123 HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "name": "John Smith",
  "email": "johnsmith@example.com",
  "age": 31
}
```

### Response Examples

#### Successful Response
```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: max-age=3600
ETag: "abc123"

{
  "id": 123,
  "name": "John Doe",
  "email": "john@example.com",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

#### Created Response
```http
HTTP/1.1 201 Created
Content-Type: application/json
Location: /api/users/124

{
  "id": 124,
  "name": "John Doe",
  "email": "john@example.com",
  "created_at": "2024-01-15T10:30:00Z"
}
```

#### Error Response
```http
HTTP/1.1 422 Unprocessable Entity
Content-Type: application/json

{
  "error": "Validation failed",
  "message": "The request could not be processed due to validation errors",
  "details": {
    "email": ["Email is required", "Email must be valid"],
    "password": ["Password must be at least 8 characters"]
  }
}
```

---

## Authentication

### Authentication vs Authorization
- **Authentication:** Verifying who the user is
- **Authorization:** Verifying what the user can access

### Authentication Methods

#### 1. API Keys
```http
# Header-based
GET /api/users
X-API-Key: abc123def456

# Query parameter
GET /api/users?api_key=abc123def456
```

**Pros:** Simple to implement
**Cons:** Not secure for user-specific data, no expiration

#### 2. Basic Authentication
```http
GET /api/users
Authorization: Basic dXNlcm5hbWU6cGFzc3dvcmQ=
# Base64 encoded "username:password"
```

**Pros:** Simple, widely supported
**Cons:** Credentials sent with every request, not secure without HTTPS

#### 3. Bearer Token
```http
GET /api/users
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Pros:** Secure, can include expiration
**Cons:** Need token management

#### 4. JWT (JSON Web Tokens)
```javascript
// JWT Structure: header.payload.signature
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "123",
    "name": "John Doe",
    "iat": 1516239022,
    "exp": 1516242622
  }
}
```

**Example Usage:**
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "john@example.com",
  "password": "password123"
}

# Response
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 3600,
  "user": {
    "id": 123,
    "name": "John Doe"
  }
}
```

#### 5. OAuth 2.0
```http
# Step 1: Authorization request
GET /oauth/authorize?response_type=code&client_id=123&redirect_uri=https://client.com/callback

# Step 2: Token exchange
POST /oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=abc123&client_id=123&client_secret=secret

# Step 3: Use access token
GET /api/users/me
Authorization: Bearer access_token_here
```

### Authentication Flow Examples

#### Login Flow
```http
# 1. Login request
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}

# 2. Response with token
HTTP/1.1 200 OK
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "refresh_token_here",
  "token_type": "Bearer",
  "expires_in": 3600
}

# 3. Use token for requests
GET /api/users/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Token Refresh Flow
```http
# When access token expires
POST /api/auth/refresh
{
  "refresh_token": "refresh_token_here"
}

# New access token
{
  "access_token": "new_access_token_here",
  "expires_in": 3600
}
```

---

## Error Handling

### Error Response Structure

#### Standard Error Format
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request could not be processed due to validation errors",
    "details": {
      "email": ["Email is required"],
      "password": ["Password must be at least 8 characters"]
    },
    "timestamp": "2024-01-15T10:30:00Z",
    "path": "/api/users"
  }
}
```

#### Alternative Format
```json
{
  "success": false,
  "error_code": "USER_NOT_FOUND",
  "message": "User with ID 123 not found",
  "data": null
}
```

### Common Error Scenarios

#### 400 Bad Request
```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Invalid JSON in request body",
    "details": "Unexpected token at position 15"
  }
}
```

#### 401 Unauthorized
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required",
    "details": "Please provide a valid API key or token"
  }
}
```

#### 403 Forbidden
```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Access denied",
    "details": "You don't have permission to access this resource"
  }
}
```

#### 404 Not Found
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found",
    "details": "User with ID 123 does not exist"
  }
}
```

#### 422 Unprocessable Entity
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {
      "email": ["Email is required", "Email format is invalid"],
      "age": ["Age must be between 18 and 120"]
    }
  }
}
```

#### 429 Too Many Requests
```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded",
    "details": "You have exceeded 1000 requests per hour. Try again in 45 minutes."
  }
}
```

#### 500 Internal Server Error
```json
{
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "An unexpected error occurred",
    "details": "Please try again later or contact support"
  }
}
```

---

## Versioning

### Why Version APIs?
- **Backward compatibility:** Allow existing clients to continue working
- **Gradual migration:** Give clients time to update
- **Feature evolution:** Add new features without breaking changes

### Versioning Strategies

#### 1. URL Path Versioning
```http
# Version in URL path
GET /api/v1/users
GET /api/v2/users
GET /api/v3/users
```

**Pros:** Clear, easy to understand
**Cons:** URL proliferation

#### 2. Query Parameter Versioning
```http
# Version in query parameter
GET /api/users?version=1
GET /api/users?version=2
GET /api/users?v=3
```

**Pros:** Clean URLs
**Cons:** Easy to forget, not as visible

#### 3. Header Versioning
```http
# Version in header
GET /api/users
Accept: application/vnd.api+json;version=1

# Or custom header
API-Version: 2
```

**Pros:** Clean URLs, flexible
**Cons:** Less visible, requires header support

#### 4. Media Type Versioning
```http
# Version in Accept header
GET /api/users
Accept: application/vnd.company.api.v1+json
Accept: application/vnd.company.api.v2+json
```

**Pros:** Follows REST principles
**Cons:** Complex, less common

### Version Management Best Practices

#### Semantic Versioning
- **Major:** Breaking changes (v1 → v2)
- **Minor:** New features, backward compatible (v1.1 → v1.2)
- **Patch:** Bug fixes (v1.1.1 → v1.1.2)

#### Example Version Evolution
```http
# Version 1.0 - Initial release
GET /api/v1/users
{
  "id": 123,
  "name": "John Doe"
}

# Version 1.1 - Add email field (backward compatible)
GET /api/v1/users
{
  "id": 123,
  "name": "John Doe",
  "email": "john@example.com"
}

# Version 2.0 - Breaking change (name → full_name)
GET /api/v2/users
{
  "id": 123,
  "full_name": "John Doe",
  "email": "john@example.com"
}
```

---

## Testing REST APIs

### Testing Tools

#### 1. Postman
Popular GUI tool for API testing.

```json
// Postman Collection Example
{
  "info": {
    "name": "User API Tests",
    "description": "Test collection for User API"
  },
  "item": [
    {
      "name": "Get All Users",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{base_url}}/api/users",
          "host": ["{{base_url}}"],
          "path": ["api", "users"]
        }
      },
      "event": [
        {
          "listen": "test",
          "script": {
            "exec": [
              "pm.test('Status code is 200', function () {",
              "    pm.response.to.have.status(200);",
              "});",
              "",
              "pm.test('Response is JSON', function () {",
              "    pm.response.to.be.json;",
              "});"
            ]
          }
        }
      ]
    }
  ]
}
```

#### 2. curl
Command-line tool for HTTP requests.

```bash
# GET request
curl -X GET "https://api.example.com/users" \
  -H "Authorization: Bearer token" \
  -H "Accept: application/json"

# POST request
curl -X POST "https://api.example.com/users" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com"
  }'

# PUT request
curl -X PUT "https://api.example.com/users/123" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token" \
  -d '{
    "name": "John Smith",
    "email": "johnsmith@example.com"
  }'

# DELETE request
curl -X DELETE "https://api.example.com/users/123" \
  -H "Authorization: Bearer token"
```

#### 3. HTTPie
User-friendly command-line HTTP client.

```bash
# GET request
http GET https://api.example.com/users Authorization:"Bearer token"

# POST request
http POST https://api.example.com/users \
  Authorization:"Bearer token" \
  name="John Doe" \
  email="john@example.com"

# PUT request
http PUT https://api.example.com/users/123 \
  Authorization:"Bearer token" \
  name="John Smith" \
  email="johnsmith@example.com"

# DELETE request
http DELETE https://api.example.com/users/123 Authorization:"Bearer token"
```

#### 4. Insomnia
Alternative GUI tool for API testing.

### Automated Testing

#### Jest Example (Node.js)
```javascript
const request = require('supertest');
const app = require('../app');

describe('User API', () => {
  test('GET /api/users should return users list', async () => {
    const response = await request(app)
      .get('/api/users')
      .expect(200);
    
    expect(response.body).toHaveProperty('users');
    expect(Array.isArray(response.body.users)).toBe(true);
  });

  test('POST /api/users should create user', async () => {
    const newUser = {
      name: 'John Doe',
      email: 'john@example.com'
    };

    const response = await request(app)
      .post('/api/users')
      .send(newUser)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.name).toBe(newUser.name);
  });

  test('GET /api/users/:id should return specific user', async () => {
    const response = await request(app)
      .get('/api/users/1')
      .expect(200);

    expect(response.body).toHaveProperty('id', 1);
    expect(response.body).toHaveProperty('name');
  });

  test('PUT /api/users/:id should update user', async () => {
    const updateData = {
      name: 'John Smith'
    };

    const response = await request(app)
      .put('/api/users/1')
      .send(updateData)
      .expect(200);

    expect(response.body.name).toBe(updateData.name);
  });

  test('DELETE /api/users/:id should delete user', async () => {
    await request(app)
      .delete('/api/users/1')
      .expect(204);
  });
});
```

#### pytest Example (Python)
```python
import pytest
import requests

BASE_URL = "https://api.example.com"
AUTH_TOKEN = "your-test-token"

class TestUserAPI:
    def setup_method(self):
        self.headers = {
            "Authorization": f"Bearer {AUTH_TOKEN}",
            "Content-Type": "application/json"
        }

    def test_get_users(self):
        response = requests.get(f"{BASE_URL}/users", headers=self.headers)
        assert response.status_code == 200
        assert "users" in response.json()

    def test_create_user(self):
        user_data = {
            "name": "John Doe",
            "email": "john@example.com"
        }
        response = requests.post(f"{BASE_URL}/users", json=user_data, headers=self.headers)
        assert response.status_code == 201
        assert response.json()["name"] == user_data["name"]

    def test_get_user(self):
        response = requests.get(f"{BASE_URL}/users/1", headers=self.headers)
        assert response.status_code == 200
        assert "id" in response.json()

    def test_update_user(self):
        update_data = {"name": "John Smith"}
        response = requests.put(f"{BASE_URL}/users/1", json=update_data, headers=self.headers)
        assert response.status_code == 200
        assert response.json()["name"] == update_data["name"]

    def test_delete_user(self):
        response = requests.delete(f"{BASE_URL}/users/1", headers=self.headers)
        assert response.status_code == 204
```

---

## Implementation Examples

### Node.js with Express

#### Basic Setup
```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // CORS support
app.use(express.json()); // JSON body parser

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/auth', require('./routes/auth'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Something went wrong!'
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

#### User Routes
```javascript
// routes/users.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// GET /api/users
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 }
    };

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const users = await User.paginate(query, options);
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to fetch users'
      }
    });
  }
});

// GET /api/users/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'User not found'
        }
      });
    }
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to fetch user'
      }
    });
  }
});

// POST /api/users
router.post('/', auth, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Name, email, and password are required'
        }
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'User with this email already exists'
        }
      });
    }

    const user = new User({ name, email, password });
    await user.save();

    res.status(201).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to create user'
      }
    });
  }
});

// PUT /api/users/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, email } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'User not found'
        }
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to update user'
      }
    });
  }
});

// DELETE /api/users/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'User not found'
        }
      });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to delete user'
      }
    });
  }
});

module.exports = router;
```

### Python with Flask

#### Basic Setup
```python
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import jwt
from datetime import datetime, timedelta
from functools import wraps

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key'

# Enable CORS
CORS(app)

# Rate limiting
limiter = Limiter(
    app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

# In-memory storage (use database in production)
users = [
    {"id": 1, "name": "John Doe", "email": "john@example.com"},
    {"id": 2, "name": "Jane Smith", "email": "jane@example.com"}
]
next_id = 3

# Authentication decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': {'code': 'UNAUTHORIZED', 'message': 'Token is missing'}}), 401
        
        try:
            # Remove 'Bearer ' prefix
            token = token.split(' ')[1]
            jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
        except jwt.ExpiredSignatureError:
            return jsonify({'error': {'code': 'UNAUTHORIZED', 'message': 'Token has expired'}}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': {'code': 'UNAUTHORIZED', 'message': 'Invalid token'}}), 401
        
        return f(*args, **kwargs)
    return decorated

# Routes
@app.route('/api/users', methods=['GET'])
@token_required
@limiter.limit("30 per minute")
def get_users():
    page = request.args.get('page', 1, type=int)
    limit = request.args.get('limit', 10, type=int)
    search = request.args.get('search', '')
    
    # Filter users based on search
    filtered_users = users
    if search:
        filtered_users = [u for u in users if search.lower() in u['name'].lower() or search.lower() in u['email'].lower()]
    
    # Pagination
    start = (page - 1) * limit
    end = start + limit
    paginated_users = filtered_users[start:end]
    
    return jsonify({
        'success': True,
        'data': {
            'users': paginated_users,
            'page': page,
            'limit': limit,
            'total': len(filtered_users)
        }
    })

@app.route('/api/users/<int:user_id>', methods=['GET'])
@token_required
def get_user(user_id):
    user = next((u for u in users if u['id'] == user_id), None)
    if not user:
        return jsonify({'error': {'code': 'NOT_FOUND', 'message': 'User not found'}}), 404
    
    return jsonify({'success': True, 'data': user})

@app.route('/api/users', methods=['POST'])
@token_required
def create_user():
    global next_id
    
    data = request.get_json()
    if not data:
        return jsonify({'error': {'code': 'BAD_REQUEST', 'message': 'No data provided'}}), 400
    
    # Validation
    required_fields = ['name', 'email']
    for field in required_fields:
        if field not in data:
            return jsonify({'error': {'code': 'VALIDATION_ERROR', 'message': f'{field} is required'}}), 400
    
    # Check if email already exists
    if any(u['email'] == data['email'] for u in users):
        return jsonify({'error': {'code': 'CONFLICT', 'message': 'Email already exists'}}), 409
    
    # Create user
    user = {
        'id': next_id,
        'name': data['name'],
        'email': data['email']
    }
    users.append(user)
    next_id += 1
    
    return jsonify({'success': True, 'data': user}), 201

@app.route('/api/users/<int:user_id>', methods=['PUT'])
@token_required
def update_user(user_id):
    user = next((u for u in users if u['id'] == user_id), None)
    if not user:
        return jsonify({'error': {'code': 'NOT_FOUND', 'message': 'User not found'}}), 404
    
    data = request.get_json()
    if not data:
        return jsonify({'error': {'code': 'BAD_REQUEST', 'message': 'No data provided'}}), 400
    
    # Update user
    user.update(data)
    
    return jsonify({'success': True, 'data': user})

@app.route('/api/users/<int:user_id>', methods=['DELETE'])
@token_required
def delete_user(user_id):
    global users
    user = next((u for u in users if u['id'] == user_id), None)
    if not user:
        return jsonify({'error': {'code': 'NOT_FOUND', 'message': 'User not found'}}), 404
    
    users = [u for u in users if u['id'] != user_id]
    return '', 204

# Authentication endpoint
@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    # Simple authentication (use proper password hashing in production)
    if username == 'admin' and password == 'password':
        token = jwt.encode({
            'user': username,
            'exp': datetime.utcnow() + timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        return jsonify({
            'success': True,
            'data': {
                'token': token,
                'expires_in': 86400  # 24 hours
            }
        })
    
    return jsonify({'error': {'code': 'UNAUTHORIZED', 'message': 'Invalid credentials'}}), 401

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': {'code': 'NOT_FOUND', 'message': 'Endpoint not found'}}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': {'code': 'INTERNAL_SERVER_ERROR', 'message': 'Internal server error'}}), 500

if __name__ == '__main__':
    app.run(debug=True)
```

---

## Best Practices

### API Design Principles

#### 1. Be Consistent
```http
# Good - Consistent naming
GET /api/users
GET /api/products
GET /api/orders

# Bad - Inconsistent naming
GET /api/users
GET /api/getAllProducts
GET /api/order_list
```

#### 2. Use Standard HTTP Methods
```http
# Good - Standard methods
GET /api/users          # Read
POST /api/users         # Create
PUT /api/users/123      # Update
DELETE /api/users/123   # Delete

# Bad - Custom methods
GET /api/users/get
POST /api/users/create
POST /api/users/update
POST /api/users/delete
```

#### 3. Return Appropriate Status Codes
```http
# Good - Meaningful status codes
200 OK                  # Success
201 Created            # Resource created
204 No Content         # Success with no content
400 Bad Request        # Client error
404 Not Found          # Resource not found
500 Internal Server Error # Server error
```

### Security Best Practices

#### 1. Use HTTPS
```http
# Good - HTTPS
https://api.example.com/users

# Bad - HTTP
http://api.example.com/users
```

#### 2. Implement Authentication
```javascript
// Always validate tokens
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.sendStatus(401);
  }
  
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};
```

#### 3. Input Validation
```javascript
// Validate and sanitize input
const validateUserInput = (req, res, next) => {
  const { name, email } = req.body;
  
  if (!name || !email) {
    return res.status(400).json({
      error: 'Name and email are required'
    });
  }
  
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      error: 'Invalid email format'
    });
  }
  
  next();
};
```

#### 4. Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests, please try again later'
  }
});

app.use('/api/', limiter);
```

### Performance Optimization

#### 1. Pagination
```javascript
// Implement pagination for large datasets
app.get('/api/users', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  const results = {};
  
  if (endIndex < users.length) {
    results.next = {
      page: page + 1,
      limit: limit
    };
  }
  
  if (startIndex > 0) {
    results.previous = {
      page: page - 1,
      limit: limit
    };
  }
  
  results.results = users.slice(startIndex, endIndex);
  res.json(results);
});
```

#### 2. Caching
```javascript
// Cache responses
const cache = require('memory-cache');

const cacheMiddleware = (duration) => {
  return (req, res, next) => {
    const key = '__express__' + req.originalUrl || req.url;
    const cachedBody = cache.get(key);
    
    if (cachedBody) {
      res.send(cachedBody);
      return;
    }
    
    res.sendResponse = res.send;
    res.send = (body) => {
      cache.put(key, body, duration * 1000);
      res.sendResponse(body);
    };
    
    next();
  };
};

app.get('/api/users', cacheMiddleware(300), (req, res) => {
  // This response will be cached for 5 minutes
  res.json(users);
});
```

#### 3. Field Selection
```javascript
// Allow clients to select specific fields
app.get('/api/users', (req, res) => {
  const fields = req.query.fields;
  let result = users;
  
  if (fields) {
    const selectedFields = fields.split(',');
    result = users.map(user => {
      const filteredUser = {};
      selectedFields.forEach(field => {
        if (user[field] !== undefined) {
          filteredUser[field] = user[field];
        }
      });
      return filteredUser;
    });
  }
  
  res.json(result);
});
```

### Documentation

#### 1. API Documentation
Use tools like Swagger/OpenAPI to document your API:

```yaml
# swagger.yaml
openapi: 3.0.0
info:
  title: User API
  version: 1.0.0
  description: A simple user management API

servers:
  - url: https://api.example.com
    description: Production server

paths:
  /users:
    get:
      summary: Get all users
      parameters:
        - in: query
          name: page
          schema:
            type: integer
          description: Page number
        - in: query
          name: limit
          schema:
            type: integer
          description: Number of items per page
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                type: object
                properties:
                  users:
                    type: array
                    items:
                      $ref: '#/components/schemas/User'
    post:
      summary: Create a new user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UserInput'
      responses:
        '201':
          description: User created successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'

components:
  schemas:
    User:
      type: object
      properties:
        id:
          type: integer
        name:
          type: string
        email:
          type: string
        created_at:
          type: string
          format: date-time
    UserInput:
      type: object
      required:
        - name
        - email
      properties:
        name:
          type: string
        email:
          type: string
```

---

## Tools and Resources

### Development Tools

#### 1. API Testing
- **Postman:** GUI-based API testing
- **Insomnia:** Alternative to Postman
- **curl:** Command-line HTTP client
- **HTTPie:** User-friendly command-line HTTP client

#### 2. Documentation
- **Swagger/OpenAPI:** API documentation standard
- **Postman Documentation:** Generate docs from collections
- **Insomnia Documentation:** Built-in documentation features

#### 3. Monitoring
- **New Relic:** Application performance monitoring
- **Datadog:** Infrastructure and application monitoring
- **Pingdom:** Uptime monitoring

### Libraries and Frameworks

#### Node.js
- **Express:** Minimal web framework
- **Koa:** Next-generation web framework
- **Fastify:** Fast and low overhead web framework
- **NestJS:** Progressive Node.js framework

#### Python
- **Flask:** Lightweight web framework
- **Django REST Framework:** Powerful toolkit for building APIs
- **FastAPI:** Modern, fast web framework

#### Other Languages
- **Spring Boot (Java):** Java-based framework
- **ASP.NET Core (C#):** Microsoft's web framework
- **Ruby on Rails (Ruby):** Full-stack web framework
- **Gin (Go):** HTTP web framework

### Resources for Learning

#### Books
- "RESTful Web Services" by Leonard Richardson
- "REST API Design Rulebook" by Mark Masse
- "Building APIs with Node.js" by Caio Ribeiro Pereira

#### Online Resources
- [REST API Tutorial](https://restfulapi.net/)
- [HTTP Status Dogs](https://httpstatusdogs.com/)
- [JSON API Specification](https://jsonapi.org/)

#### Standards and Specifications
- [RFC 7231 - HTTP/1.1 Semantics](https://tools.ietf.org/html/rfc7231)
- [OpenAPI Specification](https://swagger.io/specification/)
- [JSON:API](https://jsonapi.org/)

---

## Conclusion

REST APIs are fundamental to modern web development. This guide covered the essential concepts, design principles, and implementation details needed to build robust, scalable APIs. Remember to:

1. **Follow REST principles** for consistency and predictability
2. **Use appropriate HTTP methods and status codes**
3. **Design intuitive URLs** that represent resources
4. **Implement proper authentication and authorization**
5. **Handle errors gracefully** with meaningful error messages
6. **Document your APIs** thoroughly
7. **Test your APIs** comprehensively
8. **Monitor and optimize** for performance

Start with simple implementations and gradually add complexity as needed. Practice with real projects to solidify your understanding of REST API design and implementation.