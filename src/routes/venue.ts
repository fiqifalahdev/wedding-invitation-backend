import { Router, Request, Response } from 'express';
import {prisma} from '../lib/prisma';
import { authMiddleware } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Timeline
 *     description: Acara rangkaian pernikahan
 *   - name: Venue
 *     description: Informasi lokasi pernikahan
 *   - name: Protocol
 *     description: Protokol dan dress code
 */

/**
 * @swagger
 * /api/timeline:
 *   get:
 *     summary: Ambil semua acara timeline
 *     tags: [Timeline]
 *     responses:
 *       200:
 *         description: Daftar acara timeline
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/TimelineEvent'
 *   post:
 *     summary: Tambah acara timeline
 *     tags: [Timeline]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, time, location, order]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               time: { type: string }
 *               location: { type: string }
 *               order: { type: integer }
 *     responses:
 *       201:
 *         description: Acara berhasil ditambahkan
 *
 * /api/timeline/{id}:
 *   put:
 *     summary: Update acara timeline
 *     tags: [Timeline]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               time: { type: string }
 *               location: { type: string }
 *               order: { type: integer }
 *     responses:
 *       200:
 *         description: Acara berhasil diupdate
 *   delete:
 *     summary: Hapus acara timeline
 *     tags: [Timeline]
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
 *         description: Acara berhasil dihapus
 */
router.get('/timeline', async (req: Request, res: Response): Promise<void> => {
  try {
    const events = await prisma.timelineEvent.findMany({ orderBy: { order: 'asc' } });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/timeline', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, time, location, order } = req.body;

    const created = await prisma.timelineEvent.create({
      data: { title, description, time, location, order },
    });
    res.status(201).json({ message: 'Timeline event created', data: created });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/timeline/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, time, location, order } = req.body;

    const updated = await prisma.timelineEvent.update({
      where: { id: req.params.id as string },
      data: { title, description, time, location, order },
    });
    res.json({ message: 'Timeline event updated', data: updated });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/timeline/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.timelineEvent.delete({ where: { id: req.params.id as string } });
    res.json({ message: 'Timeline event deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @swagger
 * /api/venue:
 *   get:
 *     summary: Ambil informasi venue
 *     tags: [Venue]
 *     responses:
 *       200:
 *         description: Data venue
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VenueInfo'
 *   put:
 *     summary: Update informasi venue
 *     tags: [Venue]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               venueName: { type: string }
 *               address: { type: string }
 *               latitude: { type: number }
 *               longitude: { type: number }
 *               mapsLink: { type: string }
 *     responses:
 *       200:
 *         description: Venue berhasil diupdate
 *       201:
 *         description: Venue berhasil dibuat
 */
router.get('/venue', async (req: Request, res: Response): Promise<void> => {
  try {
    const venue = await prisma.venueInfo.findFirst();
    res.json(venue);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/venue', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { venueName, address, latitude, longitude, mapsLink } = req.body;

    const existing = await prisma.venueInfo.findFirst();

    if (existing) {
      const updated = await prisma.venueInfo.update({
        where: { id: existing.id },
        data: { venueName, address, latitude: parseFloat(latitude), longitude: parseFloat(longitude), mapsLink },
      });
      res.json({ message: 'Venue info updated', data: updated });
    } else {
      const created = await prisma.venueInfo.create({
        data: { venueName, address, latitude: parseFloat(latitude), longitude: parseFloat(longitude), mapsLink },
      });
      res.status(201).json({ message: 'Venue info created', data: created });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @swagger
 * /api/protocol:
 *   get:
 *     summary: Ambil informasi protokol
 *     tags: [Protocol]
 *     responses:
 *       200:
 *         description: Data protokol
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProtocolInfo'
 *   put:
 *     summary: Update informasi protokol
 *     tags: [Protocol]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dressCode: { type: string }
 *               giftWishlist: { type: object }
 *               additionalNotes: { type: string }
 *     responses:
 *       200:
 *         description: Protokol berhasil diupdate
 *       201:
 *         description: Protokol berhasil dibuat
 */
router.get('/protocol', async (req: Request, res: Response): Promise<void> => {
  try {
    const protocol = await prisma.protocolInfo.findFirst();
    res.json(protocol);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/protocol', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { dressCode, giftWishlist, additionalNotes } = req.body;

    const existing = await prisma.protocolInfo.findFirst();

    if (existing) {
      const updated = await prisma.protocolInfo.update({
        where: { id: existing.id },
        data: { dressCode, giftWishlist, additionalNotes },
      });
      res.json({ message: 'Protocol info updated', data: updated });
    } else {
      const created = await prisma.protocolInfo.create({
        data: { dressCode, giftWishlist, additionalNotes },
      });
      res.status(201).json({ message: 'Protocol info created', data: created });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
