let PrismaClient;
if (process.env.DATABASE_URL) {
  try {
    ({ PrismaClient } = require('@prisma/client'));
  } catch (e) {
    // Prisma not installed or client binary not generated
  }
}

let prisma = null;
if (PrismaClient && process.env.DATABASE_URL) {
  try {
    prisma = new PrismaClient({ log: ['error'] });
  } catch (err) {
    console.warn('ℹ️  PrismaClient initialization failed; operating with fallback data store');
  }
}

if (!prisma) {
  prisma = { $isAvailable: false };
} else {
  prisma.$isAvailable = false;
  // Non-blocking connection check on startup
  prisma
    .$connect()
    .then(() => {
      prisma.$isAvailable = true;
      console.log('✅ Connected to PostgreSQL database via Prisma');
    })
    .catch((err) => {
      prisma.$isAvailable = false;
      console.log('ℹ️  PostgreSQL not connected; operating with fallback data store');
    });
}

module.exports = prisma;
