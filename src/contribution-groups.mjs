const mesheryLayer5Organizations = new Set(['meshery', 'meshery-extensions', 'layer5io', 'layer5']);

export function isMesheryLayer5(pr) {
  return mesheryLayer5Organizations.has(pr.repository.split('/')[0].toLowerCase());
}

export function groupContributions(records) {
  return {
    authored: records.filter(isMesheryLayer5),
    other: records.filter(pr => !isMesheryLayer5(pr)),
  };
}
