import { Router } from 'express';
import { authenticate } from '../middleware/auth'; // from Backend 1
import { uploadFile } from '../middleware/upload';
import * as ticket from '../controllers/ticket.controller';

const router = Router();
router.use(authenticate);

router.post('/', ticket.create);
router.get('/', ticket.list);
router.get('/:id', ticket.details);
router.patch('/:id/status', ticket.changeStatus);
router.post('/:id/replies', ticket.reply);
router.patch('/:id/assign', ticket.assign);
router.post('/:id/attachments', uploadFile, ticket.upload);
router.post('/:id/reopen', ticket.reopen);
router.post('/:id/rating', ticket.rate);

export default router; // app.use('/api/tickets', router)
