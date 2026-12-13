const bundleService = require("../services/bundleService");


// ============================================================
// CREATE BUNDLE
// ============================================================

exports.createBundle = async (req, res) => {
  try {

    const {
      room,
      name,
      bundleNumber,
      stage,
      questions,
      unlockLevel,
      isActive,
      isLocked,
    } = req.body;


    const result =
      await bundleService.createBundle({
        room,
        name,
        bundleNumber,
        stage,
        questions,
        unlockLevel,
        isActive,
        isLocked,
      });


    return res.status(201).json({
      success: true,

      message:
        "Bundle created successfully.",

      data: result.bundle,

      stats: result.stats,
    });

  } catch (error) {

    console.error(
      "❌ CREATE BUNDLE ERROR:",
      error
    );


    // Duplicate index
    if (error.code === 11000) {

      return res.status(400).json({
        success: false,
        message:
          "This bundle number already exists in this room.",
      });
    }


    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// ============================================================
// GET BUNDLES BY ROOM - USER
// ============================================================

exports.getBundlesByRoom = async (
  req,
  res
) => {
  try {

    const {
      roomId,
    } = req.params;


    const bundles =
      await bundleService.getBundlesByRoom(
        roomId,
        {
          includeInactive: false,
          admin: false,
        }
      );


    return res.status(200).json({
      success: true,
      data: bundles,
    });

  } catch (error) {

    console.error(
      "❌ GET ROOM BUNDLES ERROR:",
      error
    );


    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// ============================================================
// GET BUNDLES BY ROOM - ADMIN
// ============================================================

exports.getBundlesByRoomForAdmin = async (
  req,
  res
) => {
  try {

    const {
      roomId,
    } = req.params;


    const bundles =
      await bundleService.getBundlesByRoom(
        roomId,
        {
          includeInactive: true,
          admin: true,
        }
      );


    return res.status(200).json({
      success: true,
      data: bundles,
    });

  } catch (error) {

    console.error(
      "❌ ADMIN GET ROOM BUNDLES ERROR:",
      error
    );


    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// ============================================================
// GET SINGLE BUNDLE - USER
// ============================================================

exports.getBundleById = async (
  req,
  res
) => {
  try {

    const {
      bundleId,
    } = req.params;


    const bundle =
      await bundleService.getBundleById(
        bundleId,
        {
          admin: false,
        }
      );


    return res.status(200).json({
      success: true,
      data: bundle,
    });

  } catch (error) {

    console.error(
      "❌ GET BUNDLE ERROR:",
      error
    );


    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};


// ============================================================
// GET SINGLE BUNDLE - ADMIN
// ============================================================

exports.getBundleByIdForAdmin = async (
  req,
  res
) => {
  try {

    const {
      bundleId,
    } = req.params;


    const bundle =
      await bundleService.getBundleById(
        bundleId,
        {
          admin: true,
        }
      );


    return res.status(200).json({
      success: true,
      data: bundle,
    });

  } catch (error) {

    console.error(
      "❌ ADMIN GET BUNDLE ERROR:",
      error
    );


    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};


// ============================================================
// UPDATE BUNDLE
// ============================================================

exports.updateBundle = async (
  req,
  res
) => {
  try {

    const {
      bundleId,
    } = req.params;


    const updatedBundle =
      await bundleService.updateBundle(
        bundleId,
        req.body
      );


    return res.status(200).json({
      success: true,

      message:
        "Bundle updated successfully.",

      data: updatedBundle,
    });

  } catch (error) {

    console.error(
      "❌ UPDATE BUNDLE ERROR:",
      error
    );


    if (error.code === 11000) {

      return res.status(400).json({
        success: false,
        message:
          "This bundle number already exists in this room.",
      });
    }


    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// ============================================================
// DELETE BUNDLE
// ============================================================

exports.deleteBundle = async (
  req,
  res
) => {
  try {

    const {
      bundleId,
    } = req.params;


    await bundleService.deleteBundle(
      bundleId
    );


    return res.status(200).json({
      success: true,

      message:
        "Bundle deleted successfully.",
    });

  } catch (error) {

    console.error(
      "❌ DELETE BUNDLE ERROR:",
      error
    );


    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};