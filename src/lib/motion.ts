export type MotionTier = "full" | "light" | "minimal";

interface NavigatorWithDeviceInfo extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
  };
}

export function getMotionTier(): MotionTier {
  if (typeof window === "undefined") {
    return "light";
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "minimal";
  }

  const nav = navigator as NavigatorWithDeviceInfo;
  const lowCores = typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4;
  const lowMemory = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
  const saveData = nav.connection?.saveData === true;

  if (lowCores || lowMemory || saveData) {
    return "light";
  }

  return "full";
}

export function hasFinePointer(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(pointer: fine)").matches;
}
