const suppliedBase = process.env.BASE_PATH ?? '/Muhammad_Irfan_Waseem_Portfolio/';
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(suppliedBase)) throw new Error('BASE_PATH must be an absolute path with a trailing slash.');
export const base = suppliedBase;
export const origin = new URL(base, process.env.SITE_URL ?? 'https://ir786106.github.io').href;
export const legacy = {
  'projects/': 'work/',
  'projects/food-fight/': 'work/food-fight/',
  'projects/millx-erp/': 'work/millx-erp/',
  'projects/ittehad-food-industries/': 'work/millx-erp/',
  'projects/mandi-pro-erp/': 'work/mandi-pro-erp/',
  'projects/teamsync/': 'work/teamsync/'
};
