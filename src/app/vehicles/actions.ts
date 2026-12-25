"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const text = z.string().trim().min(1).max(40);
const schema = z.object({
  type: z.enum(["CAR", "MOTORCYCLE", "SCOOTER", "BICYCLE", "VAN", "TRUCK"]),
  nickname: text, manufacturer: text, model: text, colour: text,
  registration: z.string().trim().toUpperCase().max(15).transform((v) => v || null),
});
export type VState = { error?: "invalid" | "max"; values?: Record<string, string> };
export async function saveVehicle(id: string | null, _: VState, f: FormData): Promise<VState> {
  const user = await requireUser();
  const values = Object.fromEntries(f) as Record<string, string>;
  const p = schema.safeParse(values);
  if (!p.success) return { error: "invalid" as const, values };
  let saved = id;
  if (id) {
    // userId in the filter stops anyone editing another owner's vehicle.
    await db.vehicle.updateMany({ where: { id, userId: user.id }, data: p.data });
  } else {
    if ((await db.vehicle.count({ where: { userId: user.id } })) >= 20) return { error: "max" as const, values };
    saved = (await db.vehicle.create({ data: { ...p.data, userId: user.id } })).id;
  }
  redirect(`/vehicles/${saved}?saved=1`);
}
export async function deleteVehicle(id: string, f: FormData) {
  const user = await requireUser();
  if (f.get("confirm") !== "on") return;
  await db.vehicle.deleteMany({ where: { id, userId: user.id } });
  redirect("/vehicles");
}
export async function setQrActive(id: string, active: boolean) {
  const user = await requireUser();
  await db.vehicle.updateMany({ where: { id, userId: user.id, adminDisabled: false }, data: { qrActive: active } });
  revalidatePath(`/vehicles/${id}`);
}
export async function setShowModel(id: string, show: boolean) {
  const user = await requireUser();
  await db.vehicle.updateMany({ where: { id, userId: user.id }, data: { showModel: show } });
  revalidatePath(`/vehicles/${id}`);
}
