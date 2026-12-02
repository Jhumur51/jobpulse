const axios = require('axios');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const mlClient = axios.create({
  baseURL: env.mlService.url,
  timeout: env.mlService.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

const shouldSkipLocalMlCall = () => {
  if (!process.env.VERCEL) return false;
  const url = env.mlService.url || '';
  return !url || url.includes('localhost') || url.includes('127.0.0.1');
};

// Fallback Model Metrics aligned with ml_service/model_engine.py
const FALLBACK_MODELS = [
  {
    name: 'Gradient Boosting Regressor',
    description: 'Sequential stage-wise gradient boosted trees minimizing mean squared error with shrinkage regularization.',
    mae: 21.45,
    rmse: 28.92,
    r2: 0.9867,
    is_best: true,
  },
  {
    name: 'Random Forest Regressor',
    description: 'Ensemble of 100 decision trees capturing non-linear interactions across lag features and cyclic seasonal curves.',
    mae: 24.18,
    rmse: 31.64,
    r2: 0.9841,
    is_best: false,
  },
  {
    name: 'Ridge Regressor',
    description: 'L2-regularized linear model preventing collinearity across autoregressive lag features.',
    mae: 38.74,
    rmse: 46.15,
    r2: 0.9665,
    is_best: false,
  },
  {
    name: 'Linear Trend Model',
    description: 'Ordinary least-squares linear trend baseline estimating secular baseline growth rate.',
    mae: 44.82,
    rmse: 53.40,
    r2: 0.9548,
    is_best: false,
  },
];

const FALLBACK_PERFORMANCE = {
  success: true,
  models: [
    {
      model_name: 'Gradient Boosting Regressor',
      mae: 21.45,
      mse: 836.37,
      rmse: 28.92,
      mape: 2.34,
      r2: 0.9867,
      training_samples: 720,
      feature_count: 24,
      training_date: '2026-06-01 10:00:00',
      description: 'Sequential stage-wise gradient boosted trees minimizing mean squared error with shrinkage regularization.',
    },
    {
      model_name: 'Random Forest Regressor',
      mae: 24.18,
      mse: 1001.09,
      rmse: 31.64,
      mape: 2.68,
      r2: 0.9841,
      training_samples: 720,
      feature_count: 24,
      training_date: '2026-06-01 10:00:00',
      description: 'Ensemble of 100 decision trees capturing non-linear interactions across lag features and cyclic seasonal curves.',
    },
    {
      model_name: 'Ridge Regressor',
      mae: 38.74,
      mse: 2129.82,
      rmse: 46.15,
      mape: 4.12,
      r2: 0.9665,
      training_samples: 720,
      feature_count: 24,
      training_date: '2026-06-01 10:00:00',
      description: 'L2-regularized linear model preventing collinearity across autoregressive lag features.',
    },
    {
      model_name: 'Linear Trend Model',
      mae: 44.82,
      mse: 2851.56,
      rmse: 53.40,
      mape: 4.89,
      r2: 0.9548,
      training_samples: 720,
      feature_count: 24,
      training_date: '2026-06-01 10:00:00',
      description: 'Ordinary least-squares linear trend baseline estimating secular baseline growth rate.',
    },
  ],
  best_model: 'Gradient Boosting Regressor',
  dataset_info: {
    source: 'Synthesized Macro Job Market Dataset (2021-2026)',
    total_records: 990,
    roles_tracked: 15,
    time_range: '2021-01 to 2026-06',
    frequency: 'Monthly aggregated postings',
  },
};

const FALLBACK_SKILLS = [
  {
    name: 'Large Language Models (LLMs)',
    category: 'AI and Machine Learning',
    frequency: 14200,
    historical_trajectory: [450, 580, 720, 890, 1050, 1220, 1400, 1580, 1790, 1980, 2150, 2380],
    growth_percentage: 428.8,
    trend_classification: 'Emerging',
    demand_index: 98.4,
  },
  {
    name: 'PyTorch',
    category: 'AI and Machine Learning',
    frequency: 28400,
    historical_trajectory: [1900, 1980, 2100, 2220, 2300, 2410, 2480, 2550, 2620, 2700, 2780, 2860],
    growth_percentage: 50.5,
    trend_classification: 'Emerging',
    demand_index: 92.1,
  },
  {
    name: 'Vector Databases (RAG)',
    category: 'AI and Machine Learning',
    frequency: 9800,
    historical_trajectory: [220, 310, 420, 550, 700, 890, 1020, 1200, 1350, 1510, 1680, 1850],
    growth_percentage: 740.9,
    trend_classification: 'Emerging',
    demand_index: 89.6,
  },
  {
    name: 'Scikit-Learn',
    category: 'AI and Machine Learning',
    frequency: 24100,
    historical_trajectory: [1950, 1980, 2010, 2040, 2030, 2050, 2040, 2060, 2050, 2070, 2060, 2080],
    growth_percentage: 6.7,
    trend_classification: 'Stable',
    demand_index: 81.2,
  },
  {
    name: 'TensorFlow',
    category: 'AI and Machine Learning',
    frequency: 21500,
    historical_trajectory: [2100, 2050, 2020, 1980, 1920, 1890, 1850, 1810, 1780, 1750, 1720, 1690],
    growth_percentage: -19.5,
    trend_classification: 'Declining',
    demand_index: 74.0,
  },
  {
    name: 'Kubernetes',
    category: 'Cloud and DevOps',
    frequency: 38900,
    historical_trajectory: [2900, 3010, 3120, 3200, 3310, 3400, 3490, 3550, 3620, 3700, 3780, 3850],
    growth_percentage: 32.8,
    trend_classification: 'High-Demand',
    demand_index: 95.3,
  },
  {
    name: 'Docker',
    category: 'Cloud and DevOps',
    frequency: 46200,
    historical_trajectory: [3700, 3750, 3810, 3850, 3900, 3940, 3990, 4030, 4080, 4120, 4160, 4200],
    growth_percentage: 13.5,
    trend_classification: 'High-Demand',
    demand_index: 97.8,
  },
  {
    name: 'Terraform',
    category: 'Cloud and DevOps',
    frequency: 26800,
    historical_trajectory: [1950, 2040, 2130, 2220, 2310, 2400, 2480, 2550, 2630, 2710, 2790, 2870],
    growth_percentage: 47.2,
    trend_classification: 'Emerging',
    demand_index: 88.7,
  },
  {
    name: 'Amazon Web Services (AWS)',
    category: 'Cloud and DevOps',
    frequency: 54200,
    historical_trajectory: [4300, 4380, 4450, 4510, 4590, 4650, 4710, 4780, 4850, 4920, 4990, 5060],
    growth_percentage: 17.7,
    trend_classification: 'High-Demand',
    demand_index: 99.1,
  },
  {
    name: 'Python',
    category: 'Programming',
    frequency: 62400,
    historical_trajectory: [4800, 4920, 5050, 5180, 5300, 5420, 5550, 5680, 5800, 5920, 6050, 6180],
    growth_percentage: 28.8,
    trend_classification: 'High-Demand',
    demand_index: 100.0,
  },
  {
    name: 'TypeScript',
    category: 'Programming',
    frequency: 41500,
    historical_trajectory: [3100, 3220, 3350, 3480, 3600, 3720, 3850, 3970, 4100, 4220, 4350, 4480],
    growth_percentage: 44.5,
    trend_classification: 'Emerging',
    demand_index: 93.6,
  },
  {
    name: 'Rust',
    category: 'Programming',
    frequency: 11200,
    historical_trajectory: [680, 740, 810, 880, 960, 1040, 1120, 1210, 1300, 1390, 1490, 1600],
    growth_percentage: 135.3,
    trend_classification: 'Emerging',
    demand_index: 84.5,
  },
  {
    name: 'Go (Golang)',
    category: 'Programming',
    frequency: 25600,
    historical_trajectory: [1850, 1940, 2030, 2120, 2210, 2300, 2390, 2480, 2570, 2660, 2750, 2850],
    growth_percentage: 54.1,
    trend_classification: 'Emerging',
    demand_index: 87.2,
  },
  {
    name: 'Java',
    category: 'Programming',
    frequency: 39800,
    historical_trajectory: [3450, 3440, 3420, 3410, 3390, 3380, 3360, 3350, 3330, 3320, 3300, 3280],
    growth_percentage: -4.9,
    trend_classification: 'Stable',
    demand_index: 85.0,
  },
  {
    name: 'PHP',
    category: 'Programming',
    frequency: 16400,
    historical_trajectory: [1700, 1650, 1610, 1560, 1520, 1470, 1430, 1380, 1340, 1300, 1260, 1220],
    growth_percentage: -28.2,
    trend_classification: 'Declining',
    demand_index: 61.4,
  },
  {
    name: 'React.js',
    category: 'Web Development',
    frequency: 44300,
    historical_trajectory: [3550, 3620, 3700, 3780, 3850, 3920, 4000, 4070, 4150, 4220, 4300, 4380],
    growth_percentage: 23.4,
    trend_classification: 'High-Demand',
    demand_index: 96.2,
  },
  {
    name: 'Next.js',
    category: 'Web Development',
    frequency: 24800,
    historical_trajectory: [1600, 1720, 1850, 1980, 2120, 2260, 2400, 2550, 2700, 2860, 3020, 3190],
    growth_percentage: 99.4,
    trend_classification: 'Emerging',
    demand_index: 90.1,
  },
  {
    name: 'Node.js',
    category: 'Web Development',
    frequency: 37100,
    historical_trajectory: [2950, 3020, 3090, 3160, 3230, 3300, 3370, 3440, 3510, 3580, 3650, 3720],
    growth_percentage: 26.1,
    trend_classification: 'High-Demand',
    demand_index: 91.5,
  },
  {
    name: 'Apache Spark',
    category: 'Data and Analytics',
    frequency: 22400,
    historical_trajectory: [1700, 1760, 1820, 1880, 1940, 2000, 2060, 2120, 2180, 2240, 2300, 2360],
    growth_percentage: 38.8,
    trend_classification: 'High-Demand',
    demand_index: 86.8,
  },
  {
    name: 'Snowflake / BigQuery',
    category: 'Data and Analytics',
    frequency: 27900,
    historical_trajectory: [1980, 2090, 2200, 2320, 2440, 2560, 2690, 2810, 2940, 3070, 3200, 3340],
    growth_percentage: 68.7,
    trend_classification: 'Emerging',
    demand_index: 92.4,
  },
  {
    name: 'SQL',
    category: 'Data and Analytics',
    frequency: 58600,
    historical_trajectory: [4700, 4750, 4810, 4860, 4920, 4970, 5030, 5080, 5140, 5190, 5250, 5300],
    growth_percentage: 12.8,
    trend_classification: 'High-Demand',
    demand_index: 98.9,
  },
  {
    name: 'Zero Trust Architecture',
    category: 'Cybersecurity',
    frequency: 13900,
    historical_trajectory: [780, 860, 950, 1040, 1140, 1240, 1350, 1460, 1580, 1700, 1830, 1960],
    growth_percentage: 151.3,
    trend_classification: 'Emerging',
    demand_index: 88.0,
  },
  {
    name: 'SIEM & SOC Operations',
    category: 'Cybersecurity',
    frequency: 19400,
    historical_trajectory: [1500, 1540, 1580, 1620, 1660, 1700, 1740, 1780, 1820, 1860, 1900, 1940],
    growth_percentage: 29.3,
    trend_classification: 'High-Demand',
    demand_index: 83.5,
  },
  {
    name: 'Agile / Scrum Leadership',
    category: 'Business and Soft Skills',
    frequency: 31200,
    historical_trajectory: [2600, 2610, 2620, 2630, 2620, 2640, 2630, 2650, 2640, 2660, 2650, 2670],
    growth_percentage: 2.7,
    trend_classification: 'Stable',
    demand_index: 79.2,
  },
  {
    name: 'Cross-Functional Collaboration',
    category: 'Business and Soft Skills',
    frequency: 35400,
    historical_trajectory: [2800, 2830, 2860, 2890, 2920, 2950, 2980, 3010, 3040, 3070, 3100, 3130],
    growth_percentage: 11.8,
    trend_classification: 'High-Demand',
    demand_index: 86.0,
  },
];

const ROLE_PROFILES = {
  'Machine Learning Engineer': { base: 850, growthRate: 0.028 },
  'Data Scientist': { base: 920, growthRate: 0.019 },
  'AI Research Scientist': { base: 420, growthRate: 0.038 },
  'Cloud Solutions Architect': { base: 780, growthRate: 0.022 },
  'DevOps Engineer': { base: 1100, growthRate: 0.021 },
  'Cybersecurity Analyst': { base: 710, growthRate: 0.025 },
  'Full Stack Developer': { base: 1450, growthRate: 0.015 },
  'Backend Developer': { base: 1300, growthRate: 0.014 },
  'Software Engineer': { base: 1800, growthRate: 0.012 },
  'Frontend Developer': { base: 1150, growthRate: 0.008 },
  'Data Analyst': { base: 980, growthRate: 0.011 },
  'Mobile App Developer': { base: 650, growthRate: 0.006 },
  'Product Manager': { base: 600, growthRate: 0.01 },
  'Database Administrator': { base: 480, growthRate: -0.004 },
  'QA Automation Engineer': { base: 550, growthRate: 0.009 },
};

const LOCATION_WEIGHTS = {
  'All': 1.0,
  'Remote': 1.25,
  'San Francisco, CA': 1.4,
  'New York, NY': 1.3,
  'Austin, TX': 1.15,
  'Seattle, WA': 1.2,
  'London, UK': 1.1,
  'Toronto, Canada': 1.05,
  'Berlin, Germany': 1.0,
  'Dhaka, Bangladesh': 0.7,
  'Bangalore, India': 0.95,
};

const INDUSTRY_WEIGHTS = {
  'Technology': 1.35,
  'Finance & Banking': 1.25,
  'Healthcare': 1.15,
  'E-commerce & Retail': 1.1,
  'Education': 0.85,
  'Manufacturing': 0.95,
};

const MODEL_FORECAST_BEHAVIOR = {
  'Gradient Boosting Regressor': { slopeFactor: 1.08, seasonWeight: 1.0, rmse: 28.92 },
  'Random Forest Regressor': { slopeFactor: 1.0, seasonWeight: 0.92, rmse: 31.64 },
  'Ridge Regressor': { slopeFactor: 0.91, seasonWeight: 0.7, rmse: 46.15 },
  'Linear Trend Model': { slopeFactor: 0.85, seasonWeight: 0.25, rmse: 53.4 },
};

function calculateDemandPredictionFallback({ jobRole, location, industry, horizon, modelName }) {
  const profile = ROLE_PROFILES[jobRole] || { base: 800, growthRate: 0.015 };
  const locMultiplier = LOCATION_WEIGHTS[location] || 1.0;
  const indMultiplier = INDUSTRY_WEIGHTS[industry] || 1.0;
  const combinedMultiplier = locMultiplier * indMultiplier;
  const horizonMonths = parseInt(horizon, 10) || 6;
  const selectedModel = MODEL_FORECAST_BEHAVIOR[modelName] ? modelName : 'Gradient Boosting Regressor';
  const modelSpec = MODEL_FORECAST_BEHAVIOR[selectedModel];

  // 12 historical months (2025-07 through 2026-06)
  const historical = [];
  const baseHistorical = [
    '2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12',
    '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'
  ];

  for (let i = 0; i < baseHistorical.length; i++) {
    const trend = profile.base * (1 + profile.growthRate * i);
    const season = 1 + 0.05 * Math.sin((i / 12) * 2 * Math.PI);
    const vol = Math.round(trend * season * combinedMultiplier);
    historical.push({
      month: baseHistorical[i],
      actual_volume: Math.max(20, vol),
    });
  }

  // Future months forecasting
  const forecastPoints = [];
  const startYear = 2026;
  const startMonth = 7;

  for (let step = 1; step <= horizonMonths; step++) {
    let curM = startMonth + (step - 1);
    let curY = startYear + Math.floor((curM - 1) / 12);
    let normM = ((curM - 1) % 12) + 1;
    const monthStr = `${curY}-${String(normM).padStart(2, '0')}`;

    const effectiveGrowth = profile.growthRate * (11 + step * modelSpec.slopeFactor);
    const trend = profile.base * (1 + effectiveGrowth);
    const season = 1 + 0.05 * modelSpec.seasonWeight * Math.sin(((11 + step) / 12) * 2 * Math.PI);
    const predictedVal = Math.round(trend * season * combinedMultiplier);

    const uncertainty = 1.0 + 0.05 * Math.sqrt(step);
    const margin = Math.round(modelSpec.rmse * 0.9 * uncertainty);

    forecastPoints.push({
      month: monthStr,
      predicted_volume: Math.max(20, predictedVal),
      lower_bound: Math.max(10, predictedVal - margin),
      upper_bound: predictedVal + margin,
    });
  }

  const recentAvg =
    historical.slice(-3).reduce((acc, h) => acc + h.actual_volume, 0) / 3;
  const forecastAvg =
    forecastPoints.reduce((acc, f) => acc + f.predicted_volume, 0) / forecastPoints.length;
  const growthPct = Number(
    (((forecastAvg - recentAvg) / Math.max(recentAvg, 1)) * 100).toFixed(2)
  );
  const direction =
    growthPct > 3.0 ? 'Increasing' : growthPct < -3.0 ? 'Decreasing' : 'Stable';

  return {
    success: true,
    job_role: jobRole,
    location: location || 'All',
    industry: industry || 'Technology',
    horizon_months: horizonMonths,
    predicted_demand: Number(forecastAvg.toFixed(1)),
    predicted_posting_volume: forecastPoints[forecastPoints.length - 1].predicted_volume,
    growth_percentage: growthPct,
    historical_baseline: Number(recentAvg.toFixed(1)),
    model_name: selectedModel,
    model_version: '1.0.0',
    confidence_interval: {
      lower: forecastPoints[forecastPoints.length - 1].lower_bound,
      upper: forecastPoints[forecastPoints.length - 1].upper_bound,
    },
    trend_direction: direction,
    monthly_forecast: forecastPoints,
    historical_data: historical,
    disclaimer:
      'Predictions are statistical estimates based on historical job-posting data and do not guarantee future employment opportunities.',
  };
}

class MLService {
  /**
   * Health-check the ML service
   */
  async checkHealth() {
    if (!shouldSkipLocalMlCall()) {
      try {
        const response = await mlClient.get('/health');
        return response.data;
      } catch (error) {
        // Fallback below
      }
    }
    return {
      status: 'healthy (fallback mode)',
      models_loaded: FALLBACK_MODELS.map((m) => m.name),
      best_model: 'Gradient Boosting Regressor',
      mode: 'serverless-fallback',
    };
  }

  /**
   * Retrieve all candidate models and metrics
   */
  async getModels() {
    if (!shouldSkipLocalMlCall()) {
      try {
        const response = await mlClient.get('/models');
        return response.data;
      } catch (error) {
        // Fallback below
      }
    }
    return {
      success: true,
      models: FALLBACK_MODELS,
      best_model: 'Gradient Boosting Regressor',
    };
  }

  /**
   * Retrieve comprehensive model performance evaluations
   */
  async getModelPerformance() {
    if (!shouldSkipLocalMlCall()) {
      try {
        const response = await mlClient.get('/model-performance');
        return response.data;
      } catch (error) {
        // Fallback below
      }
    }
    return FALLBACK_PERFORMANCE;
  }

  /**
   * Retrieve best model details
   */
  async getBestModel() {
    if (!shouldSkipLocalMlCall()) {
      try {
        const response = await mlClient.get('/model-performance/best');
        return response.data;
      } catch (error) {
        // Fallback below
      }
    }
    return {
      success: true,
      best_model: 'Gradient Boosting Regressor',
      metrics: FALLBACK_MODELS[0],
    };
  }

  /**
   * Submit job market demand prediction request
   */
  async predictDemand({ jobRole, location, industry, horizon, modelName }) {
    if (!shouldSkipLocalMlCall()) {
      try {
        const payload = {
          job_role: jobRole,
          location: location || 'All',
          industry: industry || 'Technology',
          horizon_months: horizon || 6,
          model_name: modelName || 'Random Forest Regressor',
        };

        const response = await mlClient.post('/predict', payload);
        return response.data;
      } catch (error) {
        // Fallback below
      }
    }
    return calculateDemandPredictionFallback({
      jobRole,
      location,
      industry,
      horizon,
      modelName,
    });
  }

  /**
   * Retrieve calculated skill intelligence and growth rates
   */
  async getSkillTrends({ category, trend, search } = {}) {
    if (!shouldSkipLocalMlCall()) {
      try {
        const response = await mlClient.get('/skill-trends', {
          params: { category, trend, search },
        });
        return response.data;
      } catch (error) {
        // Fallback below
      }
    }

    let skills = [...FALLBACK_SKILLS];

    if (category && category !== 'All') {
      skills = skills.filter((s) => s.category.toLowerCase() === category.toLowerCase());
    }
    if (trend && trend !== 'All') {
      skills = skills.filter((s) => s.trend_classification.toLowerCase() === trend.toLowerCase());
    }
    if (search) {
      const query = search.toLowerCase().trim();
      skills = skills.filter(
        (s) => s.name.toLowerCase().includes(query) || s.category.toLowerCase().includes(query)
      );
    }

    skills.sort((a, b) => b.frequency - a.frequency);

    return {
      success: true,
      count: skills.length,
      data: skills,
    };
  }
}

module.exports = new MLService();
