/*
=========================================================
REQUIRE EMPLOYEE ROLE
=========================================================

Factory middleware. Must run AFTER employeeAuth so
req.employee is populated.

Usage:

router.post(
    "/",
    requireAuth,
    employeeAuth,
    requireEmployeeRole("hr", "ceo"),
    controllerFn
);

There is no catch-all work role: Admin is its own
account, signed into separately, so an old roles.admin
flag on an employee record grants nothing here.
=========================================================
*/

function requireEmployeeRole(...allowedRoles) {

    return function (req, res, next) {

        const roles = req.employee?.roles || {};

        const hasAllowedRole = allowedRoles.some((role) => roles[role] === true);

        if (!hasAllowedRole) {

            return res.status(403).json({

                success: false,

                message: `This action requires one of the following roles: ${allowedRoles.join(", ")}.`,

            });

        }

        next();

    };

}


module.exports = { requireEmployeeRole };
