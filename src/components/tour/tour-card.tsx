"use client";

import { Check, Compass } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { currentScreen } from "@/components/assistant/session";
import { assistantStore } from "@/components/assistant/store";
import { startTour, tourStore } from "@/components/tour/store";
import { Button } from "@/components/ui/button";
import { isTourId, type Tour, type TourParams, TOURS } from "@/lib/tours";
import type { Directory } from "@/services/assistant/types";

export type TourInput = { tour: string } & TourParams;

export function TourCard({ id, input, dir }: { id: string; input: TourInput; dir: Directory }) {
  const t = useTranslations("tour");
  const tn = useTranslations("assistant.navigate");
  const status = tourStore.useStore((s) => s.cards[id]);
  if (!isTourId(input.tour)) return null;
  const tourId = input.tour;
  const def: Tour = TOURS[tourId];

  const screen = currentScreen();
  const params: TourParams = {
    partyId: input.partyId ?? screen.partyId,
    groupId: input.groupId ?? screen.groupId,
    debtId: input.debtId ?? screen.debtId,
    paymentId: input.paymentId ?? screen.paymentId,
  };
  const person = dir.people.find((p) => p.id === params.partyId)?.name;
  const group = dir.groups.find((g) => g.id === params.groupId)?.name;
  const vars = { name: person?.split(" ")[0] ?? t("card.someone"), group: group ?? t("card.someGroup") };
  const rawTitle = t(`items.${tourId}.title`, vars);
  const title = rawTitle.charAt(0).toLocaleUpperCase() + rawTitle.slice(1);

  function guide() {
    if (def.needs && !params[def.needs]) return toast(t(`card.needs.${def.needs}`));
    startTour({
      id: tourId,
      params,
      vars: { ...(person ? { name: vars.name } : {}), ...(group ? { group } : {}) },
      cardId: id,
    });
    assistantStore.set({ open: false });
  }

  return (
    <div className="order-1">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-soft px-3.5 py-2.5">
        <span className="truncate text-sm font-semibold">{title}</span>
        {status === "done" ? (
          <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-pos">
            <Check className="size-4" strokeWidth={2.4} />
            {t("card.done")}
          </span>
        ) : (
          <Button size="sm" variant="outline" className="shrink-0" onClick={guide}>
            <Compass className="size-4" />
            {tn("action")}
          </Button>
        )}
      </div>
    </div>
  );
}
