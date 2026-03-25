import { Router, type IRouter } from "express";
import { db, eventsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const formatEvent = (e: any) => ({
  ...e,
  startTime: e.startTime instanceof Date ? e.startTime.toISOString() : e.startTime,
  endTime: e.endTime instanceof Date ? e.endTime.toISOString() : e.endTime,
  createdAt: e.createdAt instanceof Date ? e.createdAt.toISOString() : e.createdAt,
});

router.get("/events", async (req, res) => {
  try {
    const events = await db.select().from(eventsTable).orderBy(eventsTable.startTime);
    res.json(events.map(formatEvent));
  } catch (err) {
    req.log.error({ err }, "Failed to get events");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/events", async (req, res) => {
  try {
    const { title, description, category, location, startTime, endTime, organizer, maxAttendees, status } = req.body;
    const [event] = await db.insert(eventsTable).values({
      title,
      description,
      category,
      location,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      organizer,
      maxAttendees: maxAttendees ?? null,
      status: status ?? "upcoming",
    }).returning();
    res.status(201).json(formatEvent(event));
  } catch (err) {
    req.log.error({ err }, "Failed to create event");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/events/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updates = { ...req.body };
    if (updates.startTime) updates.startTime = new Date(updates.startTime);
    if (updates.endTime) updates.endTime = new Date(updates.endTime);
    const [event] = await db.update(eventsTable).set(updates).where(eq(eventsTable.id, id)).returning();
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.json(formatEvent(event));
  } catch (err) {
    req.log.error({ err }, "Failed to update event");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/events/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(eventsTable).where(eq(eventsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete event");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
