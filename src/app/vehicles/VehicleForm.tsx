"use client";
import { useActionState } from "react";
import { saveVehicle, type VState } from "./actions";
type V = Record<string, string>;
const types = ["CAR", "MOTORCYCLE", "SCOOTER", "BICYCLE", "VAN", "TRUCK"];
export default function VehicleForm({ id, initial, t, title }: { id: string | null; initial: V; t: V; title: string }) {
  const [state, run, busy] = useActionState<VState, FormData>(saveVehicle.bind(null, id), {});
  const v: V = state.values || initial;
  return (
    <form action={run} className="plate"><div className="body">
      <h1>{title}</h1>
      <label>{t.type}
        <select name="type" key={v.type} defaultValue={v.type ?? "CAR"}>
          {types.map((x) => <option key={x} value={x}>{t[x]}</option>)}
        </select>
      </label>
      {["nickname", "manufacturer", "model", "colour", "registration"].map((n) => (
        <label key={n}>{t[n]}
          <input name={n} defaultValue={v[n] ?? ""} required={n !== "registration"} maxLength={n === "registration" ? 15 : 40} />
        </label>
      ))}
      <p role="status">{state.error && t[state.error]}</p>
      <button disabled={busy}>{t.save}</button>
    </div></form>
  );
}
