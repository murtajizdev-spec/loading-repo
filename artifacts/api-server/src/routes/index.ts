import { Router, type IRouter } from "express";
import healthRouter from "./health";
import languagesRouter from "./languages";
import coursesRouter from "./courses";
import chaptersRouter from "./chapters";
import lessonsRouter from "./lessons";
import quizzesRouter from "./quizzes";
import progressRouter from "./progress";
import searchRouter from "./search";
import adminRouter from "./admin";
import contactRouter from "./contact";
import portfolioAdminRouter from "./portfolioAdmin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(languagesRouter);
router.use(coursesRouter);
router.use(chaptersRouter);
router.use(lessonsRouter);
router.use(quizzesRouter);
router.use(progressRouter);
router.use(searchRouter);
router.use(adminRouter);
router.use(contactRouter);
router.use(portfolioAdminRouter);

export default router;
