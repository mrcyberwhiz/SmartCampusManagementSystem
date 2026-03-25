import { Router, type IRouter } from "express";
import { db, facilitiesTable, insertFacilitySchema } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/facilities", async (req, res) => {
  try {
    const facilities = await db.select().from(facilitiesTable).orderBy(facilitiesTable.name);
    res.json(facilities.map(f => ({
      ...f,
      amenities: f.amenities ?? [],
      createdAt: f.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get facilities");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/facilities/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [facility] = await db.select().from(facilitiesTable).where(eq(facilitiesTable.id, id));
    if (!facility) return res.status(404).json({ error: "Facility not found" });
    res.json({ ...facility, amenities: facility.amenities ?? [], createdAt: facility.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to get facility");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/facilities", async (req, res) => {
  try {
    const parsed = insertFacilitySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

    const [facility] = await db.insert(facilitiesTable).values(parsed.data).returning();
    res.status(201).json({ ...facility, amenities: facility.amenities ?? [], createdAt: facility.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to create facility");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/facilities/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [facility] = await db.update(facilitiesTable).set(req.body).where(eq(facilitiesTable.id, id)).returning();
    if (!facility) return res.status(404).json({ error: "Facility not found" });
    res.json({ ...facility, amenities: facility.amenities ?? [], createdAt: facility.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to update facility");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/facilities/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(facilitiesTable).where(eq(facilitiesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete facility");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
