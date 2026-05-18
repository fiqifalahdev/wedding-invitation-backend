import { Router, Request, Response } from 'express';
import {prisma} from '../lib/prisma';
import multer from 'multer';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'src/uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
  limits: { fileSize: 5242880 }, // 5MB
});

/**
 * @swagger
 * tags:
 *   - name: Gallery
 *     description: Galeri foto pernikahan
 *   - name: Comments
 *     description: Ucapan tamu undangan
 */

/**
 * @swagger
 * /api/gallery:
 *   get:
 *     summary: Ambil semua foto galeri
 *     tags: [Gallery]
 *     responses:
 *       200:
 *         description: Daftar foto
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Gallery'
 *   post:
 *     summary: Upload foto ke galeri
 *     tags: [Gallery]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               caption:
 *                 type: string
 *     responses:
 *       201:
 *         description: Foto berhasil diupload
 *       400:
 *         description: Tidak ada file yang diupload
 *
 * /api/gallery/{id}:
 *   delete:
 *     summary: Hapus foto dari galeri
 *     tags: [Gallery]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Foto berhasil dihapus
 */
router.get('/gallery', async (req: Request, res: Response): Promise<void> => {
  try {
    const gallery = await prisma.gallery.findMany({ orderBy: { order: 'asc' } });
    res.json(gallery);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/gallery', authMiddleware, upload.single('image'), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }

    const { caption } = req.body;
    const imageUrl = `/uploads/${req.file.filename}`;

    const lastItem = await prisma.gallery.findFirst({ orderBy: { order: 'desc' } });
    const order = (lastItem?.order || 0) + 1;

    const created = await prisma.gallery.create({
      data: { imageUrl, caption, order },
    });

    res.status(201).json({ message: 'Image uploaded', data: created });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/gallery/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.gallery.delete({ where: { id: req.params.id as string } });
    res.json({ message: 'Image deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @swagger
 * /api/comments:
 *   get:
 *     summary: Ambil ucapan yang sudah disetujui
 *     tags: [Comments]
 *     responses:
 *       200:
 *         description: Daftar ucapan
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/WeddingComment'
 *   post:
 *     summary: Kirim ucapan baru
 *     tags: [Comments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [visitorName, email, message]
 *             properties:
 *               visitorName: { type: string }
 *               email: { type: string }
 *               message: { type: string }
 *     responses:
 *       201:
 *         description: Ucapan berhasil dikirim, menunggu moderasi
 *       400:
 *         description: Semua field wajib diisi
 *
 * /api/comments/all:
 *   get:
 *     summary: Ambil semua ucapan (admin)
 *     tags: [Comments]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Semua ucapan termasuk yang belum disetujui
 *
 * /api/comments/{id}/approve:
 *   put:
 *     summary: Setujui ucapan
 *     tags: [Comments]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ucapan berhasil disetujui
 *
 * /api/comments/{id}:
 *   delete:
 *     summary: Hapus ucapan
 *     tags: [Comments]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ucapan berhasil dihapus
 */
router.get('/comments', async (req: Request, res: Response): Promise<void> => {
  try {
    const comments = await prisma.weddingComment.findMany({
      where: { isApproved: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/comments/all', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const comments = await prisma.weddingComment.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/comments', async (req: Request, res: Response): Promise<void> => {
  try {
    const { visitorName, email, message } = req.body;

    if (!visitorName || !email || !message) {
      res.status(400).json({ message: 'All fields are required' });
      return;
    }

    const created = await prisma.weddingComment.create({
      data: { visitorName, email, message, isApproved: false },
    });

    res.status(201).json({ message: 'Comment submitted for moderation', data: created });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/comments/:id/approve', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const updated = await prisma.weddingComment.update({
      where: { id: req.params.id as string },
      data: { isApproved: true },
    });
    res.json({ message: 'Comment approved', data: updated });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/comments/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.weddingComment.delete({ where: { id: req.params.id as string } });
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
