# File Upload API — Express, Multer & Prisma

A backend service for uploading, validating, and persisting file metadata using **Multer** for multipart handling, **Prisma ORM**, and **PostgreSQL** for storage of file records. Supports single and multiple file uploads with type/size validation and centralized error handling.

## Features

- Single file upload (`/upload/single`)
- Multiple file upload, up to 5 files per request (`/upload/multiple`)
- File type validation — only `image/jpeg`, `image/jpg`, `image/png`, and `application/pdf` are accepted
- File size validation — 5MB max per file
- Local disk storage with collision-safe, auto-generated filenames
- File metadata (name, path, type, size) persisted to PostgreSQL via Prisma
- Centralized, descriptive error handling for size limits, count limits, invalid types, and missing files

## Tech Stack

| Layer            | Technology         |
|-------------------|--------------------|
| Runtime           | Node.js            |
| Framework         | Express.js         |
| File upload       | Multer             |
| ORM               | Prisma             |
| Database          | PostgreSQL         |
| Module system     | ES Modules (ESM)   |

## Project Structure

```
├── config/
│   └── db.js                # Prisma client instance
├── controllers/
│   └── uploadController.js  # Multer config, upload routes, DB persistence
├── public/
│   └── files/                # Uploaded files are stored here (auto-created)
├── prisma/
│   └── schema.prisma         # Database schema
├── routes/
│   └── upload.routes.js       # Express route definitions
├── .env                       # Environment variables (not committed)
└── server.js                  # App entry point
```

## Prerequisites

- Node.js (v18 or higher recommended)
- A running PostgreSQL database (local or hosted, e.g. Neon/Supabase)

## Getting Started

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd <project-folder>
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/your_db_name?schema=public"
PORT=3000
```

### 3. Set up the database

```bash
npx prisma migrate dev --name init
```

This creates the `Files` table in your database and generates the Prisma Client.

### 4. Start the server

```bash
npm run dev
```

The server will start on `http://localhost:3000` (or whichever `PORT` you set).

## Database Schema

```prisma
model Files {
  id        String   @id @default(uuid())
  fileName  String
  filePath  String
  fileType  String
  fileSize  Int
  createdAt DateTime @default(now())
}
```

## API Reference

### Upload a single file

```
POST /upload/single
Content-Type: multipart/form-data
```

| Field    | Type | Required | Description                  |
|----------|------|----------|-------------------------------|
| `avatar` | File | Yes      | The file to upload            |

**Success response — `200 OK`**
```json
{
  "file": {
    "fieldname": "avatar",
    "originalname": "photo.png",
    "mimetype": "image/png",
    "filename": "1720012345678-839201442.png",
    "path": "public/files/1720012345678-839201442.png",
    "size": 84210
  }
}
```

### Upload multiple files

```
POST /upload/multiple
Content-Type: multipart/form-data
```

| Field    | Type   | Required | Description                          |
|----------|--------|----------|----------------------------------------|
| `photos` | File[] | Yes      | Up to 5 files, same field name each   |

**Success response — `200 OK`**
```json
{
  "files": [
    { "originalname": "img1.jpg", "size": 102400, "...": "..." },
    { "originalname": "img2.png", "size": 84210, "...": "..." }
  ]
}
```

### Error responses

| Status | Condition                                | Example message                              |
|--------|-------------------------------------------|-----------------------------------------------|
| 400    | File exceeds 5MB                          | `File too large. Max 5MB`                     |
| 400    | More than 5 files sent to `/upload/multiple` | `You can upload a maximum of 5 files`      |
| 400    | Unsupported file type                     | `Invalid file name`                            |
| 400    | No file(s) attached to the request        | `No file uploaded` / `No files uploaded`      |

## How It Works

1. A request hits `/upload/single` or `/upload/multiple` with `multipart/form-data`.
2. Multer's `fileFilter` checks the MIME type before accepting the file.
3. Multer's `limits` config rejects files over 5MB or requests with too many files.
4. Accepted files are streamed to disk in `public/files/`, each renamed with a timestamp + random suffix to avoid collisions.
5. On success, file metadata (name, path, MIME type, size) is written to the `Files` table via Prisma.
6. The response returns the uploaded file's metadata to the client.

## Validation Rules

- **Allowed types:** JPEG, JPG, PNG, PDF
- **Max file size:** 5MB per file
- **Max file count:** 5 files per request (multiple upload only)

## Future Improvements

- Swap `diskStorage` for `memoryStorage` + Cloudinary/S3 for production deployments (avoids ephemeral filesystem issues on most hosting platforms)
- Add file deletion endpoint (remove from disk + DB record)
- Add authentication middleware to restrict uploads to logged-in users
- Content-based MIME validation (magic byte checking) instead of relying solely on client-supplied `mimetype`

## License

ISC
