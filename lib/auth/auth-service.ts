import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { ApiError } from "@/lib/api";
import { createOpaqueToken, hashToken } from "@/lib/auth/crypto";
import { writeAuditLog } from "@/lib/auth/audit";
import {
  consumeInvitationCode,
  restoreInvitationUse,
} from "@/lib/auth/invitations";
import type { RegistrationInput } from "@/lib/auth/validation";
import { Session } from "@/models/session";
import { User } from "@/models/user";
import type { UserDocument } from "@/models/user";

const BCRYPT_COST = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

type CreatedAccount = {
  userId: mongoose.Types.ObjectId;
  token: string;
  expiresAt: Date;
};

function isTransactionsUnsupported(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const candidate = error as { code?: number; message?: string };
  return (
    candidate.code === 20 &&
    /transaction numbers are only allowed/i.test(candidate.message ?? "")
  );
}

function getUserFields(input: RegistrationInput, passwordHash: string) {
  const shared = {
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    countryOfResidence:
      input.accountType === "STUDENT" ? input.countryOfResidence : undefined,
    passwordHash,
    accountType: input.accountType,
    status: "ACTIVE" as const,
    policyAcceptedAt: new Date(),
    roles: [],
  };

  if (input.accountType === "BUSINESS") {
    return { ...shared, memberships: [] };
  }

  return {
    ...shared,
    memberships: input.memberships,
    education: input.education,
    interests: input.interests,
  };
}

export async function registerAccount(
  input: RegistrationInput,
  metadata: { ipAddress: string; userAgent?: string },
): Promise<CreatedAccount> {
  const passwordHash = await hashPassword(input.password);
  const userFields = getUserFields(input, passwordHash);
  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);
  const sessionFields = {
    sessionHash: hashToken(token),
    expiresAt,
    ipAddress: metadata.ipAddress,
    userAgent: metadata.userAgent,
  };

  const databaseSession = await mongoose.startSession();
  try {
    let userId: mongoose.Types.ObjectId | undefined;
    try {
      await databaseSession.withTransaction(async () => {
        if (input.accountType === "STUDENT") {
          await consumeInvitationCode(
            input.invitationCode,
            input.memberships,
            databaseSession,
          );
        }

        const [user] = await User.create([userFields], {
          session: databaseSession,
        });
        userId = user._id;
        await Session.create(
          [{ ...sessionFields, userId: user._id }],
          { session: databaseSession },
        );
      });
    } catch (error) {
      if (!isTransactionsUnsupported(error)) {
        throw error;
      }
      userId = await registerWithoutTransactions(
        input,
        userFields,
        sessionFields,
      );
    }

    if (!userId) {
      throw new Error("Account transaction completed without creating a user.");
    }

    return { userId, token, expiresAt };
  } finally {
    await databaseSession.endSession();
  }
}

async function registerWithoutTransactions(
  input: RegistrationInput,
  userFields: ReturnType<typeof getUserFields>,
  sessionFields: {
    sessionHash: string;
    expiresAt: Date;
    ipAddress: string;
    userAgent?: string;
  },
): Promise<mongoose.Types.ObjectId> {
  let reservedInvitationId: mongoose.Types.ObjectId | undefined;
  let createdUserId: mongoose.Types.ObjectId | undefined;
  try {
    if (input.accountType === "STUDENT") {
      const invitation = await consumeInvitationCode(
        input.invitationCode,
        input.memberships,
      );
      reservedInvitationId = invitation._id;
    }

    const user = await User.create(userFields);
    createdUserId = user._id;
    await Session.create({ ...sessionFields, userId: user._id });
    return user._id;
  } catch (error) {
    if (createdUserId) {
      await Promise.all([
        Session.deleteOne({ userId: createdUserId, sessionHash: sessionFields.sessionHash }),
        User.deleteOne({ _id: createdUserId }),
      ]);
    }
    if (reservedInvitationId) {
      await restoreInvitationUse(reservedInvitationId);
    }
    throw error;
  }
}

export async function issueSession(
  userId: mongoose.Types.ObjectId,
  metadata: { ipAddress: string; userAgent?: string },
): Promise<{ token: string; expiresAt: Date }> {
  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);
  await Session.create({
    userId,
    sessionHash: hashToken(token),
    expiresAt,
    ipAddress: metadata.ipAddress,
    userAgent: metadata.userAgent,
  });
  return { token, expiresAt };
}

export async function authenticateWithPassword(
  email: string,
  password: string,
  metadata: { ipAddress: string; userAgent?: string },
): Promise<{
  user: {
    _id: mongoose.Types.ObjectId;
    fullName: string;
    email: string;
    accountType: UserDocument["accountType"];
    memberships: string[];
    status: string;
    mustChangePassword: boolean;
  };
  session: { token: string; expiresAt: Date };
}> {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  }

  const accountType = (["STUDENT", "BUSINESS", "STAFF"] as const).find(
    (type) => type === user.accountType,
  );
  if (!accountType) {
    throw new Error("The account has an unsupported account type.");
  }

  if (user.status !== "ACTIVE") {
    throw new ApiError(
      403,
      "ACCOUNT_UNAVAILABLE",
      "This account is currently unavailable. Contact support.",
    );
  }

  const session = await issueSession(user._id, metadata);
  user.lastLoginAt = new Date();
  await user.save();

  return {
    user: {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      accountType,
      memberships: user.memberships,
      status: user.status,
      mustChangePassword: user.mustChangePassword,
    },
    session,
  };
}

export async function provisionStaffAccount({
  fullName,
  email,
  roleIds,
  actorId,
  metadata,
}: {
  fullName: string;
  email: string;
  roleIds: mongoose.Types.ObjectId[];
  actorId: mongoose.Types.ObjectId;
  metadata: { ipAddress: string; userAgent?: string };
}) {
  const temporaryPassword = createOpaqueToken(24);
  const user = await User.create({
    fullName,
    email,
    accountType: "STAFF",
    passwordHash: await hashPassword(temporaryPassword),
    roles: roleIds,
    memberships: [],
    status: "ACTIVE",
    mustChangePassword: true,
    policyAcceptedAt: new Date(),
  });

  try {
    await writeAuditLog({
      actorId,
      action: "staff.create",
      targetType: "User",
      targetId: user._id,
      after: { email, roleIds: roleIds.map(String), accountType: "STAFF" },
      metadata,
    });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }

  return { user, temporaryPassword };
}

export async function changePassword({
  userId,
  currentPassword,
  newPassword,
  ipAddress,
  userAgent,
}: {
  userId: mongoose.Types.ObjectId;
  currentPassword: string;
  newPassword: string;
  ipAddress: string;
  userAgent?: string;
}) {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new ApiError(
      401,
      "CURRENT_PASSWORD_INVALID",
      "Current password is incorrect.",
    );
  }

  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);
  const sessionHash = hashToken(token);
  const passwordHash = await hashPassword(newPassword);

  await Session.create({
    userId,
    sessionHash,
    expiresAt,
    ipAddress,
    userAgent,
  });
  user.passwordHash = passwordHash;
  user.mustChangePassword = false;
  await user.save();
  await Session.updateMany(
    { userId, sessionHash: { $ne: sessionHash }, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );

  return { token, expiresAt };
}
