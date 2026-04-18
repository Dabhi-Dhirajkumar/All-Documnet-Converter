// PDF File Model — defines the shape of a PDF conversion job
// (In-memory store; swap with MongoDB/Postgres for production)

class PdfJob {
  constructor({ id, originalName, size, status = 'pending', outputPath = null }) {
    this.id = id;
    this.originalName = originalName;
    this.size = size;
    this.status = status; // 'pending' | 'processing' | 'done' | 'failed'
    this.outputPath = outputPath;
    this.createdAt = new Date().toISOString();
  }
}

// In-memory job store
const jobs = new Map();

const PdfModel = {
  /**
   * Create and store a new PDF job
   */
  create(data) {
    const job = new PdfJob(data);
    jobs.set(job.id, job);
    return job;
  },

  /**
   * Find a job by ID
   */
  findById(id) {
    return jobs.get(id) || null;
  },

  /**
   * Update a job's fields
   */
  update(id, fields) {
    const job = jobs.get(id);
    if (!job) return null;
    Object.assign(job, fields);
    return job;
  },

  /**
   * Return all jobs as an array
   */
  findAll() {
    return Array.from(jobs.values());
  },

  /**
   * Delete a job
   */
  delete(id) {
    return jobs.delete(id);
  },
};

module.exports = PdfModel;
