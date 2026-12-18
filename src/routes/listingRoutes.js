const express = require('express');
const listingController = require('../controllers/listingController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', listingController.listListings);
router.get('/admin/review/', protect, restrictTo('admin'), listingController.listPendingListings);
router.get('/:id/', listingController.getListing);
router.post('/create/', protect, listingController.createListing);
router.patch('/:id/status/', protect, restrictTo('admin'), listingController.updateListingStatus);

module.exports = router;
