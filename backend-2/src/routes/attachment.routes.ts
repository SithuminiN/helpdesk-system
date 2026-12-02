import { Router } from 'express';
import { authenticate } from '../middleware/auth'; // from Backend 1
import * as ticket from '../controllers/ticket.controller';

const router = Router();
router.get('/:id', authenticate, ticket.download);

export default router; // app.use('/api/attachments', router)
