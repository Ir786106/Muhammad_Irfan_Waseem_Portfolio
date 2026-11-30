const id = location.hash.match(/^#(?:work|projects)\/([a-z0-9-]+)\/?$/)?.[1];
const projects = { 'food-fight': 'food-fight', 'millx-erp': 'millx-erp', 'ittehad-food-industries': 'millx-erp', 'mandi-pro-erp': 'mandi-pro-erp', teamsync: 'teamsync' };
if (id && Object.hasOwn(projects, id)) location.replace('./work/' + projects[id] + '/');
