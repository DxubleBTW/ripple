import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";

import { auth } from "~/server/auth";
import { db } from "~/server/db";
import { clientKey, enforce, LIMITS, type Limit } from "~/server/rate-limit";

export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await auth();

  return {
    db,
    session,
    ...opts,
  };
};

const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    const internal = shape.data.code === "INTERNAL_SERVER_ERROR";
    return {
      ...shape,
      message: internal ? "Something went wrong on our side." : shape.message,
      data: {
        ...shape.data,
        stack: undefined,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const createCallerFactory = t.createCallerFactory;

export const createTRPCRouter = t.router;

const limited = (limit: Limit) =>
  t.middleware(({ ctx, next }) => {
    enforce(clientKey(ctx.headers, ctx.session?.user?.id), limit);
    return next();
  });

export const publicProcedure = t.procedure.use(limited(LIMITS.read));

export const lookupProcedure = t.procedure.use(limited(LIMITS.lookup));

const authed = t.middleware(({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Sign in to do that.",
    });
  }
  return next({
    ctx: {
      session: { ...ctx.session, user: ctx.session.user },
    },
  });
});

export const protectedProcedure = t.procedure
  .use(limited(LIMITS.read))
  .use(authed);

export const writeProcedure = t.procedure
  .use(limited(LIMITS.write))
  .use(authed);

export const previewProcedure = t.procedure.use(limited(LIMITS.preview));

export const planProcedure = t.procedure.use(limited(LIMITS.plan)).use(authed);
