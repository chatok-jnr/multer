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