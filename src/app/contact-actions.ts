"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

async function update(id: string, data: { allowMessages?: boolean; allowCalls?: boolean; pausedUntil?: Date | null }) {
  const user = await requireUser();
  await db.vehicle.updateMany({ where: { id, userId: user.id }, data });
  revalidatePath(`/vehicles/${id}`);
}
export async function setMessages(id: string, on: boolean) { await update(id, { allowMessages: on }); }
export async function setCalls(id: string, on: boolean) { await update(id, { allowCalls: on }); }
export async function pause(id: string, hours: number) {
  await update(id, { pausedUntil: hours ? new Date(Date.now() + hours * 36e5) : null });
}
export async function unblockAll(id: string) {
  const user = await requireUser();
  await db.block.deleteMany({ where: { vehicleId: id, vehicle: { userId: user.id } } });
  revalidatePath(`/vehicles/${id}`);
}

/** Any whole number of hours, from 1 to 168 (one week). */
export async function pauseFor(id: string, f: FormData) {
  const hours = Number(f.get("hours"));
  if (Number.isInteger(hours) && hours >= 1 && hours <= 168) await pause(id, hours);
}
