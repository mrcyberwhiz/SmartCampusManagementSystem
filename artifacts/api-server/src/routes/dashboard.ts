import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { facilitiesTable, bookingsTable, eventsTable, usersTable } from "@workspace/db";
import { count, eq, and, gte, lt, or } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/stats", async (req, res) => {
  try {
    const now = new Date();

    const [totalStudents] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.status, "active"));
    const [totalFacilities] = await db.select({ count: count() }).from(facilitiesTable);
    const [activeBookings] = await db.select({ count: count() }).from(bookingsTable).where(
      and(eq(bookingsTable.status, "approved"), gte(bookingsTable.endTime, now))
    );
    const [upcomingEvents] = await db.select({ count: count() }).from(eventsTable).where(
      or(eq(eventsTable.status, "upcoming"), eq(eventsTable.status, "ongoing"))
    );
    const [pendingBookings] = await db.select({ count: count() }).from(bookingsTable).where(eq(bookingsTable.status, "pending"));

    const occupiedCount = await db.select({ count: count() }).from(facilitiesTable).where(eq(facilitiesTable.status, "occupied"));
    const totalFacilitiesCount = totalFacilities.count || 1;
    const occupancyRate = Math.round((occupiedCount[0].count / totalFacilitiesCount) * 100);

    res.json({
      totalStudents: totalStudents.count,
      totalFacilities: totalFacilities.count,
      activeBookings: activeBookings.count,
      upcomingEvents: upcomingEvents.count,
      occupancyRate,
      pendingBookings: pendingBookings.count,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/alerts", async (req, res) => {
  try {
    const now = new Date();
    const alerts: Array<{
      id: number;
      title: string;
      message: string;
      type: "info" | "warning" | "error" | "success";
      createdAt: string;
    }> = [];

    let id = 1;

    const maintenanceFacilities = await db
      .select()
      .from(facilitiesTable)
      .where(eq(facilitiesTable.status, "maintenance"))
      .limit(3);

    for (const f of maintenanceFacilities) {
      alerts.push({
        id: id++,
        title: "Facility Under Maintenance",
        message: `${f.name} in ${f.building} is currently under maintenance`,
        type: "warning",
        createdAt: new Date().toISOString(),
      });
    }

    const pendingBookings = await db
      .select({ count: count() })
      .from(bookingsTable)
      .where(eq(bookingsTable.status, "pending"));

    if (pendingBookings[0].count > 0) {
      alerts.push({
        id: id++,
        title: "Pending Booking Requests",
        message: `${pendingBookings[0].count} booking request(s) awaiting approval`,
        type: "info",
        createdAt: new Date().toISOString(),
      });
    }

    const upcomingEventsToday = await db
      .select()
      .from(eventsTable)
      .where(
        and(
          eq(eventsTable.status, "upcoming"),
          gte(eventsTable.startTime, now),
          lt(eventsTable.startTime, new Date(now.getTime() + 24 * 60 * 60 * 1000))
        )
      )
      .limit(2);

    for (const e of upcomingEventsToday) {
      alerts.push({
        id: id++,
        title: "Event Today",
        message: `"${e.title}" is scheduled today at ${e.location}`,
        type: "info",
        createdAt: new Date().toISOString(),
      });
    }

    if (alerts.length === 0) {
      alerts.push({
        id: id++,
        title: "All Systems Operational",
        message: "No pending issues. Campus is running smoothly.",
        type: "success",
        createdAt: new Date().toISOString(),
      });
    }

    res.json(alerts);
  } catch (err) {
    req.log.error({ err }, "Failed to get alerts");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
