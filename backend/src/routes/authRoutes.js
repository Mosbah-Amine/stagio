const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const adminController = require("../controllers/adminController");
const studentController = require("../controllers/studentController");
const companyController = require("../controllers/companyController");
const { authMiddleware, authorize } = require("../middleware/authMiddleware");

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);

// Protected routes
router.get("/me", authMiddleware, authController.getMe);
router.get(
  "/admin/users",
  authMiddleware,
  authorize("ADMIN"),
  adminController.listUsers,
);
router.get(
  "/admin/users/:userId/profile",
  authMiddleware,
  authorize("ADMIN"),
  adminController.getUserProfile,
);
router.post(
  "/admin/users",
  authMiddleware,
  authorize("ADMIN"),
  adminController.createUser,
);
router.patch(
  "/admin/users/:userId/verification",
  authMiddleware,
  authorize("ADMIN"),
  adminController.updateUserVerification,
);
router.delete(
  "/admin/users/:userId",
  authMiddleware,
  authorize("ADMIN"),
  adminController.deleteUser,
);
router.get(
  "/admin/dashboard/stats",
  authMiddleware,
  authorize("ADMIN"),
  adminController.getDashboardStats,
);
router.get(
  "/admin/validations/pending",
  authMiddleware,
  authorize("ADMIN"),
  adminController.getPendingValidations,
);
router.get(
  "/admin/validations",
  authMiddleware,
  authorize("ADMIN"),
  adminController.getAllValidations,
);
router.post(
  "/admin/validations/update",
  authMiddleware,
  authorize("ADMIN"),
  adminController.validateApplication,
);

router.get(
  "/student/profile",
  authMiddleware,
  authorize("STUDENT"),
  studentController.getProfile,
);
router.put(
  "/student/profile",
  authMiddleware,
  authorize("STUDENT"),
  studentController.updateProfile,
);

router.post(
  "/student/experiences",
  authMiddleware,
  authorize("STUDENT"),
  studentController.createExperience,
);
router.put(
  "/student/experiences/:id",
  authMiddleware,
  authorize("STUDENT"),
  studentController.updateExperience,
);
router.delete(
  "/student/experiences/:id",
  authMiddleware,
  authorize("STUDENT"),
  studentController.deleteExperience,
);

router.post(
  "/student/projects",
  authMiddleware,
  authorize("STUDENT"),
  studentController.createProject,
);
router.put(
  "/student/projects/:id",
  authMiddleware,
  authorize("STUDENT"),
  studentController.updateProject,
);
router.delete(
  "/student/projects/:id",
  authMiddleware,
  authorize("STUDENT"),
  studentController.deleteProject,
);

router.post(
  "/student/educations",
  authMiddleware,
  authorize("STUDENT"),
  studentController.createEducation,
);
router.put(
  "/student/educations/:id",
  authMiddleware,
  authorize("STUDENT"),
  studentController.updateEducation,
);
router.delete(
  "/student/educations/:id",
  authMiddleware,
  authorize("STUDENT"),
  studentController.deleteEducation,
);

router.get(
  "/student/digital-cv",
  authMiddleware,
  authorize("STUDENT"),
  studentController.getDigitalCv,
);
router.put(
  "/student/digital-cv",
  authMiddleware,
  authorize("STUDENT"),
  studentController.upsertDigitalCv,
);

router.get(
  "/company/profile",
  authMiddleware,
  authorize("COMPANY"),
  companyController.getProfile,
);
router.put(
  "/company/profile",
  authMiddleware,
  authorize("COMPANY"),
  companyController.updateProfile,
);

module.exports = router;
