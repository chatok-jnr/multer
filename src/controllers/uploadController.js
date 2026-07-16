import multer from 'multer';
import path from 'path';

import {prisma} from '../config/db.js';

/*
Directory where uploaded files will be stored.
If the directory doesn't exist, it will be created automatically.
*/
// Start ------------------------------------------------
import fs from 'fs';
import { fileURLToPath } from 'url'; 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../public/files');

// runs once, when this module is first imported
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
// End ------------------------------------------------

// Multer disk storage engine for saving uploaded files to disk.
const storage = multer.diskStorage({
    destination:function(req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function(req, file, cb) {
        const uniqueSuffix = Date.now() + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// Accept only the allowed file types.
const fileFilter = function(req, file, cb) {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
    if(allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else cb(new Error("Invalid file name"), false);
}

// Configure upload limits:
// - Maximum file size: 5 MB
// - Maximum number of files for multiple uploads: 5
const limits = {
    fileSize: 5 * 1024 * 1024,
    files:5
}

// Multer instance
const upload = multer({
    storage,
    fileFilter,
    limits
});

// Upload a single file.
export const singleUpload = (req, res) => {
    upload.single('avatar') (req, res, async (err) => {
            if(err instanceof multer.MulterError) {
                if(err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        error:'File too large. Max 5MB'
                    })
                } 

                return res.status(400).json({
                    error:err.message
                });
            } else if(err){
                return res.status(400).json({
                    error:err.message
                });
            } else if(!req.file) {
                return res.status(400).json({
                    error: 'No file uploaded'
                });
            }

            await saveFileToDb(req.file);
            
            res.json({
                file:req.file
            });

        })
}

// Upload multiple files (maximum of 5).
export const multipleUpload = (req, res) => {
    upload.array('photos', 5)(req, res, async (err) => {
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    error: 'One or more files exceed the 5MB limit'
                });
            }

            if (err.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({
                    error: 'You can upload a maximum of 5 files'
                });
            }

            return res.status(400).json({
                error: err.message
            });
        } else if (err) {
            return res.status(400).json({
                error: err.message
            });
        } else if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                error: 'No files uploaded'
            });
        }

        let n = req.files.length;
        for(let i = 0; i < n; i++) {
            await saveFileToDb(req.files[i]);
        }

        res.json({
            files: req.files
        });
    });
};

// saving the data into the db
const saveFileToDb = async (file) => {

    const saveFileInfo = await prisma.files.create({
       data:{
         fileName:file.filename,
         filePath: file.path,
         fileType: file.mimetype,
         fileSize: file.size,
       }
    });

    console.log(saveFileInfo);
}