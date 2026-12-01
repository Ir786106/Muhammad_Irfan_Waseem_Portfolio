const suppliedBase = process.env.BASE_PATH ?? '/Muhammad_Irfan_Waseem_Portfolio/';
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(suppliedBase)) throw new Error('BASE_PATH must be an absolute path with a trailing slash.');
export const base = suppliedBase;
const host = new URL(process.env.SITE_URL ?? 'https://ir786106.github.io');
if (host.protocol !== 'https:' || host.href !== host.origin + '/' || /^(localhost|127\.|\[::1\]|example\.com$)/i.test(host.hostname)) {
  throw new Error('SITE_URL must be a public HTTPS origin with no path, query or fragment.');
}
export const origin = new URL(base, host).href;
export const legacy = {
  'projects/': 'work/',
  'projects/food-fight/': 'work/food-fight/',
  'projects/millx-erp/': 'work/millx-erp/',
  'projects/ittehad-food-industries/': 'work/millx-erp/',
  'projects/mandi-pro-erp/': 'work/mandi-pro-erp/',
  'projects/teamsync/': 'work/teamsync/'
};
