import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/mobileAuth';
import { uploadImage } from '../../middleware/upload';
import * as authCtrl from '../../controllers/mobileAuthController';
import * as ticketCtrl from '../../controllers/mobileTicketController';

const router = Router();

// Auth  (mounted at /api/mobile)
router.post('/auth/login', authCtrl.login);
router.post('/auth/refresh', authCtrl.refresh);
router.post('/auth/logout', requireAuth, authCtrl.logout);

// Lookup lists for the create-ticket form
router.get('/categories', requireAuth, ticketCtrl.categories);
router.get('/priorities', requireAuth, ticketCtrl.priorities);

// Tickets
router.get('/tickets', requireAuth, ticketCtrl.list);
router.post('/tickets', requireAuth, ticketCtrl.create);
router.get('/tickets/:id', requireAuth, ticketCtrl.details);
router.post('/tickets/:id/replies', requireAuth, ticketCtrl.addReply);
router.patch('/tickets/:id/status', requireAuth, requireRole('AGENT', 'ADMIN'), ticketCtrl.changeStatus);

router.post('/tickets/:id/attachments', requireAuth, uploadImage, ticketCtrl.addAttachment);

// Notifications
router.get('/notifications', requireAuth, ticketCtrl.notifications);
router.patch('/notifications/:id/read', requireAuth, ticketCtrl.readNotification);

// Device token (push) and profile
router.post('/device-token', requireAuth, ticketCtrl.deviceToken);
router.get('/profile', requireAuth, ticketCtrl.getProfile);
router.patch('/profile', requireAuth, ticketCtrl.updateProfile);

// Next steps: email test inbox, reply-templates endpoint, Postman collection, tests

export default router;
