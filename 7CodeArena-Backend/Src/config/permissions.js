const PERMISSIONS = {
    // ROOM
    ROOM_CREATE: "room:create",
    ROOM_READ: "room:read",
    ROOM_UPDATE: "room:update",
    ROOM_DELETE: "room:delete",

    //SHOP
    SHOP_CREATE: "shop:create",
    SHOP_READ: "shop:read",
    SHOP_UPDATE: "shop:update",
    SHOP_DELETE: "shop:delete",

    // ACTION
    ACTION_CREATE: "action:create",
    ACTION_READ: "action:read",
    ACTION_UPDATE: "action:update",
    ACTION_DELETE: "action:delete",

    // ACHIEVEMENT
    ACHIEVEMENT_CREATE: "achievement:create",
    ACHIEVEMENT_READ: "achievement:read",
    ACHIEVEMENT_UPDATE: "achievement:update",
    ACHIEVEMENT_DELETE: "achievement:delete",

    // COURSE
    COURSE_CREATE: "course:create",
    COURSE_READ: "course:read",
    COURSE_UPDATE: "course:update",
    COURSE_DELETE: "course:delete",

    // DSA PROBLEM
    PROBLEM_CREATE: "problem:create",
    PROBLEM_READ: "problem:read",
    PROBLEM_UPDATE: "problem:update",
    PROBLEM_DELETE: "problem:delete",

    // MCQ
    MCQ_CREATE: "mcq:create",
    MCQ_READ: "mcq:read",
    MCQ_UPDATE: "mcq:update",
    MCQ_DELETE: "mcq:delete",

    // JOB
    JOB_CREATE: "job:create",
    JOB_READ: "job:read",
    JOB_UPDATE: "job:update",
    JOB_DELETE: "job:delete",

    // BUNDLE
    BUNDLE_CREATE: "bundle:create",
    BUNDLE_READ: "bundle:read",
    BUNDLE_UPDATE: "bundle:update",
    BUNDLE_DELETE: "bundle:delete",

    // CERTIFY
    CERTIFY_CREATE: "certify:create",
    CERTIFY_READ: "certify:read",
    CERTIFY_UPDATE: "certify:update",
    CERTIFY_DELETE: "certify:delete",

    // ADMIN MANAGEMENT
    ADMIN_CREATE: "admin:create",
    ADMIN_READ: "admin:read",
    ADMIN_UPDATE: "admin:update",
    ADMIN_DELETE: "admin:delete",
    ADMIN_PERMISSION_UPDATE: "admin:permission:update"
};

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

module.exports = {
    PERMISSIONS,
    ALL_PERMISSIONS
};