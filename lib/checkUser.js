import { currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";

// Idempotent: the header and pages can call this concurrently on a first visit.
export const checkUser = async () => {
  const user = await currentUser();

  if (!user) {
    return null;
  }

  try {
    const name = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();

    return await db.user.upsert({
      where: { clerkUserId: user.id },
      update: {},
      create: {
        clerkUserId: user.id,
        name,
        imageUrl: user.imageUrl,
        email: user.emailAddresses[0].emailAddress,
      },
    });
  } catch (error) {
    console.log(error.message);
  }
};
