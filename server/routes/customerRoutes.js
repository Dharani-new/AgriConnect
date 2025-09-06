import express from "express"
import { createCustomer, getCustomerHistory,allCrops } from "../controllers/customerController.js"

const router = express.Router();

router.post('/', createCustomer);
router.get('/:customerId/history', getCustomerHistory);
router.get('/buy',allCrops)
export default router;