require("dotenv").config({ override: true });
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const offerRoutes = require("./routes/offerRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Routes
app.use("/api", authRoutes);
app.use("/api", offerRoutes);
app.use("/api", notificationRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

// Debug: list registered routes
app.get("/api/debug/routes", (req, res) => {
  try {
    const routes = [];
    app._router.stack.forEach((layer) => {
      if (layer.route && layer.route.path) {
        const methods = Object.keys(layer.route.methods).map((m) =>
          m.toUpperCase(),
        );
        routes.push({ path: layer.route.path, methods });
      } else if (
        layer.name === "router" &&
        layer.handle &&
        layer.handle.stack
      ) {
        layer.handle.stack.forEach((r) => {
          if (r.route && r.route.path) {
            const methods = Object.keys(r.route.methods).map((m) =>
              m.toUpperCase(),
            );
            routes.push({ path: r.route.path, methods });
          }
        });
      }
    });

    res.json({ success: true, routes });
  } catch (error) {
    console.error("Error listing routes", error);
    res.status(500).json({ success: false, message: "Could not list routes" });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);

  if (err?.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Payload too large. Please use a smaller profile image.",
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || "development"}`);
});
