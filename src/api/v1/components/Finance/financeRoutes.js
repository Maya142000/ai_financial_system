import express from "express";
const router = express.Router();
import multer from "multer";
import  fs from 'fs';
import  path from 'path';

import { uploadDocument, faissStatus, aiforFinance, askDatabase } from "./financeController.js";

const uploadFolder = path.join(process.cwd(), 'public', 'financePDF');

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}
const upload = multer({ storage: multer.memoryStorage() });

router.post('/uploadDocument', upload.array('files', 10), (req, res, next ) => {
    // console.log(".......uploadofferImage......",req.file)
    uploadDocument( req, res, next );
});

router.get("/faissStatus", faissStatus)
router.post("/aiforFinance", aiforFinance)
router.post("/askDatabase", askDatabase)


export default router;