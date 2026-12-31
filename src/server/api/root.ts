import { creditRouter } from "~/server/api/routers/credit";
import { needRouter } from "~/server/api/routers/need";
import { offerRouter } from "~/server/api/routers/offer";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

export const appRouter = createTRPCRouter({
  need: needRouter,
  offer: offerRouter,
  credit: creditRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);
