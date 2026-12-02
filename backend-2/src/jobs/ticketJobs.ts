import { autoCloseResolved, notifyOverdue } from '../services/ticketJobs.service';

// Call once from server.ts after the server starts.
export function startTicketJobs(intervalMs = 5 * 60 * 1000) {
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    // One failing job must not stop the other, or crash the server.
    for (const job of [autoCloseResolved, notifyOverdue]) {
      try {
        await job();
      } catch (err) {
        console.error(`Ticket job ${job.name} failed`, err);
      }
    }
    running = false;
  };
  void run();
  return setInterval(run, intervalMs);
}
