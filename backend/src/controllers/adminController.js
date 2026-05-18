const bcrypt = require("bcryptjs");
const prisma = require("../utils/prisma");
const notificationController = require("./notificationController");

const ALLOWED_CREATE_ROLES = ["STUDENT", "COMPANY", "ADMIN"];
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const getYearGrowth = (current, previous) => {
  if (!previous && !current) return 0;
  if (!previous) return 100;
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

exports.listUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        verified: true,
        createdAt: true,
      },
    });

    res.status(200).json({
      success: true,
      data: { users },
    });
  } catch (error) {
    console.error("List users error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching users",
    });
  }
};

exports.getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        companyProfile: true,
        adminProfile: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Get user profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching user profile",
    });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password, and role are required",
      });
    }

    const normalizedRole = String(role).toUpperCase();

    if (!ALLOWED_CREATE_ROLES.includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: normalizedRole,
        verified: normalizedRole === "ADMIN",
      },
    });

    if (normalizedRole === "STUDENT") {
      await prisma.studentProfile.create({
        data: { userId: user.id },
      });
    } else if (normalizedRole === "COMPANY") {
      await prisma.companyProfile.create({
        data: { userId: user.id, companyName: name },
      });
    } else if (normalizedRole === "ADMIN") {
      await prisma.adminProfile.create({
        data: { userId: user.id, createdById: req.user.id },
      });
    }

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          verified: user.verified,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating user",
    });
  }
};

