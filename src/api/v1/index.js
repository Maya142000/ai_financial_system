import express from "express";
const apiRouter = express.Router();

import financeRouter from "../v1/components/Finance/financeRoutes.js"
apiRouter.use("/finance", financeRouter)

export default apiRouter