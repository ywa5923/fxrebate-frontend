"use client";
import { createContext, type RefObject } from "react";

export const MatrixEditorGuard = createContext<RefObject<(() => "busy" | "dirty" | "ready") | null> | null>(null);
