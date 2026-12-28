import type { Locale } from "@/lib/types";

export function MaintenancePage({ locale, storeName }: { locale: Locale; storeName: string }) {
  const copy = locale === "fr"
    ? { title: "Nous revenons bientôt", body: "La boutique est momentanément en pause pendant une mise à jour. Revenez bientôt." }
    : locale === "ar"
      ? { title: "سنعود قريبًا", body: "المتجر متوقف مؤقتًا لإجراء تحديث. يرجى العودة قريبًا." }
      : { title: "We’ll be back soon", body: "The store is paused for a short update. Please check back soon." };

  return (
    <main className="maintenance-page">
      <span className="brand-logo maintenance-brand-mark"><img src="/brand-7-neon.png" alt="" /></span>
      <p className="eyebrow">{storeName} / STORE UPDATE</p>
      <h1>{copy.title}</h1>
      <p>{copy.body}</p>
    </main>
  );
}

