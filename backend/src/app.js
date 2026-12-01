const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');

const env = require('./config/env');
const ApiError = require('./utils/ApiError');
const errorHandler = require('./middleware/error.middleware');

// Routes
const authRoutes = require('./routes/auth.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const jobsRoutes = require('./routes/jobs.routes');
const skillsRoutes = require('./routes/skills.routes');
const predictionRoutes = require('./routes/prediction.routes');
const datasetRoutes = require('./routes/dataset.routes');
const modelRoutes = require('./routes/model.routes');
const userRoutes = require('./routes/user.routes');
const careerRoutes = require('./routes/career.routes');

const app = express();

// Trust proxy headers on Vercel / reverse proxies (required by express-rate-limit)
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow all origins in production / vercel / localhost
      callback(null, true);
    },
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
});
app.use('/api', limiter);

// Logging
if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// Request parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads directory (read-only filesystem safe for serverless)
const uploadDir =
  process.env.VERCEL || process.env.NODE_ENV === 'production'
    ? path.join('/tmp', 'uploads')
    : path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadDir));
app.use('/api/uploads', express.static(uploadDir));

// Health check handler
const healthHandler = (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'JobPulse Express Backend',
  });
};
app.get('/health', healthHandler);
app.get('/api', healthHandler);
app.get('/api/health', healthHandler);

// API Router
const apiRouter = express.Router();
apiRouter.use('/auth', authRoutes);
apiRouter.use('/dashboard', dashboardRoutes);
apiRouter.use('/jobs', jobsRoutes);
apiRouter.use('/skills', skillsRoutes);
apiRouter.use('/predictions', predictionRoutes);
apiRouter.use('/datasets', datasetRoutes);
apiRouter.use('/models', modelRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/career', careerRoutes);

// Support both /api/... and direct routes so Vercel rewrites work seamlessly
app.use('/api', apiRouter);
app.use(apiRouter);

// Catch 404
app.use('*', (req, res, next) => {
  next(new ApiError(404, `Cannot ${req.method} ${req.originalUrl || req.url} - Route Not Found`));
});

// Centralized error handler
app.use(errorHandler);

module.exports = app;