exports.updateUserVerification = async (req, res) => {
  try {
    const { userId } = req.params;
    const { verified } = req.body;

    if (typeof verified !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "verified must be a boolean",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { verified },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        verified: true,
        createdAt: true,
      },
    });

    // create a self-focused verification notification
    try {
      await notificationController.createNotification({
        userId: user.id,
        type: "PROFILE_VERIFIED",
        title: "You have been verified",
        message: "You have been verified",
        relatedId: null,
      });
    } catch (e) {
      console.error("Failed to create verification notification", e);
    }

    return res.status(200).json({
      success: true,
      message: `User ${verified ? "verified" : "unverified"} successfully`,
      data: { user },
    });
  } catch (error) {
    console.error("Update user verification error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating user verification",
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (req.user?.id === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: { user: existingUser },
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting user",
    });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const previousYear = currentYear - 1;

    const [
      students,
      companies,
      offers,
      applications,
      validations,
      studentProfiles,
    ] = await Promise.all([
      prisma.user.findMany({
        where: { role: "STUDENT" },
        select: { id: true, createdAt: true },
      }),
      prisma.user.findMany({
        where: { role: "COMPANY" },
        select: { id: true, createdAt: true },
      }),
      prisma.offer.findMany({
        select: {
          id: true,
          status: true,
          createdAt: true,
          requiredSkills: true,
        },
      }),
      prisma.application.findMany({
        select: { id: true, status: true, createdAt: true },
      }),
      prisma.internshipValidation.findMany({
        select: {
          id: true,
          status: true,
          createdAt: true,
          companyId: true,
          company: {
            select: { companyName: true },
          },
        },
      }),
      prisma.studentProfile.findMany({
        select: { location: true },
      }),
    ]);

    const totalStudents = students.length;
    const activeCompanies = companies.length;
    const activeOffers = offers.filter(
      (offer) => String(offer.status || "").toLowerCase() !== "closed",
    ).length;
    const pendingValidations = validations.filter(
      (validation) => validation.status === "PENDING",
    ).length;
    const completedInternships = validations.filter(
      (validation) => validation.status === "VALIDATED",
    ).length;
    const totalApplications = applications.length;
    const placementRate = totalStudents
      ? Number(((completedInternships / totalStudents) * 100).toFixed(1))
      : 0;

    const countByMonth = (rows, predicate) => {
      const counts = Array.from({ length: 12 }, () => 0);
      rows.forEach((row) => {
        const date = new Date(row.createdAt);
        if (date.getFullYear() !== currentYear) return;
        if (predicate && !predicate(row)) return;
        counts[date.getMonth()] += 1;
      });
      return counts;
    };

    const applicationsTrend = {
      labels: MONTH_LABELS,
      applications: countByMonth(applications),
      acceptances: countByMonth(
        applications,
        (row) => row.status === "ACCEPTED",
      ),
    };

    const placementDistribution = {
      labels: ["Validated", "Pending", "Rejected"],
      values: [
        validations.filter((validation) => validation.status === "VALIDATED")
          .length,
        validations.filter((validation) => validation.status === "PENDING")
          .length,
        validations.filter((validation) => validation.status === "REJECTED")
          .length,
      ],
    };

    const wilayaMap = new Map();
    studentProfiles.forEach((profile) => {
      const location = String(profile.location || "Unknown").trim();
      wilayaMap.set(location, (wilayaMap.get(location) || 0) + 1);
    });
    const wilayaDistribution = [...wilayaMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const skillMap = new Map();
    offers.forEach((offer) => {
      (offer.requiredSkills || []).forEach((skill) => {
        const normalizedSkill = String(skill || "").trim();
        if (!normalizedSkill) return;
        skillMap.set(normalizedSkill, (skillMap.get(normalizedSkill) || 0) + 1);
      });
    });
    const skillsDemand = [...skillMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const growthYears = [2022, 2023, 2024, 2025];
    const growthByYear = growthYears.map((year) => ({
      year,
      students: students.filter(
        (item) => new Date(item.createdAt).getFullYear() === year,
      ).length,
      companies: companies.filter(
        (item) => new Date(item.createdAt).getFullYear() === year,
      ).length,
      offers: offers.filter(
        (item) => new Date(item.createdAt).getFullYear() === year,
      ).length,
    }));

    const topCompaniesMap = new Map();
    validations
      .filter((validation) => validation.status === "VALIDATED")
      .forEach((validation) => {
        const companyName =
          validation.company?.companyName || "Unknown Company";
        topCompaniesMap.set(
          companyName,
          (topCompaniesMap.get(companyName) || 0) + 1,
        );
      });
    const topCompanies = [...topCompaniesMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const currentYearStudents = students.filter(
      (item) => new Date(item.createdAt).getFullYear() === currentYear,
    ).length;
    const previousYearStudents = students.filter(
      (item) => new Date(item.createdAt).getFullYear() === previousYear,
    ).length;
    const currentYearCompanies = companies.filter(
      (item) => new Date(item.createdAt).getFullYear() === currentYear,
    ).length;
    const previousYearCompanies = companies.filter(
      (item) => new Date(item.createdAt).getFullYear() === previousYear,
    ).length;
    const currentYearOffers = offers.filter(
      (item) => new Date(item.createdAt).getFullYear() === currentYear,
    ).length;
    const previousYearOffers = offers.filter(
      (item) => new Date(item.createdAt).getFullYear() === previousYear,
    ).length;
    const currentYearValidated = validations.filter(
      (item) =>
        item.status === "VALIDATED" &&
        new Date(item.createdAt).getFullYear() === currentYear,
    ).length;
    const previousYearValidated = validations.filter(
      (item) =>
        item.status === "VALIDATED" &&
        new Date(item.createdAt).getFullYear() === previousYear,
    ).length;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalStudents,
          activeCompanies,
          activeOffers,
          pendingValidations,
          completedInternships,
          totalApplications,
          placementRate,
          studentGrowth: getYearGrowth(
            currentYearStudents,
            previousYearStudents,
          ),
          companyGrowth: getYearGrowth(
            currentYearCompanies,
            previousYearCompanies,
          ),
          offerGrowth: getYearGrowth(currentYearOffers, previousYearOffers),
          placementGrowth: getYearGrowth(
            currentYearValidated,
            previousYearValidated,
          ),
        },
        totalStudents,
        activeCompanies,
        activeOffers,
        pendingValidations,
        completedInternships,
        totalApplications,
        placementRate,
        applicationsTrend,
        placementDistribution,
        wilayaDistribution,
        skillsDemand,
        growthByYear,
        topCompanies,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard stats",
    });
  }
};

