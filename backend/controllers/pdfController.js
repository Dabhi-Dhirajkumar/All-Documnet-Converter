const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const PdfModel = require('../models/pdfModel');

/**
 * CONTROLLER: PdfController
 * Handles all PDF-related business logic
 */
const PdfController = {

  /**
   * POST /api/pdf/upload
   * Upload a single PDF file
   */
  uploadPdf: async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No PDF file provided.' });
      }

      const job = PdfModel.create({
        id: crypto.randomUUID(),
        originalName: req.file.originalname,
        size: req.file.size,
        status: 'pending',
        outputPath: req.file.path,
      });

      res.status(201).json({
        success: true,
        message: 'File uploaded successfully.',
        job,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  /**
   * POST /api/pdf/merge
   * Merge multiple PDFs into one
   */
  mergePdfs: async (req, res) => {
    try {
      if (!req.files || req.files.length < 2) {
        return res.status(400).json({ success: false, message: 'At least 2 PDF files are required to merge.' });
      }

      const mergedPdf = await PDFDocument.create();

      for (const file of req.files) {
        const pdfBytes = fs.readFileSync(file.path);
        const pdf = await PDFDocument.load(pdfBytes);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach(page => mergedPdf.addPage(page));
      }

      const mergedBytes = await mergedPdf.save();
      const outputName = `merged-${Date.now()}.pdf`;
      const outputPath = path.join(__dirname, '../uploads', outputName);
      fs.writeFileSync(outputPath, mergedBytes);

      // Cleanup temp files
      req.files.forEach(file => fs.unlinkSync(file.path));

      const job = PdfModel.create({
        id: crypto.randomUUID(),
        originalName: outputName,
        size: mergedBytes.length,
        status: 'done',
        outputPath,
      });

      res.status(200).json({
        success: true,
        message: 'PDFs merged successfully.',
        downloadUrl: `/uploads/${outputName}`,
        job,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  /**
   * POST /api/pdf/compress
   * Compress a PDF (reduce page count metadata; real compression requires a service)
   */
  compressPdf: async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No PDF file provided.' });
      }

      const pdfBytes = fs.readFileSync(req.file.path);
      const pdf = await PDFDocument.load(pdfBytes);
      const compressedBytes = await pdf.save({ useObjectStreams: true });

      const outputName = `compressed-${Date.now()}.pdf`;
      const outputPath = path.join(__dirname, '../uploads', outputName);
      fs.writeFileSync(outputPath, compressedBytes);

      fs.unlinkSync(req.file.path);

      res.status(200).json({
        success: true,
        message: 'PDF compressed successfully.',
        downloadUrl: `/uploads/${outputName}`,
        originalSize: pdfBytes.length,
        compressedSize: compressedBytes.length,
        savedPercent: (((pdfBytes.length - compressedBytes.length) / pdfBytes.length) * 100).toFixed(1),
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  /**
   * GET /api/pdf/jobs
   * Get all conversion jobs
   */
  getAllJobs: (req, res) => {
    const jobs = PdfModel.findAll();
    res.status(200).json({ success: true, count: jobs.length, jobs });
  },

  /**
   * GET /api/pdf/jobs/:id
   * Get a specific job by ID
   */
  getJobById: (req, res) => {
    const job = PdfModel.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    res.status(200).json({ success: true, job });
  },

  /**
   * DELETE /api/pdf/jobs/:id
   * Delete a job and its file
   */
  deleteJob: (req, res) => {
    const job = PdfModel.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (job.outputPath && fs.existsSync(job.outputPath)) {
      fs.unlinkSync(job.outputPath);
    }
    PdfModel.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Job deleted successfully.' });
  },
};

module.exports = PdfController;
