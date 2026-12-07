import express from 'express';
import { getDatasets, uploadDataset, deleteDataset } from '../controllers/datasetController.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getDatasets);
router.post('/', uploadDataset);
router.post('/upload-file', upload.single('file'), uploadDataset);
router.delete('/:id', deleteDataset);

export default router;
