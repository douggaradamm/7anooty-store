import { LogOut, Power } from "lucide-react";
import { logoutAdminAction, toggleMaintenanceModeAction } from "@/app/actions";
import { requireKillswitch } from "@/lib/auth";

export default async function KillSwitchPage({ searchParams }: { searchParams: Promise<{ state?: string; error?: string }> }) {
  const [{ client }, params] = await Promise.all([requireKillswitch(), searchParams]);
  const { data: settings, error } = await client
    .from("site_settings").select("maintenance_mode").eq("id", 1).maybeSingle();
  const paused = Boolean(settings?.maintenance_mode);
  const message = params.error === "read"
    ? "Could not read the store status."
    : params.error === "save"
      ? "Could not save the store status."
      : error || !settings
        ? "Store status is unavailable. Check the Supabase setup."
      : params.state === "on"
        ? "The public storefront is paused."
        : params.state === "off"
          ? "The public storefront is back online."
          : "";

  return (
    <main className="kill-switch-page">
      <div className="kill-switch-card">
        <span className="brand-logo kill-switch-mark"><img src="/brand-7-neon.png" alt="" /></span>
        <p className="eyebrow">7ANOOTY / KILL SWITCH</p>
        <h1>Store control</h1>
        <p className="login-copy">Pause or restore the public storefront. Admin access stays available.</p>
        <div className={"kill-switch-status " + (paused ? "is-paused" : "is-live")}>
          <span></span>{paused ? "Storefront paused" : "Storefront live"}
        </div>
        {message && <p className={error || params.error === "read" || params.error === "save" ? "form-error" : "form-success"} role="status">{message}</p>}
        {!error && settings && (
          <form action={toggleMaintenanceModeAction}>
            <button className="button button-dark full-button" type="submit"><Power size={16} />{paused ? "Restore storefront" : "Pause storefront"}</button>
          </form>
        )}
        <form className="kill-switch-signout" action={logoutAdminAction}>
          <button type="submit"><LogOut size={15} />Sign out</button>
        </form>
      </div>
    </main>
  );
}

