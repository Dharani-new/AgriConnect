import express from "express"
import { createFarmer, farmerDetails, updateFarmerProfile } from "../controllers/farmerControllers.js"
import { Request } from "../models/User.js";

const router = express.Router();

router.post('/', createFarmer);
router.get('/profile/:farmerID', farmerDetails);
router.put('/profile/:farmerID', updateFarmerProfile);

router.get('/requests/:farmerId', async (req, res) => {
    try {
        const { farmerId } = req.params;
        const requests = await Request.find({ farmerId })
            .populate('customer', 'name phone location')
            .populate('crop', 'name type season status');
        res.json(requests);
    } catch (error) {
        console.log(error.message)
        res.status(500).json({ message: 'Error fetching requests', error });
    }
});
export default router;