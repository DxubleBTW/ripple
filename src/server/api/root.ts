import { aidRouter } from "~/server/api/routers/aid";
import { creditRouter } from "~/server/api/routers/credit";
import { needRouter } from "~/server/api/routers/need";
import { offerRouter } from "~/server/api/routers/offer";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

export const appRouter = createTRPCRouter({
  need: needRouter,
  offer: offerRouter,
  credit: creditRouter,
  aid: aidRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
