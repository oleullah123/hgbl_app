export const BRAND = {
  name: "Health Guard Bangladesh Ltd.",
  short: "HGBL",
  tagline: "Your health, Our priority.",
  address: "Kalshi Road, Mirpur-12, Dhaka 1216",
  whatsapp: "01999967690",
  website: "www.healthguardbd.com",
  facebook: "facebook.com/healthguardpage",
};

export function todayBn() {
  return new Date().toLocaleDateString("bn-BD", { year: "numeric", month: "long", day: "numeric" });
}
