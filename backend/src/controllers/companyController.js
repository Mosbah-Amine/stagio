const prisma = require("../utils/prisma");

const normalizeList = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const normalizeInt = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
};

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

exports.getProfile = async (req, res) => {
  try {
    const companyId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: companyId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        verified: true,
        companyProfile: true,
      },
    });

    if (!user || user.role !== "COMPANY") {
      return res.status(404).json({
        success: false,
        message: "Company profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          verified: Boolean(user.verified),
        },
        profile: user.companyProfile,
      },
    });
  } catch (error) {
    console.error("Get company profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const companyId = req.user.id;
    const {
      name,
      email,
      companyName,
      logoUrl,
      tagline,
      description,
      mission,
      industry,
      size,
      foundedYear,
      website,
      linkedIn,
      twitter,
      github,
      phone,
      address,
      techStack,
      values,
      totalInterns,
      currentInterns,
      hireRate,
    } = req.body;

    const userUpdateData = {};
    if (typeof name === "string" && name.trim())
      userUpdateData.name = name.trim();
    if (typeof email === "string" && email.trim()) {
      userUpdateData.email = email.trim().toLowerCase();
    }

    if (Object.keys(userUpdateData).length) {
      await prisma.user.update({
        where: { id: companyId },
        data: userUpdateData,
      });
    }

    const profile = await prisma.companyProfile.upsert({
      where: { userId: companyId },
      create: {
        userId: companyId,
        companyName: companyName || name || "Company",
        logoUrl: logoUrl ?? null,
        tagline: tagline ?? null,
        description: description ?? null,
        mission: mission ?? null,
        industry: industry ?? null,
        size: size ?? null,
        foundedYear: normalizeInt(foundedYear),
        website: website ?? null,
        linkedIn: linkedIn ?? null,
        twitter: twitter ?? null,
        github: github ?? null,
        phone: phone ?? null,
        address: address ?? null,
        techStack:
          Array.isArray(techStack) || typeof techStack === "string"
            ? normalizeList(techStack)
            : [],
        values:
          Array.isArray(values) || typeof values === "string"
            ? normalizeList(values)
            : [],
        totalInterns: normalizeInt(totalInterns),
        currentInterns: normalizeInt(currentInterns),
        hireRate: hireRate ?? null,
      },
      update: {
        companyName: companyName || name || undefined,
        logoUrl: logoUrl ?? null,
        tagline: tagline ?? null,
        description: description ?? null,
        mission: mission ?? null,
        industry: industry ?? null,
        size: size ?? null,
        foundedYear: normalizeInt(foundedYear),
        website: website ?? null,
        linkedIn: linkedIn ?? null,
        twitter: twitter ?? null,
        github: github ?? null,
        phone: phone ?? null,
        address: address ?? null,
        techStack:
          Array.isArray(techStack) || typeof techStack === "string"
            ? normalizeList(techStack)
            : undefined,
        values:
          Array.isArray(values) || typeof values === "string"
            ? normalizeList(values)
            : undefined,
        totalInterns: hasOwn(req.body, "totalInterns")
          ? normalizeInt(totalInterns)
          : undefined,
        currentInterns: hasOwn(req.body, "currentInterns")
          ? normalizeInt(currentInterns)
          : undefined,
        hireRate: hasOwn(req.body, "hireRate") ? (hireRate ?? null) : undefined,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Company profile updated successfully",
      data: { profile },
    });
  } catch (error) {
    console.error("Update company profile error:", error);

    if (error?.code === "P2002") {
      return res.status(400).json({
        success: false,
        message: "Email is already in use",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
