import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import { prisma } from './lib/prisma';
import { hashPassword } from './utils/auth';
import { errorHandler } from './middleware/auth';
import { swaggerSpec } from './swagger';

// Routes
import authRoutes from './routes/auth';
import contentRoutes from './routes/content';
import venueRoutes from './routes/venue';
import mediaRoutes from './routes/media';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../src/uploads')));

// Swagger
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api', venueRoutes);
app.use('/api', mediaRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running' });
});

// Error handler
app.use(errorHandler);

// Seed database with default admin
const seedDatabase = async () => {
  try {
    const existingAdmin = await prisma.admin.findUnique({
      where: { username: process.env.DEFAULT_ADMIN_USERNAME || 'admin' },
    });

    if (!existingAdmin) {
      const hashedPassword = await hashPassword(process.env.DEFAULT_ADMIN_PASSWORD || 'admin123');
      await prisma.admin.create({
        data: {
          username: process.env.DEFAULT_ADMIN_USERNAME || 'admin',
          email: 'admin@undangan.local',
          password: hashedPassword,
        },
      });
      console.log('✅ Default admin user created');
    }
  } catch (error) {
    console.error('❌ Seed error:', error);
  }
};

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API health check: http://localhost:${PORT}/api/health`);
  console.log(`📄 Swagger docs: http://localhost:${PORT}/api/docs`);

  // Run seed
  await seedDatabase();
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
