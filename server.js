import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';

import uploadRoutes from './src/routes/uploadRoutes.js';

const app = express();

// Middleware to parse json object from request
app.use(express.json());
app.use(express.urlencoded());

app.use("/upload", uploadRoutes);

const PORT = process.env.PORT;
const server = app.listen(PORT || 3000, () => {
    console.log("Server is running on port 3000");
});

// Hanldes unhandles promise rejections (e.g., database connection errors)
process.on("unhandledRejection", (err) => {
    server.close(async () => {
        await disconnectDb();
        process.exit(1);
    });
});

// Handle uncaught exception
process.on("uncaughtException", async (err) => {
    console.error("Uncaught Exception", err);
    await disconnectDb();
    process.exit(1);
});

// Gracefull shutdown
process.on("SIGTERM", async () => {
    console.log("SIGTERM received, shutting donw gracefully");
    server.close(async () => {
        await disconnectDb();
        process.exit(0);
    });
});