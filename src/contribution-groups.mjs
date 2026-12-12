const layer5EcosystemOrganizations = new Set(['meshery', 'meshery-extensions', 'layer5io', 'layer5', 'blowhorn-ai']);

export function isLayer5Ecosystem(pr) {
  return layer5EcosystemOrganizations.has(pr.repository.split('/')[0].toLowerCase());
}

export function groupContributions(records) {
  return {
    authored: records.filter(isLayer5Ecosystem),
    other: records.filter(pr => !isLayer5Ecosystem(pr)),
  };
}
