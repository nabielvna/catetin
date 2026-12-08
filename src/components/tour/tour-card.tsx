"use client";

import { Check, Compass } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { currentScreen } from "@/components/assistant/session";
import { assistantStore } from "@/components/assistant/store";
import { startTour, tourStore } from "@/components/tour/store";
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
    <div className="order-1 flex justify-end">
      {status === "done" ? (
        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-pos">
          <Check className="size-3.5" strokeWidth={2.4} />
          {t("card.done")}
        </span>
      ) : (
        <button
          type="button"
          onClick={guide}
          className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-soft px-3.5 py-1.5 text-[13px] font-semibold transition-colors hover:bg-foreground/5"
        >
          <span className="truncate">
            {tn("action")} · {title}
          </span>
          <Compass className="size-3.5 shrink-0" />
        </button>
      )}
    </div>
  );
}
