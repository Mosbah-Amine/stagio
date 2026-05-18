const prisma = require("../utils/prisma");

const normalizeType = (value) => String(value || "").toLowerCase();

const mapOffer = (offer) => ({
  id: offer.id,
  companyId: offer.companyId,
  jobTitle: offer.jobTitle,
  description: offer.description,
  location: offer.location,
  type: offer.type,
  startDate: offer.startDate,
  endDate: offer.endDate,
  salary: offer.salary,
  applicationDeadline: offer.applicationDeadline,
  requiredSkills: Array.isArray(offer.requiredSkills)
    ? offer.requiredSkills
    : [],
  status: offer.status,
  createdAt: offer.createdAt,
  updatedAt: offer.updatedAt,
  company: offer.company,
  _count: offer._count,
});

exports.getOffers = async (req, res) => {
  try {
    const { status } = req.query;
    const where = {};

    if (status) {
      where.status = String(status).toLowerCase();
    }

    const offers = await prisma.offer.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            userId: true,
            companyName: true,
            logoUrl: true,
            industry: true,
            address: true,
            user: {
              select: {
                verified: true,
              },
            },
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Offers retrieved successfully",
      data: {
        offers: offers.map(mapOffer),
        count: offers.length,
      },
    });
  } catch (error) {
    console.error("Get offers error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error fetching offers",
    });
  }
};

exports.getOfferById = async (req, res) => {
  try {
    const { offerId } = req.params;

    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      include: {
        company: {
          select: {
            id: true,
            userId: true,
            companyName: true,
            logoUrl: true,
            industry: true,
            address: true,
            description: true,
            website: true,
            linkedIn: true,
            user: {
              select: {
                verified: true,
              },
            },
          },
        },
        _count: {
          select: {
            applications: true,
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

    return res.status(200).json({
      success: true,
      message: "Offer retrieved successfully",
      data: { offer: mapOffer(offer) },
    });
  } catch (error) {
    console.error("Get offer by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error fetching offer",
    });
  }
};

exports.createOffer = async (req, res) => {
  try {
    const userId = req.user?.id;
    const {
      jobTitle,
      description,
      location,
      type,
      startDate,
      endDate,
      salary,
      applicationDeadline,
      requiredSkills,
    } = req.body;

    if (
      !jobTitle ||
      !description ||
      !location ||
      !type ||
      !startDate ||
      !endDate ||
      !applicationDeadline
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const company = await prisma.companyProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            role: true,
            verified: true,
          },
        },
      },
    });

    if (
      !company ||
      String(company.user?.role || "").toUpperCase() !== "COMPANY"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only company accounts can create offers",
      });
    }

    if (company.user?.verified === false) {
      return res.status(403).json({
        success: false,
        message: "You need to be verified first to post offers.",
      });
    }

    const normalizedType = normalizeType(type);
    if (!["onsite", "remote", "hybrid"].includes(normalizedType)) {
      return res.status(400).json({
        success: false,
        message: "Type must be onsite, remote, or hybrid",
      });
    }

    const offer = await prisma.offer.create({
      data: {
        companyId: company.id,
        jobTitle,
        description,
        location,
        type: normalizedType,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        salary: salary ? parseInt(salary, 10) : null,
        applicationDeadline: new Date(applicationDeadline),
        requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
        status: "active",
      },
      include: {
        company: {
          select: {
            id: true,
            userId: true,
            companyName: true,
            logoUrl: true,
            industry: true,
            address: true,
            user: {
              select: {
                verified: true,
              },
            },
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Offer created successfully",
      data: { offer: mapOffer(offer) },
    });
  } catch (error) {
    console.error("Create offer error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error creating offer",
    });
  }
};

exports.getCompanyOffers = async (req, res) => {
  try {
    const userId = req.user?.id;

    const company = await prisma.companyProfile.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!company) {
      return res.status(403).json({
        success: false,
        message: "Only company accounts can view offers",
      });
    }

    const offers = await prisma.offer.findMany({
      where: { companyId: company.id },
      include: {
        company: {
          select: {
            id: true,
            userId: true,
            companyName: true,
            logoUrl: true,
            industry: true,
            address: true,
            user: {
              select: {
                verified: true,
              },
            },
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Company offers retrieved successfully",
      data: {
        offers: offers.map(mapOffer),
        count: offers.length,
      },
    });
  } catch (error) {
    console.error("Get company offers error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error fetching company offers",
    });
  }
};

exports.updateOffer = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { offerId } = req.params;
    const {
      jobTitle,
      description,
      location,
      type,
      startDate,
      endDate,
      salary,
      applicationDeadline,
      requiredSkills,
      status,
    } = req.body;

    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      select: {
        id: true,
        companyId: true,
      },
    });

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found",
      });
    }

    const company = await prisma.companyProfile.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!company || company.id !== offer.companyId) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to update this offer",
      });
    }

    const updateData = {};
    if (typeof jobTitle === "string") updateData.jobTitle = jobTitle;
    if (typeof description === "string") updateData.description = description;
    if (typeof location === "string") updateData.location = location;

    if (typeof type === "string") {
      const normalizedType = normalizeType(type);
      if (!["onsite", "remote", "hybrid"].includes(normalizedType)) {
        return res.status(400).json({
          success: false,
          message: "Type must be onsite, remote, or hybrid",
        });
      }
      updateData.type = normalizedType;
    }

    if (startDate !== undefined) updateData.startDate = new Date(startDate);
    if (endDate !== undefined) updateData.endDate = new Date(endDate);
    if (salary !== undefined)
      updateData.salary =
        salary === null || salary === "" ? null : parseInt(salary, 10);
    if (applicationDeadline)
      updateData.applicationDeadline = new Date(applicationDeadline);
    if (requiredSkills !== undefined) {
      updateData.requiredSkills = Array.isArray(requiredSkills)
        ? requiredSkills
        : [];
    }
    if (typeof status === "string") updateData.status = status.toLowerCase();

    const updatedOffer = await prisma.offer.update({
      where: { id: offerId },
      data: updateData,
      include: {
        company: {
          select: {
            id: true,
            userId: true,
            companyName: true,
            logoUrl: true,
            industry: true,
            address: true,
            user: {
              select: {
                verified: true,
              },
            },
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: "Offer updated successfully",
      data: { offer: mapOffer(updatedOffer) },
    });
  } catch (error) {
    console.error("Update offer error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error updating offer",
    });
  }
};

exports.deleteOffer = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { offerId } = req.params;

    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      select: { id: true, companyId: true },
    });

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found",
      });
    }

    const company = await prisma.companyProfile.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!company || company.id !== offer.companyId) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to delete this offer",
      });
    }

    await prisma.offer.delete({ where: { id: offerId } });

    return res.status(200).json({
      success: true,
      message: "Offer deleted successfully",
    });
  } catch (error) {
    console.error("Delete offer error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error deleting offer",
    });
  }
};
