const express = require('express');
const router = express.Router();
const PdfController = require('../controllers/pdfController');
const upload = require('../middlewares/uploadMiddleware');

// @route   POST /api/pdf/upload
// @desc    Upload a single PDF
router.post('/upload', upload.single('pdf'), PdfController.uploadPdf);

// @route   POST /api/pdf/merge
// @desc    Merge multiple PDFs
router.post('/merge', upload.array('pdfs', 20), PdfController.mergePdfs);

// @route   POST /api/pdf/compress
// @desc    Compress a PDF
router.post('/compress', upload.single('pdf'), PdfController.compressPdf);

// @route   GET /api/pdf/jobs
// @desc    Get all jobs
router.get('/jobs', PdfController.getAllJobs);

// @route   GET /api/pdf/jobs/:id
// @desc    Get single job by ID
router.get('/jobs/:id', PdfController.getJobById);

// @route   DELETE /api/pdf/jobs/:id
// @desc    Delete a job and its file
router.delete('/jobs/:id', PdfController.deleteJob);

module.exports = router;
