
import React from 'react';

export const TRANSLATIONS = {
  en: {
    todayProfit: "Today's Profit",
    todaySales: "Today's Sales",
    todayRepairs: "Today's Repairs",
    dueAmount: "Due (Udhaar)",
    timeline: "Today Timeline",
    addSale: "+ Sale",
    addRepair: "+ Repair",
    reports: "Reports",
    home: "Home",
    add: "Add",
    save: "Save",
    cancel: "Cancel",
    revenue: "Revenue",
    cost: "Cost",
    profit: "Profit",
    items: "Items",
    qty: "Qty",
    sellPrice: "Sell Price",
    costPrice: "Cost Price",
    repairCharge: "Repairing Charge",
    parts: "Parts",
    payment: "Payment",
    searchItems: "Search items...",
    topItems: "Top Profit Items",
    lowMargin: "Low Margin Warning",
    nepali: "नेपाली",
    english: "English",
  },
  ne: {
    todayProfit: "आजको फाइदा",
    todaySales: "आजको बिक्री",
    todayRepairs: "आजको मर्मत",
    dueAmount: "उधारो",
    timeline: "आजको विवरण",
    addSale: "+ बिक्री",
    addRepair: "+ मर्मत",
    reports: "रिपोर्ट",
    home: "होम",
    add: "थप्नुहोस्",
    save: "सुरक्षित गर्नुहोस्",
    cancel: "रद्द गर्नुहोस्",
    revenue: "आम्दानी",
    cost: "लागत",
    profit: "फाइदा",
    items: "सामानहरू",
    qty: "परिमाण",
    sellPrice: "बिक्री मूल्य",
    costPrice: "खरिद मूल्य",
    repairCharge: "मर्मत शुल्क",
    parts: "पार्ट्स",
    payment: "भुक्तानी",
    searchItems: "सामान खोज्नुहोस्...",
    topItems: "धेरै फाइदा हुने सामान",
    lowMargin: "कम नाफा चेतावनी",
    nepali: "नेपाली",
    english: "English",
  }
};

export const REPAIR_TYPES = [
  'Screen', 'Battery', 'Charging', 'Speaker/Mic', 'Software', 'Water', 'Other'
];

export const CATEGORIES: { label: string; value: string }[] = [
  { label: 'Mobile', value: 'Mobile' },
  { label: 'Charger', value: 'Charger' },
  { label: 'Cover', value: 'Cover' },
  { label: 'Earphone', value: 'Earphone' },
  { label: 'Protector', value: 'Protector' },
  { label: 'Other', value: 'Other' },
];

export const PAYMENT_MODES: string[] = ['Cash', 'eSewa', 'Khalti', 'Bank'];
