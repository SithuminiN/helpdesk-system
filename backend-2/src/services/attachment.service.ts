// Shared by the web API and the mobile API.
import { randomUUID } from 'crypto';
import { mkdir, writeFile, unlink, access } from 'fs/promises';
import path from 'path';
import { prisma } from '../lib/prisma';
import { HttpError } from '../utils/httpError';
import { detectType, safeFileName, mimeFromName, MAX_FILE_BYTES } from '../utils/fileType';
import { AuthUser, lockTicket, canWorkOn, canView } from './ticket.service';

const uploadDir = () => path.resolve(process.env.UPLOAD_DIR || 'uploads');

export type UploadedFile = { originalName: string; data: Buffer };

export async function addAttachment(
  ticketId: number,
  file: UploadedFile,
  replyId: number | null,
  user: AuthUser,
) {
  const invalid = (message: string, field = 'file') =>
    new HttpError(400, 'Invalid input', [{ field, message }]);

  if (!file.data.length) throw invalid('The file is empty');
  if (file.data.length > MAX_FILE_BYTES) throw invalid('The file must be 5 MB or smaller');
  const type = detectType(file.data);
  if (!type) throw invalid('Only PNG, JPG and PDF files are allowed');

  // The name on disk is random, so user input never becomes part of a path.
  const storedName = `${randomUUID()}${type.ext}`;
  const fullPath = path.join(uploadDir(), storedName);
  let written = false;

  try {
    const saved = await prisma.$transaction(async (tx) => {
      const ticket = await lockTicket(tx, ticketId);
      if (!canWorkOn(ticket, user))
        throw new HttpError(403, 'You are not allowed to add files to this ticket');
      if (ticket.status === 'CLOSED') throw new HttpError(400, 'A closed ticket cannot be edited');

      if (replyId !== null) {
        // Only your own reply on this ticket. So a customer can never reach an internal note.
        const reply = await tx.ticketReply.findFirst({
          where: { id: replyId, ticketId, authorId: user.id },
        });
        if (!reply) throw invalid('Reply not found on this ticket', 'replyId');
      }

      await mkdir(uploadDir(), { recursive: true });
      await writeFile(fullPath, file.data, { flag: 'wx' });
      written = true;

      return tx.attachment.create({
        data: {
          ticketId,
          replyId,
          fileName: safeFileName(file.originalName, type.ext),
          filePath: storedName,
          uploadedById: user.id,
        },
        select: { id: true, replyId: true, fileName: true, uploadedAt: true },
      });
    });
    return { ...saved, fileType: type.mime };
  } catch (err) {
    if (written) await unlink(fullPath).catch(() => {}); // do not leave orphan files
    throw err;
  }
}

export async function getAttachmentFile(id: number, user: AuthUser) {
  const attachment = await prisma.attachment.findUnique({
    where: { id },
    include: { ticket: true, reply: { select: { isInternal: true } } },
  });
  if (!attachment) throw new HttpError(404, 'Attachment not found');

  const hidden = user.role === 'CUSTOMER' && attachment.reply?.isInternal;
  if (!canView(attachment.ticket, user) || hidden)
    throw new HttpError(403, 'You are not allowed to open this file');

  const fullPath = path.join(uploadDir(), path.basename(attachment.filePath));
  await access(fullPath).catch(() => {
    throw new HttpError(404, 'Attachment not found');
  });
  return {
    fullPath,
    fileName: attachment.fileName,
    mime: mimeFromName(attachment.fileName),
  };
}
