import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import productsRouter from "./products";
import inventoryRouter from "./inventory";
import ordersRouter from "./orders";
import dispatchRouter from "./dispatch";
import agentsRouter from "./agents";
import commissionsRouter from "./commissions";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(productsRouter);
router.use(inventoryRouter);
router.use(ordersRouter);
router.use(dispatchRouter);
router.use(agentsRouter);
router.use(commissionsRouter);
router.use(adminRouter);

export default router;
