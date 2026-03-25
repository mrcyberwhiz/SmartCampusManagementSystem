import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import facilitiesRouter from "./facilities";
import bookingsRouter from "./bookings";
import eventsRouter from "./events";
import announcementsRouter from "./announcements";
import campusUsersRouter from "./campus-users";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(facilitiesRouter);
router.use(bookingsRouter);
router.use(eventsRouter);
router.use(announcementsRouter);
router.use(campusUsersRouter);

export default router;
