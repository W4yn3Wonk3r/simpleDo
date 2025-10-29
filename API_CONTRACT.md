# Todo Application - API Contract

## Overview
This document defines the API contract that all backend implementations must follow. The frontend will only communicate through these endpoints.

## Data Model

### Todo Object
```json
{
  "id": "string (UUID or unique identifier)",
  "title": "string (the todo text)",
  "created_at": "string (ISO 8601 timestamp)"
}
```

**Example:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "created_at": "2025-10-29T14:30:00Z"
}
```

## Storage Format

**File**: `todos.json`

**Structure**:
```json
{
  "todos": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Buy groceries",
      "created_at": "2025-10-29T14:30:00Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Call dentist",
      "created_at": "2025-10-29T15:00:00Z"
    }
  ]
}
```

## API Endpoints

### Base URL
```
http://<local-ip>:<port>/api
```

Example: `http://192.168.1.100:3000/api`

---

### 1. Get All Todos

**Endpoint**: `GET /todos`

**Description**: Retrieve all todos

**Request**: None

**Response**: `200 OK`
```json
{
  "todos": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Buy groceries",
      "created_at": "2025-10-29T14:30:00Z"
    }
  ]
}
```

**Error Response**: `500 Internal Server Error`
```json
{
  "error": "Failed to read todos"
}
```

---

### 2. Create Todo

**Endpoint**: `POST /todos`

**Description**: Create a new todo

**Request Body**:
```json
{
  "title": "Buy groceries"
}
```

**Response**: `201 Created`
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "created_at": "2025-10-29T14:30:00Z"
}
```

**Error Responses**:
- `400 Bad Request` - Missing or invalid title
```json
{
  "error": "Title is required"
}
```
- `500 Internal Server Error` - Failed to save
```json
{
  "error": "Failed to create todo"
}
```

---

### 3. Update Todo

**Endpoint**: `PUT /todos/:id`

**Description**: Update an existing todo's title

**Request Body**:
```json
{
  "title": "Buy groceries and cook dinner"
}
```

**Response**: `200 OK`
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries and cook dinner",
  "created_at": "2025-10-29T14:30:00Z"
}
```

**Error Responses**:
- `400 Bad Request` - Missing or invalid title
```json
{
  "error": "Title is required"
}
```
- `404 Not Found` - Todo doesn't exist
```json
{
  "error": "Todo not found"
}
```
- `500 Internal Server Error` - Failed to save
```json
{
  "error": "Failed to update todo"
}
```

---

### 4. Delete Todo

**Endpoint**: `DELETE /todos/:id`

**Description**: Delete a todo (represents completion or irrelevance)

**Request**: None

**Response**: `204 No Content`

**Error Responses**:
- `404 Not Found` - Todo doesn't exist
```json
{
  "error": "Todo not found"
}
```
- `500 Internal Server Error` - Failed to save
```json
{
  "error": "Failed to delete todo"
}
```

---

### 5. Health Check

**Endpoint**: `GET /health`

**Description**: Check if server is running and file is accessible

**Request**: None

**Response**: `200 OK`
```json
{
  "status": "ok",
  "timestamp": "2025-10-29T14:30:00Z"
}
```

**Error Response**: `503 Service Unavailable`
```json
{
  "status": "error",
  "error": "Cannot access todo file"
}
```

---

## General Rules

### HTTP Methods
- `GET` - Retrieve data (idempotent, no side effects)
- `POST` - Create new resource
- `PUT` - Update existing resource
- `DELETE` - Remove resource

### Response Codes
- `200 OK` - Success (GET, PUT)
- `201 Created` - Resource created (POST)
- `204 No Content` - Success with no response body (DELETE)
- `400 Bad Request` - Invalid input
- `404 Not Found` - Resource doesn't exist
- `500 Internal Server Error` - Server error
- `503 Service Unavailable` - Service not ready

### Content Type
All requests and responses use `Content-Type: application/json`

### ID Generation
Backend is responsible for generating unique IDs (UUID v4 recommended)

### Timestamps
All timestamps must be in ISO 8601 format (UTC): `YYYY-MM-DDTHH:mm:ssZ`

### File Operations
- Backend must handle concurrent access safely
- Create `todos.json` if it doesn't exist
- Initialize with empty todos array: `{"todos": []}`

---

## Frontend Contract

The frontend MUST:
1. Only communicate via these API endpoints
2. Handle all error responses gracefully
3. Show appropriate messages when server is unreachable
4. Not directly access or modify the `todos.json` file

## Backend Contract

Any backend implementation MUST:
1. Implement all endpoints exactly as specified
2. Use the exact data structure defined
3. Return proper HTTP status codes
4. Handle file I/O errors gracefully
5. Generate unique IDs for new todos
6. Create timestamps in ISO 8601 format

---

*Document version: 1.0*
*Last updated: 2025-10-29*
