import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function seedLocalSuperAdmin() {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "The local super-admin seed refuses to run with NODE_ENV=production.",
    );
  }

  const fullName = process.env.SEED_SUPER_ADMIN_NAME?.trim();
  const email = process.env.SEED_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_SUPER_ADMIN_PASSWORD;
  if (!fullName || !email || !password || password.length < 12 || password.length > 128) {
    throw new Error(
      "Set SEED_SUPER_ADMIN_NAME, SEED_SUPER_ADMIN_EMAIL, and a 12-128 character SEED_SUPER_ADMIN_PASSWORD in .env.local.",
    );
  }

  const { connectToDatabase } = await import("../lib/mongodb");
  const { ROLE_PERMISSIONS, PERMISSION_REGISTRY } = await import(
    "../lib/auth/permissions"
  );
  const { hashPassword } = await import("../lib/auth/auth-service");
  const { Permission } = await import("../models/permission");
  const { ROLE_NAMES, Role } = await import("../models/role");
  const { User } = await import("../models/user");

  await connectToDatabase();

  for (const [key, description] of Object.entries(PERMISSION_REGISTRY)) {
    await Permission.updateOne(
      { key },
      { $set: { description }, $setOnInsert: { key } },
      { upsert: true },
    );
  }

  for (const name of ROLE_NAMES) {
    await Role.updateOne(
      { name },
      {
        $set: {
          permissions: [...ROLE_PERMISSIONS[name]],
          description: `Built-in ${name} role`,
        },
        $setOnInsert: { name },
      },
      { upsert: true },
    );
  }

  const superAdminRole = await Role.findOne({ name: "SUPER_ADMIN" }).select("_id");
  if (!superAdminRole) {
    throw new Error("The SUPER_ADMIN role could not be provisioned.");
  }

  const existingUser = await User.findOne({ email }).select("accountType");
  if (existingUser) {
    if (existingUser.accountType !== "STAFF") {
      throw new Error("The configured seed email belongs to a non-staff account.");
    }
    const alreadySuperAdmin = await User.exists({
      _id: existingUser._id,
      roles: superAdminRole._id,
    });
    if (!alreadySuperAdmin) {
      await User.updateOne(
        { _id: existingUser._id },
        { $addToSet: { roles: superAdminRole._id } },
      );
    }
    console.log(`Local super-admin role verified for ${email}.`);
    return;
  }

  await User.create({
    fullName,
    email,
    passwordHash: await hashPassword(password),
    accountType: "STAFF",
    roles: [superAdminRole._id],
    memberships: [],
    status: "ACTIVE",
    mustChangePassword: false,
    policyAcceptedAt: new Date(),
  });

  console.log(`Local super-admin created for ${email}.`);
}

seedLocalSuperAdmin()
  .catch((error: unknown) => {
    console.error("Local super-admin seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  });
