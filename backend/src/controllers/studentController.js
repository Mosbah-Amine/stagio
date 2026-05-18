const prisma = require("../utils/prisma");
const { randomUUID } = require("crypto");

const normalizeTags = (tags) => {
  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }

  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
};

const normalizeYear = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const match = String(value).match(/\d+/);
  if (!match) return null;
  const year = Number(match[0]);
  return Number.isFinite(year) ? year : null;
};

const normalizeAverage = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(String(value).replace(",", "."));
  if (!Number.isFinite(number)) return null;
  return number;
};

exports.getProfile = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Fetch basic user info first, then related records separately to
    // avoid a single failing relation preventing the whole response.
    const userBasic = await prisma.user.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        verified: true,
      },
    });

    if (!userBasic || userBasic.role !== "STUDENT") {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const [profile, experiences, projects, digitalCv] = await Promise.all([
      prisma.studentProfile
        .findUnique({ where: { userId: studentId } })
        .catch(() => null),
      prisma.studentExperience
        .findMany({ where: { studentId }, orderBy: { createdAt: "desc" } })
        .catch(() => []),
      prisma.studentProject
        .findMany({ where: { studentId }, orderBy: { createdAt: "desc" } })
        .catch(() => []),
      prisma.digitalCv.findUnique({ where: { studentId } }).catch(() => null),
    ]);

    const educations = await prisma.$queryRaw`
      SELECT
        "id",
        "studentId",
        "diploma",
        "year",
        "average",
        "mention",
        "createdAt",
        "updatedAt"
      FROM "student_educations"
      WHERE "studentId" = ${studentId}
      ORDER BY "year" DESC NULLS LAST, "createdAt" DESC
    `;

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: userBasic.id,
          name: userBasic.name,
          email: userBasic.email,
          role: userBasic.role,
          verified: Boolean(userBasic.verified),
        },
        profile,
        experiences,
        projects,
        educations,
        digitalCv,
      },
    });
  } catch (error) {
    console.error("Get student profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const studentId = req.user.id;
    const {
      name,
      email,
      avatarUrl,
      university,
      major,
      year,
      phone,
      bio,
      skills,
      education,
      languages,
      location,
      linkedIn,
      github,
      portfolio,
    } = req.body;

    const userUpdateData = {};
    if (typeof name === "string" && name.trim()) {
      userUpdateData.name = name.trim();
    }
    if (typeof email === "string" && email.trim()) {
      userUpdateData.email = email.trim().toLowerCase();
    }

    if (Object.keys(userUpdateData).length) {
      await prisma.user.update({
        where: { id: studentId },
        data: userUpdateData,
      });
    }

    const profile = await prisma.studentProfile.upsert({
      where: { userId: studentId },
      create: {
        userId: studentId,
        avatarUrl: avatarUrl ?? null,
        university: university ?? null,
        major: major ?? null,
        year: normalizeYear(year),
        phone: phone ?? null,
        education: education ?? null,
        languages: Array.isArray(languages)
          ? languages.map((language) => String(language).trim()).filter(Boolean)
          : [],
        bio: bio ?? null,
        skills: Array.isArray(skills)
          ? skills.map((skill) => String(skill).trim()).filter(Boolean)
          : [],
        location: location ?? null,
        linkedIn: linkedIn ?? null,
        github: github ?? null,
        portfolio: portfolio ?? null,
      },
      update: {
        avatarUrl: avatarUrl ?? null,
        university: university ?? null,
        major: major ?? null,
        year: normalizeYear(year),
        phone: phone ?? null,
        education: education ?? null,
        languages: Array.isArray(languages)
          ? languages.map((language) => String(language).trim()).filter(Boolean)
          : undefined,
        bio: bio ?? null,
        skills: Array.isArray(skills)
          ? skills.map((skill) => String(skill).trim()).filter(Boolean)
          : undefined,
        location: location ?? null,
        linkedIn: linkedIn ?? null,
        github: github ?? null,
        portfolio: portfolio ?? null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { profile },
    });
  } catch (error) {
    console.error("Update student profile error:", error);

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

exports.createExperience = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { role, company, location, dates, description } = req.body;

    if (!role || !company) {
      return res.status(400).json({
        success: false,
        message: "Role and company are required",
      });
    }

    const experience = await prisma.studentExperience.create({
      data: {
        studentId,
        role: String(role).trim(),
        company: String(company).trim(),
        location: location ?? null,
        dates: dates ?? null,
        description: description ?? null,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Experience created successfully",
      data: { experience },
    });
  } catch (error) {
    console.error("Create experience error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.updateExperience = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { id } = req.params;
    const { role, company, location, dates, description } = req.body;

    const existing = await prisma.studentExperience.findFirst({
      where: { id, studentId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Experience not found",
      });
    }

    const experience = await prisma.studentExperience.update({
      where: { id },
      data: {
        role: role ?? existing.role,
        company: company ?? existing.company,
        location: location ?? null,
        dates: dates ?? null,
        description: description ?? null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Experience updated successfully",
      data: { experience },
    });
  } catch (error) {
    console.error("Update experience error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.deleteExperience = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { id } = req.params;

    const existing = await prisma.studentExperience.findFirst({
      where: { id, studentId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Experience not found",
      });
    }

    await prisma.studentExperience.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Experience deleted successfully",
    });
  } catch (error) {
    console.error("Delete experience error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.createProject = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { title, description, tags, projectUrl } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Project title is required",
      });
    }

    const project = await prisma.studentProject.create({
      data: {
        studentId,
        title: String(title).trim(),
        description: description ?? null,
        projectUrl: projectUrl ?? null,
        tags: normalizeTags(tags),
      },
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: { project },
    });
  } catch (error) {
    console.error("Create project error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { id } = req.params;
    const { title, description, tags, projectUrl } = req.body;

    const existing = await prisma.studentProject.findFirst({
      where: { id, studentId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const project = await prisma.studentProject.update({
      where: { id },
      data: {
        title: title ?? existing.title,
        description: description ?? null,
        projectUrl: projectUrl ?? null,
        tags: tags !== undefined ? normalizeTags(tags) : existing.tags,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: { project },
    });
  } catch (error) {
    console.error("Update project error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { id } = req.params;

    const existing = await prisma.studentProject.findFirst({
      where: { id, studentId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    await prisma.studentProject.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.createEducation = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { diploma, year, average, mention } = req.body;

    if (!diploma || !String(diploma).trim()) {
      return res.status(400).json({
        success: false,
        message: "Diploma is required",
      });
    }

    const yearValue = normalizeYear(year);
    const averageValue = normalizeAverage(average);
    const mentionValue = mention ? String(mention).trim() : null;

    const createdRows = await prisma.$queryRaw`
      INSERT INTO "student_educations" (
        "id",
        "studentId",
        "diploma",
        "year",
        "average",
        "mention",
        "createdAt",
        "updatedAt"
      )
      VALUES (
        ${randomUUID()},
        ${studentId},
        ${String(diploma).trim()},
        ${yearValue},
        ${averageValue},
        ${mentionValue},
        NOW(),
        NOW()
      )
      RETURNING
        "id",
        "studentId",
        "diploma",
        "year",
        "average",
        "mention",
        "createdAt",
        "updatedAt"
    `;

    const education = Array.isArray(createdRows) ? createdRows[0] : null;

    return res.status(201).json({
      success: true,
      message: "Education created successfully",
      data: { education },
    });
  } catch (error) {
    console.error("Create education error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.updateEducation = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { id } = req.params;
    const { diploma, year, average, mention } = req.body;

    const existingRows = await prisma.$queryRaw`
      SELECT "id", "diploma", "year", "average", "mention"
      FROM "student_educations"
      WHERE "id" = ${id} AND "studentId" = ${studentId}
      LIMIT 1
    `;
    const existing = Array.isArray(existingRows) ? existingRows[0] : null;

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Education not found",
      });
    }

    const updatedRows = await prisma.$queryRaw`
      UPDATE "student_educations"
      SET
        "diploma" = ${diploma ? String(diploma).trim() : existing.diploma},
        "year" = ${year !== undefined ? normalizeYear(year) : existing.year},
        "average" = ${average !== undefined ? normalizeAverage(average) : existing.average},
        "mention" = ${mention !== undefined ? (mention ? String(mention).trim() : null) : existing.mention},
        "updatedAt" = NOW()
      WHERE "id" = ${id} AND "studentId" = ${studentId}
      RETURNING
        "id",
        "studentId",
        "diploma",
        "year",
        "average",
        "mention",
        "createdAt",
        "updatedAt"
    `;
    const education = Array.isArray(updatedRows) ? updatedRows[0] : null;

    return res.status(200).json({
      success: true,
      message: "Education updated successfully",
      data: { education },
    });
  } catch (error) {
    console.error("Update education error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.deleteEducation = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { id } = req.params;

    const existingRows = await prisma.$queryRaw`
      SELECT "id"
      FROM "student_educations"
      WHERE "id" = ${id} AND "studentId" = ${studentId}
      LIMIT 1
    `;
    const existing = Array.isArray(existingRows) ? existingRows[0] : null;

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Education not found",
      });
    }

    await prisma.$executeRaw`
      DELETE FROM "student_educations"
      WHERE "id" = ${id} AND "studentId" = ${studentId}
    `;

    return res.status(200).json({
      success: true,
      message: "Education deleted successfully",
    });
  } catch (error) {
    console.error("Delete education error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.getDigitalCv = async (req, res) => {
  try {
    const studentId = req.user.id;

    const digitalCv = await prisma.digitalCv.findUnique({
      where: { studentId },
    });

    return res.status(200).json({
      success: true,
      data: { digitalCv },
    });
  } catch (error) {
    console.error("Get digital CV error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.upsertDigitalCv = async (req, res) => {
  try {
    const studentId = req.user.id;
    const {
      title,
      summary,
      education,
      experiences,
      projects,
      skills,
      languages,
      cvPdfUrl,
    } = req.body;

    const digitalCv = await prisma.digitalCv.upsert({
      where: { studentId },
      create: {
        studentId,
        title: title ?? null,
        summary: summary ?? null,
        education: education ?? null,
        experiences: experiences ?? null,
        projects: projects ?? null,
        skills: normalizeTags(skills),
        languages: languages ?? null,
        cvPdfUrl: cvPdfUrl ?? null,
      },
      update: {
        title: title ?? null,
        summary: summary ?? null,
        education: education ?? null,
        experiences: experiences ?? null,
        projects: projects ?? null,
        skills: skills !== undefined ? normalizeTags(skills) : undefined,
        languages: languages ?? null,
        cvPdfUrl: cvPdfUrl ?? null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Digital CV saved successfully",
      data: { digitalCv },
    });
  } catch (error) {
    console.error("Upsert digital CV error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
