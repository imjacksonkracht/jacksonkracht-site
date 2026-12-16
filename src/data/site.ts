import settings from "./settings.json";

export const indexable = true;
export const { name, email, linkedin, portfolio, resume, description } = settings;
export const footerText = (settings as { footerText?: string }).footerText || name;
export const contacts = {
  email: { label: "Email", href: "mailto:" + email },
  linkedin: { label: "LinkedIn", href: linkedin },
  resume: { label: "Résumé (PDF)", href: resume },
  portfolio: { label: "Photos by Jackson", href: portfolio },
};
export const contactLinks = Object.values(contacts);
