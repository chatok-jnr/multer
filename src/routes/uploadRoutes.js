import express from 'express';

import {multipleUpload, singleUpload} from '../controllers/uploadController.js';

const router = express.Router();

router.post("/single", singleUpload); 
router.post("/multiples", multipleUpload);

export default router;