"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

// Chats with an open abuse report are kept until an admin resolves it.
const unreported = { reports: { none: { resolvedAt: null } } };

export async function deleteChat(id: string) {
  const user = await requireUser();
  await db.conversation.deleteMany({ where: { id, vehicle: { userId: user.id }, ...unreported } });
  redirect("/messages");
}
export async function deleteAll() {
  const user = await requireUser();
  await db.conversation.deleteMany({ where: { vehicle: { userId: user.id }, ...unreported } });
  revalidatePath("/messages");
}
