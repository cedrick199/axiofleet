// src/utils/localStorageSites.js

const STORAGE_KEY = "sitesDubzyTMS";

export function loadSites() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}
export function saveSites(sites) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
}
export function addSite(site) {
  const sites = loadSites();
  sites.push(site);
  saveSites(sites);
  return sites;
}
