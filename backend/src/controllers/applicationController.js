const prisma = require("../utils/prisma");
const notificationController = require("./notificationController");

// Student applies to an offer
exports.applyToOffer = async (req, res) => {
  try {
    const studentId = req.user?.id;
    const { offerId } = req.body;

    if (!offerId) {
      return res.status(400).json({
        success: false,
        message: "offerId is required",
      });
    }

    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      include: {
        company: {
          select: {
            companyName: true,
          },
        },
      },
    });

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found",
      });
    }

    const existing = await prisma.application.findUnique({
      where: {
        studentId_offerId: {
          studentId,
          offerId,
        },
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You already applied to this offer",
      });
    }

    // Check if student has an active (VALIDATED) internship
    const activeInternship = await prisma.internshipValidation.findFirst({
      where: {
        studentId,
        status: "VALIDATED",
      },
      include: {
        offer: {
          include: {
            company: {
              select: {
                companyName: true,
              },
            },
          },
        },
      },
    });

    if (activeInternship) {
      return res.status(403).json({
        success: false,
        message: `You cannot apply to a new internship while you have an active one. Please finish your current internship at ${activeInternship.offer.company.companyName} before applying to another one.`,
      });
    }

    const application = await prisma.application.create({
      data: {
        studentId,
        offerId,
      },
      include: {
        offer: {
          select: {
            id: true,
            jobTitle: true,
            location: true,
            type: true,
            startDate: true,
            endDate: true,
            salary: true,
            applicationDeadline: true,
            requiredSkills: true,
            company: {
              select: {
                companyName: true,
                logoUrl: true,
              },
            },
          },
        },
      },
    });

    // notify the company that a new application was submitted
    try {
      // use the offer's companyId (from initial lookup) to get the company user
      const companyProfile = await prisma.companyProfile.findUnique({
        where: { id: offer.companyId },
        select: { userId: true },
      });
      if (companyProfile?.userId) {
        await notificationController.createNotification({
          userId: companyProfile.userId,
          type: "APPLICATION_RECEIVED",
          title: `New application for ${application.offer.jobTitle}`,
          message: `${req.user?.name || "A student"} applied for ${application.offer.jobTitle}`,
          relatedId: application.id,
        });
      }
    } catch (e) {
      console.error("Failed to create application notification", e);
    }

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: { application },
    });
  } catch (error) {
    console.error("Apply to offer error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while submitting application",
    });
  }
};

// Student gets own applications
exports.getStudentApplications = async (req, res) => {
  try {
    const studentId = req.user?.id;

    const applications = await prisma.application.findMany({
      where: { studentId },
      include: {
        internshipValidation: {
          select: {
            id: true,
            agreementPdfUrl: true,
            status: true,
          },
        },
        offer: {
          include: {
            company: {
              select: {
                id: true,
                companyName: true,
                logoUrl: true,
                industry: true,
                address: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Student applications retrieved successfully",
      data: {
        applications,
        count: applications.length,
      },
    });
  } catch (error) {
    console.error("Get student applications error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error fetching student applications",
    });
  }
};

// Company gets all candidates for their offers
exports.getCompanyCandidates = async (req, res) => {
  try {
    const userId = req.user?.id;

    const company = await prisma.companyProfile.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!company) {
      return res.status(403).json({
        success: false,
        message: "Only company accounts can view candidates",
      });
    }

     // build student select dynamically to support deployments where digitalCv model may be absent
    const studentSelect = {
      id: true,
      name: true,
      email: true,
      studentProfile: {
        select: {
          avatarUrl: true,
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
      studentExperiences: {
        select: {
          id: true,
          role: true,
          company: true,
          location: true,
          dates: true,
          description: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      studentProjects: {
        select: {
          id: true,
          title: true,
          description: true,
          projectUrl: true,
          tags: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    };

    // include digitalCv only when Prisma client exposes it (schema may have removed this model)
    if (prisma.digitalCv) {
      studentSelect.digitalCv = {
        select: {
          title: true,
          summary: true,
          education: true,
          experiences: true,
          projects: true,
          skills: true,
          languages: true,
          cvPdfUrl: true,
        },
      };
    }

    const applications = await prisma.application.findMany({
      where: {
        offer: {
          companyId: company.id,
        },
      },
      include: {
        internshipValidation: {
          select: {
            id: true,
            agreementPdfUrl: true,
            status: true,
          },
        },
        student: {
          select: studentSelect,
        },
        offer: {
          select: {
            id: true,
            jobTitle: true,
            location: true,
            type: true,
            startDate: true,
            endDate: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Company candidates retrieved successfully",
      data: {
        applications,
        count: applications.length,
      },
    });
  } catch (error) {
    console.error("Get company candidates error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error fetching company candidates",
    });
  }
};

// Company updates application status
exports.updateApplicationStatus = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { applicationId } = req.params;
    const { status } = req.body;

    const normalizedStatus = String(status || "").toUpperCase();
    const allowedStatuses = ["PENDING", "ACCEPTED", "REJECTED"];

    if (!allowedStatuses.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Status must be PENDING, ACCEPTED, or REJECTED",
      });
    }

    const company = await prisma.companyProfile.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!company) {
      return res.status(403).json({
        success: false,
        message: "Only company accounts can update candidate status",
      });
    }

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        offer: {
          select: {
            companyId: true,
          },
        },
      },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (application.offer.companyId !== company.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to update this application",
      });
    }

    const updatedApplication = await prisma.application.update({
      where: { id: applicationId },
      data: {
        status: normalizedStatus,
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        offer: {
          select: {
            id: true,
            jobTitle: true,
          },
        },
      },
    });

    // notify the student about status change
    try {
      const notifType =
        normalizedStatus === "ACCEPTED"
          ? "APPLICATION_ACCEPTED"
          : normalizedStatus === "REJECTED"
            ? "APPLICATION_REJECTED"
            : null;
      if (notifType) {
        await notificationController.createNotification({
          userId: updatedApplication.student.id,
          type: notifType,
          title:
            notifType === "APPLICATION_ACCEPTED"
              ? "Your application was accepted"
              : "Your application was not selected",
          message:
            notifType === "APPLICATION_ACCEPTED"
              ? `Your application for ${updatedApplication.offer.jobTitle} was accepted.`
              : `Your application for ${updatedApplication.offer.jobTitle} was not selected.`,
          relatedId: updatedApplication.id,
        });
      }
    } catch (e) {
      console.error("Failed to create status change notification", e);
    }

    // If the company accepted the application, ensure an InternshipValidation exists
    let createdValidation = null;
    if (normalizedStatus === "ACCEPTED") {
      const existingValidation = await prisma.internshipValidation.findUnique({
        where: { applicationId: applicationId },
        select: { id: true },
      });

      if (!existingValidation) {
        createdValidation = await prisma.internshipValidation.create({
          data: {
            applicationId: applicationId,
            companyId: company.id,
            studentId: application.studentId,
            offerId: application.offerId,
            status: "PENDING",
          },
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      data: { application: updatedApplication, validation: createdValidation },
    });
  } catch (error) {
    console.error("Update application status error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error updating application status",
    });
  }
};
