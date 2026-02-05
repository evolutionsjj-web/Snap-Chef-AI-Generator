
import { SubscriptionStatus } from "../types";

const STORAGE_KEY = 'snapchef_sub_data';

export const getSubscriptionData = (): SubscriptionStatus => {
  const data = localStorage.getItem(STORAGE_KEY);
  const today = new Date().toDateString();
  
  if (!data) {
    const initial = { lastScanDate: today, count: 0, isPremium: false };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  const parsed: SubscriptionStatus = JSON.parse(data);
  
  // Reset count if it's a new day
  if (parsed.lastScanDate !== today && !parsed.isPremium) {
    parsed.lastScanDate = today;
    parsed.count = 0;
    saveSubscriptionData(parsed);
  }

  return parsed;
};

export const saveSubscriptionData = (data: SubscriptionStatus) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const incrementScanCount = (): boolean => {
  const data = getSubscriptionData();
  if (data.isPremium) return true;
  
  if (data.count >= 3) return false;
  
  data.count += 1;
  saveSubscriptionData(data);
  return true;
};

export const activatePremium = () => {
  const data = getSubscriptionData();
  data.isPremium = true;
  saveSubscriptionData(data);
  window.location.reload(); // Refresh to unlock UI
};