exports.getPendingValidations = async (req, res) => {
  try {
    // Get internship validations waiting for admin decision
    const validations = await prisma.internshipValidation.findMany({
      where: { status: "PENDING" },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            studentProfile: {
              select: {
                university: true,
                major: true,
                year: true,
                phone: true,
                location: true,
                linkedIn: true,
                github: true,
                portfolio: true,
                education: true,
                languages: true,
                bio: true,
                skills: true,
              },
            },
          },
        },
        offer: {
          select: {
            id: true,
            jobTitle: true,
            description: true,
            location: true,
            startDate: true,
            endDate: true,
            type: true,
            salary: true,
            applicationDeadline: true,
            requiredSkills: true,
            company: {
              select: {
                id: true,
                companyName: true,
                logoUrl: true,
                user: {
                  select: {
                    email: true,
                  },
                },
                industry: true,
                size: true,
                website: true,
                linkedIn: true,
                phone: true,
                address: true,
                mission: true,
                description: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Format the response
    const formattedData = validations.map((validation) => ({
      id: validation.id,
      applicationId: validation.applicationId,
      studentId: validation.student.id,
      student: validation.student.name,
      studentEmail: validation.student.email,
      university:
        validation.student.studentProfile?.university || "Not specified",
      major: validation.student.studentProfile?.major || "",
      year: validation.student.studentProfile?.year || null,
      studentPhone: validation.student.studentProfile?.phone || "",
      studentLocation: validation.student.studentProfile?.location || "",
      studentLinkedIn: validation.student.studentProfile?.linkedIn || "",
      studentGithub: validation.student.studentProfile?.github || "",
      studentPortfolio: validation.student.studentProfile?.portfolio || "",
      studentEducation: validation.student.studentProfile?.education || "",
      studentLanguages: validation.student.studentProfile?.languages || [],
      studentBio: validation.student.studentProfile?.bio || "",
      studentSkills: validation.student.studentProfile?.skills || [],
      offerId: validation.offer.id,
      company: validation.offer.company.companyName,
      companyId: validation.offer.company.id,
      companyEmail: validation.offer.company.user?.email || "",
      companyLogoUrl: validation.offer.company.logoUrl || "",
      companyIndustry: validation.offer.company.industry || "",
      companySize: validation.offer.company.size || "",
      companyWebsite: validation.offer.company.website || "",
      companyLinkedIn: validation.offer.company.linkedIn || "",
      companyPhone: validation.offer.company.phone || "",
      companyAddress: validation.offer.company.address || "",
      companyMission: validation.offer.company.mission || "",
      companyDescription: validation.offer.company.description || "",
      position: validation.offer.jobTitle,
      offerDescription: validation.offer.description || "",
      location: validation.offer.location,
      duration:
        validation.offer.startDate && validation.offer.endDate
          ? `${new Date(validation.offer.startDate).toISOString().split("T")[0]} – ${new Date(validation.offer.endDate).toISOString().split("T")[0]}`
          : null,
      offerType: validation.offer.type || "",
      offerSalary: validation.offer.salary ?? null,
      offerDeadline: validation.offer.applicationDeadline,
      offerSkills: validation.offer.requiredSkills || [],
      submitted: new Date(validation.createdAt).toISOString().split("T")[0],
      status: validation.status,
    }));

    res.status(200).json({
      success: true,
      data: { applications: formattedData },
    });
  } catch (error) {
    console.error("Pending validations error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching pending validations",
    });
  }
};

exports.getAllValidations = async (req, res) => {
  try {
    // Get all internship validations with their details
    const validations = await prisma.internshipValidation.findMany({
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            studentProfile: {
              select: {
                university: true,
                major: true,
                year: true,
                phone: true,
                location: true,
                linkedIn: true,
                github: true,
                portfolio: true,
                education: true,
                languages: true,
                bio: true,
                skills: true,
              },
            },
          },
        },
        offer: {
          select: {
            id: true,
            jobTitle: true,
            description: true,
            location: true,
            startDate: true,
            endDate: true,
            type: true,
            salary: true,
            applicationDeadline: true,
            requiredSkills: true,
            company: {
              select: {
                id: true,
                companyName: true,
                logoUrl: true,
                user: {
                  select: {
                    email: true,
                  },
                },
                industry: true,
                size: true,
                website: true,
                linkedIn: true,
                phone: true,
                address: true,
                mission: true,
                description: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Format the response
    const formattedData = validations.map((validation) => ({
      id: validation.id,
      applicationId: validation.applicationId,
      studentId: validation.student.id,
      student: validation.student.name,
      studentEmail: validation.student.email,
      university:
        validation.student.studentProfile?.university || "Not specified",
      major: validation.student.studentProfile?.major || "",
      year: validation.student.studentProfile?.year || null,
      studentPhone: validation.student.studentProfile?.phone || "",
      studentLocation: validation.student.studentProfile?.location || "",
      studentLinkedIn: validation.student.studentProfile?.linkedIn || "",
      studentGithub: validation.student.studentProfile?.github || "",
      studentPortfolio: validation.student.studentProfile?.portfolio || "",
      studentEducation: validation.student.studentProfile?.education || "",
      studentLanguages: validation.student.studentProfile?.languages || [],
      studentBio: validation.student.studentProfile?.bio || "",
      studentSkills: validation.student.studentProfile?.skills || [],
      offerId: validation.offer.id,
      company: validation.offer.company.companyName,
      companyId: validation.offer.company.id,
      companyEmail: validation.offer.company.user?.email || "",
      companyLogoUrl: validation.offer.company.logoUrl || "",
      companyIndustry: validation.offer.company.industry || "",
      companySize: validation.offer.company.size || "",
      companyWebsite: validation.offer.company.website || "",
      companyLinkedIn: validation.offer.company.linkedIn || "",
      companyPhone: validation.offer.company.phone || "",
      companyAddress: validation.offer.company.address || "",
      companyMission: validation.offer.company.mission || "",
      companyDescription: validation.offer.company.description || "",
      position: validation.offer.jobTitle,
      offerDescription: validation.offer.description || "",
      location: validation.offer.location,
      duration:
        validation.offer.startDate && validation.offer.endDate
          ? `${new Date(validation.offer.startDate).toISOString().split("T")[0]} – ${new Date(validation.offer.endDate).toISOString().split("T")[0]}`
          : null,
      offerType: validation.offer.type || "",
      offerSalary: validation.offer.salary ?? null,
      offerDeadline: validation.offer.applicationDeadline,
      offerSkills: validation.offer.requiredSkills || [],
      submitted: new Date(validation.createdAt).toISOString().split("T")[0],
      status: validation.status,
      agreementPdfUrl: validation.agreementPdfUrl,
    }));

    res.status(200).json({
      success: true,
      data: { applications: formattedData },
    });
  } catch (error) {
    console.error("All validations error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching validations",
    });
  }
};

exports.validateApplication = async (req, res) => {
  try {
    const { applicationId, status, agreementPdfUrl } = req.body;
    const hasAgreementPdfUrl = Object.prototype.hasOwnProperty.call(
      req.body,
      "agreementPdfUrl",
    );

    if (!applicationId) {
      return res.status(400).json({
        success: false,
        message: "Validation ID is required",
      });
    }

    const normalizedStatus = status ? String(status).toUpperCase() : null;

    if (
      normalizedStatus &&
      !["VALIDATED", "REJECTED"].includes(normalizedStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const validation = await prisma.internshipValidation.findUnique({
      where: { id: applicationId },
      select: {
        id: true,
        applicationId: true,
      },
    });

    if (!validation) {
      return res.status(404).json({
        success: false,
        message: "Validation not found",
      });
    }

    const validationUpdateData = {};

    if (normalizedStatus) {
      validationUpdateData.status = normalizedStatus;
      validationUpdateData.validatedById = req.user.id;
      validationUpdateData.validatedAt = new Date();
    }

    if (hasAgreementPdfUrl) {
      if (typeof agreementPdfUrl === "string") {
        validationUpdateData.agreementPdfUrl = agreementPdfUrl.trim() || null;
      } else if (agreementPdfUrl === null) {
        validationUpdateData.agreementPdfUrl = null;
      }
    }

    const updatedValidation = await prisma.internshipValidation.update({
      where: { id: validation.id },
      data: validationUpdateData,
    });

    let updatedApplication = null;

    if (normalizedStatus) {
      updatedApplication = await prisma.application.update({
        where: { id: validation.applicationId },
        data: {
          status: normalizedStatus,
        },
      });
    }

    // send notifications to student and company when admin validates/rejects
    try {
      if (normalizedStatus) {
        const fullValidation = await prisma.internshipValidation.findUnique({
          where: { id: validation.id },
          include: {
            student: { select: { id: true, name: true } },
            company: { select: { id: true, userId: true, companyName: true } },
          },
        });

        if (fullValidation) {
          const studentUserId = fullValidation.student.id;
          const companyUserId = fullValidation.company.userId;

          const studentMessage =
            normalizedStatus === "VALIDATED"
              ? `Your internship at ${fullValidation.company.companyName} has been validated.`
              : `Your internship at ${fullValidation.company.companyName} could not be validated.`;

          await notificationController.createNotification({
            userId: studentUserId,
            type:
              normalizedStatus === "VALIDATED"
                ? "INTERNSHIP_VALIDATED"
                : "INTERNSHIP_REJECTED",
            title:
              normalizedStatus === "VALIDATED"
                ? "Your internship is validated"
                : "Your internship was rejected",
            message: studentMessage,
            relatedId: fullValidation.applicationId,
          });

          if (companyUserId) {
            const companyMessage =
              normalizedStatus === "VALIDATED"
                ? `${fullValidation.student.name}'s internship was validated by admin.`
                : `${fullValidation.student.name}'s internship was rejected by admin.`;

            await notificationController.createNotification({
              userId: companyUserId,
              type:
                normalizedStatus === "VALIDATED"
                  ? "INTERNSHIP_VALIDATED"
                  : "INTERNSHIP_REJECTED",
              title:
                normalizedStatus === "VALIDATED"
                  ? "Internship validated"
                  : "Internship rejected",
              message: companyMessage,
              relatedId: fullValidation.applicationId,
            });
          }
        }
      }
    } catch (e) {
      console.error("Failed to send validation notifications", e);
    }

    res.status(200).json({
      success: true,
      message: normalizedStatus
        ? `Application ${normalizedStatus.toLowerCase()} successfully`
        : "Agreement PDF saved successfully",
      data: {
        validation: updatedValidation,
        application: updatedApplication,
      },
    });
  } catch (error) {
    console.error("Validate application error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating application",
    });
  }
};
