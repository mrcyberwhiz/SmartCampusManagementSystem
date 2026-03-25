import { Router, type IRouter } from "express";
import { db, announcementsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const formatAnnouncement = (a: any) => ({
  ...a,
  expiresAt: a.expiresAt instanceof Date ? a.expiresAt.toISOString() : a.expiresAt,
  createdAt: a.createdAt instanceof Date ? a.createdAt.toISOString() : a.createdAt,
});

router.get("/announcements", async (req, res) => {
  try {
    const announcements = await db.select().from(announcementsTable).orderBy(announcementsTable.createdAt);
    res.json(announcements.map(formatAnnouncement));
  } catch (err) {
    req.log.error({ err }, "Failed to get announcements");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/announcements", async (req, res) => {
  try {
    const { title, content, priority, author, targetAudience, expiresAt } = req.body;
    const [announcement] = await db.insert(announcementsTable).values({
      title,
      content,
      priority: priority ?? "medium",
      author,
      targetAudience: targetAudience ?? "all",
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    }).returning();
    res.status(201).json(formatAnnouncement(announcement));
  } catch (err) {
    req.log.error({ err }, "Failed to create announcement");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/announcements/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(announcementsTable).where(eq(announcementsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete announcement");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
