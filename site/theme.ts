// The look's numbers as a stylesheet: the theme the components ship, each number set on
// the page's root in the unit its type's mould gives it. The build writes it beside the
// page; the host on this machine writes it again for every page it serves, from the
// store as it stands, so it is never behind the field.

import { holonsHere } from "../stores.ts";
import { variablesOf } from "../integrations/document/document.ts";

export async function themeCss(): Promise<string> {
  const { components } = await holonsHere("components");
  const theme = components?.find((h) => h.name === "Theme" && h.instance.length > 0);
  if (!theme) return "";
  const moulds = theme.instance.map((type) => components!.find((h) => h.id === type)?.mould ?? null);
  const set = variablesOf(theme as never, moulds as never);
  const lines = Object.entries(set).map(([name, value]) => `  ${name}: ${value};`);
  return `/* The look's numbers, written from the components' Theme; never edited. */\n:root {\n${lines.join("\n")}\n}\n`;
}
