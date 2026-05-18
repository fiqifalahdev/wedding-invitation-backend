import { Router, Request, Response } from 'express';
import {prisma} from '../lib/prisma';
import { authMiddleware } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Wedding Info
 *     description: Informasi pernikahan
 *   - name: Quotes
 *     description: Kutipan pernikahan
 *   - name: Bank Accounts
 *     description: Rekening bank untuk hadiah
 */

/**
 * @swagger
 * /api/content/wedding-info:
 *   get:
 *     summary: Ambil informasi pernikahan
 *     tags: [Wedding Info]
 *     responses:
 *       200:
 *         description: Data informasi pernikahan
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/WeddingInfo'
 *   put:
 *     summary: Update informasi pernikahan
 *     tags: [Wedding Info]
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
 *               groomName: { type: string }
 *               brideName: { type: string }
 *               weddingDate: { type: string, format: date-time }
 *               groomStory: { type: string }
 *               brideStory: { type: string }
 *               photoUrl: { type: string }
 *     responses:
 *       200:
 *         description: Data berhasil diupdate
 *       201:
 *         description: Data berhasil dibuat
 */
router.get('/wedding-info', async (req: Request, res: Response): Promise<void> => {
  try {
    const info = await prisma.weddingInfo.findFirst();
    res.json(info);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/wedding-info', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { groomName, brideName, weddingDate, weddingTime, groomStory, brideStory, photoUrl } = req.body;

    const existing = await prisma.weddingInfo.findFirst();

    if (existing) {
      const updated = await prisma.weddingInfo.update({
        where: { id: existing.id },
        data: { groomName, brideName, weddingDate: new Date(weddingDate), weddingTime, groomStory, brideStory, photoUrl },
      });
      res.json({ message: 'Wedding info updated', data: updated });
    } else {
      const created = await prisma.weddingInfo.create({
        data: { groomName, brideName, weddingDate: new Date(weddingDate), weddingTime, groomStory, brideStory, photoUrl },
      });
      res.status(201).json({ message: 'Wedding info created', data: created });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @swagger
 * /api/content/quotes:
 *   get:
 *     summary: Ambil kutipan pernikahan
 *     tags: [Quotes]
 *     responses:
 *       200:
 *         description: Data kutipan
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quotes'
 *   put:
 *     summary: Update kutipan pernikahan
 *     tags: [Quotes]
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
 *               text: { type: string }
 *               author: { type: string }
 *     responses:
 *       200:
 *         description: Kutipan berhasil diupdate
 *       201:
 *         description: Kutipan berhasil dibuat
 */
router.get('/quotes', async (req: Request, res: Response): Promise<void> => {
  try {
    const quotes = await prisma.quotes.findFirst();
    res.json(quotes);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/quotes', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { text, author } = req.body;

    const existing = await prisma.quotes.findFirst();

    if (existing) {
      const updated = await prisma.quotes.update({
        where: { id: existing.id },
        data: { text, author },
      });
      res.json({ message: 'Quotes updated', data: updated });
    } else {
      const created = await prisma.quotes.create({
        data: { text, author },
      });
      res.status(201).json({ message: 'Quotes created', data: created });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @swagger
 * /api/content/bank-accounts:
 *   get:
 *     summary: Ambil semua rekening bank
 *     tags: [Bank Accounts]
 *     responses:
 *       200:
 *         description: Daftar rekening bank
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/BankAccount'
 *   post:
 *     summary: Tambah rekening bank
 *     tags: [Bank Accounts]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [bankName, accountNumber, accountName]
 *             properties:
 *               bankName: { type: string }
 *               accountNumber: { type: string }
 *               accountName: { type: string }
 *               notes: { type: string }
 *     responses:
 *       201:
 *         description: Rekening berhasil ditambahkan
 *
 * /api/content/bank-accounts/{id}:
 *   put:
 *     summary: Update rekening bank
 *     tags: [Bank Accounts]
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
 *               bankName: { type: string }
 *               accountNumber: { type: string }
 *               accountName: { type: string }
 *               notes: { type: string }
 *     responses:
 *       200:
 *         description: Rekening berhasil diupdate
 *   delete:
 *     summary: Hapus rekening bank
 *     tags: [Bank Accounts]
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
 *         description: Rekening berhasil dihapus
 */
router.get('/bank-accounts', async (req: Request, res: Response): Promise<void> => {
  try {
    const accounts = await prisma.bankAccount.findMany();
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/bank-accounts', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { bankName, accountNumber, accountName, notes } = req.body;

    const created = await prisma.bankAccount.create({
      data: { bankName, accountNumber, accountName, notes },
    });
    res.status(201).json({ message: 'Bank account created', data: created });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/bank-accounts/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { bankName, accountNumber, accountName, notes } = req.body;

    const updated = await prisma.bankAccount.update({
      where: { id: req.params.id as string },
      data: { bankName, accountNumber, accountName, notes },
    });
    res.json({ message: 'Bank account updated', data: updated });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/bank-accounts/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.bankAccount.delete({ where: { id: req.params.id as string } });
    res.json({ message: 'Bank account deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
