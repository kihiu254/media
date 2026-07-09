import { Router, type IRouter } from "express";
import healthRouter from "./health";
import articlesRouter from "./articles";
import categoriesRouter from "./categories";
import commentsRouter from "./comments";
import bookmarksRouter from "./bookmarks";
import usersRouter from "./users";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(articlesRouter);
router.use(categoriesRouter);
router.use(commentsRouter);
router.use(bookmarksRouter);
router.use(usersRouter);
router.use(adminRouter);

export default router;
