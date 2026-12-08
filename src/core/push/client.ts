import {
  deletePushSubscription,
  getPushSubscriptionStatus,
  getPushVapidPublicKey,
  upsertPushSubscription,
} from "@/domains/notifications/api";

import { getNotificationPermission, isPushSupported } from "./environment";

const SW_URL = "/sw.js";
const VAPID_KEY_STORAGE_KEY = "bcl:push:vapid-public-key";

let cachedVapidKey: string | null = null;
let serverSubscribed = false;

export function resetPushClientCache(): void {
  cachedVapidKey = null;
  serverSubscribed = false;
}

function readStoredVapidPublicKey(): string | null {
  if (typeof localStorage === "undefined") return null;
  const value = localStorage.getItem(VAPID_KEY_STORAGE_KEY);
  return value && value.trim() ? value.trim() : null;
}

function rememberVapidPublicKey(publicKey: string): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(VAPID_KEY_STORAGE_KEY, publicKey.trim());
}

function forgetVapidPublicKey(): void {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(VAPID_KEY_STORAGE_KEY);
}

export async function registerPushServiceWorker(): Promise<ServiceWorkerRegistration> {
  const registration = await navigator.serviceWorker.register(SW_URL, {
    scope: "/",
  });
  await navigator.serviceWorker.ready;
  return registration;
}

async function loadVapidPublicKey(): Promise<string> {
  if (cachedVapidKey) return cachedVapidKey;
  const response = await getPushVapidPublicKey();
  cachedVapidKey = response.publicKey.trim();
  return cachedVapidKey;
}

function subscriptionPayload(subscription: PushSubscription) {
  const json = subscription.toJSON();
  const endpoint = json.endpoint;
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;
  if (!endpoint || !p256dh || !auth) {
    throw new Error("Inscrição push inválida.");
  }
  return { endpoint, keys: { p256dh, auth } };
}

export async function enableWebPush(): Promise<void> {
  if (!isPushSupported()) {
    throw new Error("Seu navegador não suporta notificações push.");
  }
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Permissão de notificação negada.");
  }
  const registration = await registerPushServiceWorker();
  const vapidKey = await loadVapidPublicKey();
  const serverKey = urlBase64ToUint8Array(vapidKey);
  const existing = await registration.pushManager.getSubscription();
  if (existing) {
    await existing.unsubscribe();
  }
  let subscription: PushSubscription;
  try {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: serverKey,
    });
  } catch (failure) {
    const message =
      failure instanceof Error ? failure.message : String(failure);
    if (message.toLowerCase().includes("push service not available")) {
      throw new Error(
        "O serviço de push do navegador não está disponível neste ambiente. Tente no Chrome no Windows ou em um celular Android.",
      );
    }
    throw failure;
  }
  const payload = subscriptionPayload(subscription);
  await upsertPushSubscription({
    ...payload,
    userAgent: navigator.userAgent.slice(0, 512),
  });
  rememberVapidPublicKey(vapidKey);
  serverSubscribed = true;
}

export async function disableWebPush(): Promise<void> {
  if (!isPushSupported()) return;
  const registration = await navigator.serviceWorker.getRegistration(SW_URL);
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) {
    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();
    await deletePushSubscription(endpoint);
  } else {
    await deletePushSubscription();
  }
  serverSubscribed = false;
  forgetVapidPublicKey();
}

async function subscriptionNeedsRefreshForVapidKey(): Promise<boolean> {
  const currentKey = await loadVapidPublicKey();
  const storedKey = readStoredVapidPublicKey();
  return Boolean(storedKey && storedKey !== currentKey);
}

export async function syncPushSubscriptionWithServer(): Promise<boolean> {
  if (!isPushSupported() || getNotificationPermission() !== "granted") {
    return false;
  }
  if (await subscriptionNeedsRefreshForVapidKey()) {
    await enableWebPush();
    return true;
  }
  const registration = await navigator.serviceWorker.getRegistration(SW_URL);
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return false;
  const payload = subscriptionPayload(subscription);
  await upsertPushSubscription({
    ...payload,
    userAgent: navigator.userAgent.slice(0, 512),
  });
  serverSubscribed = true;
  return true;
}

export async function isPushSetupComplete(): Promise<boolean> {
  if (!isPushSupported()) return false;
  if (getNotificationPermission() !== "granted") return false;
  if (await subscriptionNeedsRefreshForVapidKey()) {
    try {
      await enableWebPush();
      return true;
    } catch {
      return false;
    }
  }
  if (serverSubscribed) return true;
  try {
    const status = await getPushSubscriptionStatus();
    if (status.subscribed) {
      serverSubscribed = true;
      return true;
    }
    return syncPushSubscriptionWithServer();
  } catch {
    return false;
  }
}

function urlBase64ToUint8Array(base64String: string): BufferSource {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}