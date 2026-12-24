"use server";
import { open } from "@/lib/bridge";
import { callStage } from "@/lib/voice";

/** The browser only holds an encrypted call ID, so it cannot ask about other calls. */
export async function callStatus(ref: string) {
  const id = open(String(ref));
  return id?.startsWith("CA") ? callStage(id) : null;
}
