import { Router, type IRouter } from "express";
import { db, bookingsTable, facilitiesTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

const formatBooking = (b: any, facilityName: string, userName: string) => ({
  id: b.id,
  facilityId: b.facilityId,
  facilityName,
  userId: b.userId,
  userName,
  title: b.title,
  purpose: b.purpose,
  startTime: b.startTime instanceof Date ? b.startTime.toISOString() : b.startTime,
  endTime: b.endTime instanceof Date ? b.endTime.toISOString() : b.endTime,
  status: b.status,
  attendees: b.attendees,
  notes: b.notes,
  createdAt: b.createdAt instanceof Date ? b.createdAt.toISOString() : b.createdAt,
});

router.get("/bookings", async (req, res) => {
  try {
    const { facilityId, status } = req.query;

    let query = db
      .select({
        booking: bookingsTable,
        facilityName: facilitiesTable.name,
        userName: usersTable.name,
      })
      .from(bookingsTable)
      .leftJoin(facilitiesTable, eq(bookingsTable.facilityId, facilitiesTable.id))
      .leftJoin(usersTable, eq(bookingsTable.userId, usersTable.id));

    const conditions = [];
    if (facilityId) conditions.push(eq(bookingsTable.facilityId, parseInt(facilityId as string)));
    if (status) conditions.push(eq(bookingsTable.status, status as string));

    const rows = conditions.length
      ? await query.where(and(...conditions)).orderBy(bookingsTable.startTime)
      : await query.orderBy(bookingsTable.startTime);

    res.json(rows.map(r => formatBooking(r.booking, r.facilityName ?? "", r.userName ?? "")));
  } catch (err) {
    req.log.error({ err }, "Failed to get bookings");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/bookings", async (req, res) => {
  try {
    const { facilityId, userId, title, purpose, startTime, endTime, attendees, notes } = req.body;

    const [facility] = await db.select().from(facilitiesTable).where(eq(facilitiesTable.id, facilityId));
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

    if (!facility) return res.status(400).json({ error: "Facility not found" });
    if (!user) return res.status(400).json({ error: "User not found" });

    const [booking] = await db.insert(bookingsTable).values({
      facilityId,
      userId,
      title,
      purpose,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      attendees,
      notes,
      status: "pending",
    }).returning();

    res.status(201).json(formatBooking(booking, facility.name, user.name));
  } catch (err) {
    req.log.error({ err }, "Failed to create booking");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/bookings/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status, notes } = req.body;

    const [booking] = await db.update(bookingsTable)
      .set({ ...(status && { status }), ...(notes !== undefined && { notes }) })
      .where(eq(bookingsTable.id, id))
      .returning();

    if (!booking) return res.status(404).json({ error: "Booking not found" });

    const [facility] = await db.select().from(facilitiesTable).where(eq(facilitiesTable.id, booking.facilityId));
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, booking.userId));

    res.json(formatBooking(booking, facility?.name ?? "", user?.name ?? ""));
  } catch (err) {
    req.log.error({ err }, "Failed to update booking");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/bookings/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(bookingsTable).where(eq(bookingsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete booking");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
