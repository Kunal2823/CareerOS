"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, useTransition } from "react";
import type { CareerModel } from "@/engine";
import type { CareerState } from "@/data/seed";
import { CommandError, CommandSchema, demoIdFactory, modelOf, reduce, type Command } from "@/lib/career/reducer";

export type CommandResult = { ok: true; state: CareerState } | { ok: false; error: string };

export interface CareerContextValue {
  mode: "demo" | "account";
  state: CareerState;
  model: CareerModel;
  now: string;
  pending: boolean;
  error: string | null;
  clearError: () => void;
  dispatch: (cmd: Command) => Promise<boolean>;
  reset?: () => void;
  basePath: string;
}

const Ctx = createContext<CareerContextValue | null>(null);

export function useCareer(): CareerContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCareer outside CareerProvider");
  return v;
}

interface Props {
  mode: "demo" | "account";
  initialState: CareerState;
  now: string;
  basePath: string;
  /** Server adapter. When absent, commands run in memory (the demo). */
  send?: (cmd: Command) => Promise<CommandResult>;
  resetTo?: () => CareerState;
  children: React.ReactNode;
}

export function CareerProvider({ mode, initialState, now, basePath, send, resetTo, children }: Props) {
  const [state, setState] = useState(initialState);
  const [error, setError] = useState<string | null>(null);
  const [transitioning, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const pending = busy || transitioning;
  const inflight = useRef(false);
  // Updated wherever state is set, so a command always reduces the latest state.
  const stateRef = useRef(state);

  const model = useMemo(() => modelOf(state, now), [state, now]);

  const dispatch = useCallback(
    async (raw: Command): Promise<boolean> => {
      // One command at a time: a double click cannot send a second request.
      if (inflight.current) return false;
      const parsed = CommandSchema.safeParse(raw);
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "That input is not valid.");
        return false;
      }
      inflight.current = true;
      setBusy(true);
      setError(null);
      try {
        if (send) {
          const res = await send(parsed.data);
          if (!res.ok) {
            setError(res.error);
            return false;
          }
          stateRef.current = res.state;
          startTransition(() => setState(res.state));
          return true;
        }
        const cur = stateRef.current;
        const next = reduce(cur, parsed.data, { now, newId: demoIdFactory(cur) });
        stateRef.current = next;
        setState(next);
        return true;
      } catch (e) {
        setError(e instanceof CommandError ? e.message : "Something went wrong. Your data was not changed. Try again.");
        return false;
      } finally {
        inflight.current = false;
        setBusy(false);
      }
    },
    [send, now],
  );

  const reset = useMemo(
    () =>
      resetTo
        ? () => {
            const s = resetTo();
            stateRef.current = s;
            setState(s);
            setError(null);
          }
        : undefined,
    [resetTo],
  );

  const value: CareerContextValue = {
    mode,
    state,
    model,
    now,
    pending,
    error,
    clearError: () => setError(null),
    dispatch,
    reset,
    basePath,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
