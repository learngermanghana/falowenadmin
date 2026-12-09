const PUBLIC_CLASS_ENDPOINTS = [
  "/api/public/classes",
];

export async function loadPublicClassCatalogue(fetchImpl = fetch) {
  const url = PUBLIC_CLASS_ENDPOINTS[0];
  const separator = url.includes("?") ? "&" : "?";
  const response = await fetchImpl(`${url}${separator}fresh=${Date.now()}`, {
    cache: "no-store",
    headers: {
      accept: "application/json",
    },
  });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  const body = await response.json();
  if (!Array.isArray(body?.classes)) {
    throw new Error(`${url} did not return a public classes array`);
  }
  return body;
}

function startKey(course = {}) {
  return String(course.startDate || "").slice(0, 10) || "9999-12-31";
}

export async function loadShareablePublicClasses(fetchImpl = fetch) {
  const { classes, swahiliClasses } = await loadPublicClassCatalogue(fetchImpl);
  const publicSwahili = (Array.isArray(swahiliClasses) ? swahiliClasses : [])
    .filter(course => course.publicVisible !== false && course.registrationOpen !== false && !course.private && !course.invitationOnly)
    .map(course => ({ ...course, language: "Swahili", availability: "enquiry" }));
  const unique = new Map([...classes, ...publicSwahili].filter(course => course.publicVisible !== false && course.registrationOpen !== false && !course.private && !course.invitationOnly).map(course => [course.slug || course.id, course]));
  return [...unique.values()].sort((left, right) => {
    const dateDiff = startKey(left).localeCompare(startKey(right));
    if (dateDiff !== 0) return dateDiff;
    return String(left.title || left.name || "").localeCompare(String(right.title || right.name || ""));
  });
}

export { PUBLIC_CLASS_ENDPOINTS };
