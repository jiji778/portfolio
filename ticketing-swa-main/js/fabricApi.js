// Configuration de l'API Fabric
const FABRIC_CONFIG = {
  workspaceId: "VOTRE_WORKSPACE_ID",
  apiId: "VOTRE_GRAPHQL_API_ID",
  isLocalDev: window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
};

/**
 * Récupère le token ou les infos de l'utilisateur connecté via SWA
 */
export async function getUserPrincipal() {
  if (FABRIC_CONFIG.isLocalDev) {
    return {
      identityProvider: "local-dev",
      userId: "dev-user-123",
      userDetails: "dev.user@bernardcontrols.com",
      userRoles: ["authenticated", "anonymous"],
      accessToken: "mock-local-token"
    };
  }

  try {
    const response = await fetch('/.auth/me');
    const data = await response.json();
    return data.clientPrincipal || null;
  } catch (error) {
    console.error("Erreur lors de la récupération du profil SWA:", error);
    return null;
  }
}

/**
 * Exécute une requête ou mutation GraphQL vers Microsoft Fabric
 */
export async function queryFabric(query, variables = {}) {
  if (FABRIC_CONFIG.isLocalDev) {
    console.warn("⚠️ Mode Local : Simulation de requête GraphQL", { query, variables });
    return { data: { tickets: { items: [] } } };
  }

  const user = await getUserPrincipal();
  if (!user || !user.accessToken) {
    throw new Error("Utilisateur non authentifié ou token manquant.");
  }

  const endpoint = `https://api.fabric.microsoft.com/v1/workspaces/${FABRIC_CONFIG.workspaceId}/graphqlapis/${FABRIC_CONFIG.apiId}/graphql`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${user.accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query, variables })
  });

  if (!response.ok) {
    throw new Error(`Erreur HTTP Fabric API: ${response.status}`);
  }

  return response.json();
}
