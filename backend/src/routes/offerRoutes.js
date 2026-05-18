const express = require("express");
const router = express.Router();
const offerController = require("../controllers/offerController");
const applicationController = require("../controllers/applicationController");
const { authMiddleware, authorize } = require("../middleware/authMiddleware");

// Public routes (anyone can view offers)
router.get("/offers", offerController.getOffers);
router.get("/offers/:offerId", offerController.getOfferById);

// Company routes (company-only)
router.post(
  "/company/offers",
  authMiddleware,
  authorize("COMPANY"),
  offerController.createOffer,
);
router.get(
  "/company/offers",
  authMiddleware,
  authorize("COMPANY"),
  offerController.getCompanyOffers,
);
router.put(
  "/company/offers/:offerId",
  authMiddleware,
  authorize("COMPANY"),
  offerController.updateOffer,
);
router.delete(
  "/company/offers/:offerId",
  authMiddleware,
  authorize("COMPANY"),
  offerController.deleteOffer,
);

// Student application routes
router.post(
  "/student/applications",
  authMiddleware,
  authorize("STUDENT"),
  applicationController.applyToOffer,
);
router.get(
  "/student/applications",
  authMiddleware,
  authorize("STUDENT"),
  applicationController.getStudentApplications,
);

// Company candidate routes
router.get(
  "/company/candidates",
  authMiddleware,
  authorize("COMPANY"),
  applicationController.getCompanyCandidates,
);
router.patch(
  "/company/applications/:applicationId/status",
  authMiddleware,
  authorize("COMPANY"),
  applicationController.updateApplicationStatus,
);

module.exports = router;
