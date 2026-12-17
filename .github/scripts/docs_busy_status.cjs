const ORG = 'elastic';

const TEAM_MEMBERS_QUERY = `
  query ($org: String!, $slug: String!, $after: String) {
    organization(login: $org) {
      team(slug: $slug) {
        members(first: 100, after: $after) {
          pageInfo { hasNextPage endCursor }
          nodes {
            login
            name
            status { indicatesLimitedAvailability expiresAt message }
          }
        }
      }
    }
  }
`;

function parseTeams(value) {
  return (value || '').split(',').map((slug) => slug.trim()).filter(Boolean);
}

async function fetchTeamMembers({ github, slug }) {
  const members = [];
  let after = null;
  do {
    const data = await github.graphql(TEAM_MEMBERS_QUERY, { org: ORG, slug, after });
    const team = data.organization && data.organization.team;
    if (!team) {
      throw new Error(`Team ${ORG}/${slug} was not returned. The token cannot see it or the slug is wrong.`);
    }
    members.push(...team.members.nodes);
    after = team.members.pageInfo.hasNextPage ? team.members.pageInfo.endCursor : null;
  } while (after);
  if (members.length === 0) {
    throw new Error(`Team ${ORG}/${slug} returned 0 members. The token cannot read membership.`);
  }
  return members;
}

// Busy means indicatesLimitedAvailability is true and the status has not expired.
// A person in several teams is listed once.
async function fetchBusy({ github, teams, now = new Date() }) {
  const seen = new Map();
  for (const slug of teams) {
    for (const member of await fetchTeamMembers({ github, slug })) {
      if (!seen.has(member.login)) seen.set(member.login, member);
    }
  }
  const members = [...seen.values()];
  const busy = members
    .filter((m) => m.status && m.status.indicatesLimitedAvailability)
    .filter((m) => !m.status.expiresAt || new Date(m.status.expiresAt) > now)
    .map((m) => ({
      login: m.login,
      name: m.name || null,
      expiresAt: m.status.expiresAt || null,
      message: m.status.message || null,
    }))
    .sort((a, b) => a.login.localeCompare(b.login));
  return {
    teams,
    memberCount: members.length,
    withStatusCount: members.filter((m) => m.status).length,
    busy,
  };
}

function formatExpiry(expiresAt) {
  return expiresAt ? `until ${expiresAt.slice(0, 10)} (UTC)` : 'no end date set';
}

function formatMessage(result) {
  const teams = result.teams.join(', ');
  if (result.busy.length === 0) {
    return `Nobody on ${teams} is Busy. Set your status to Busy before time off, and clear it when you are back.`;
  }
  const lines = result.busy.map((b) => `- @${b.login}${b.name ? ` (${b.name})` : ''}: ${formatExpiry(b.expiresAt)}`);
  return [`Busy on ${teams}:`, ...lines, '', 'Set your status to Busy before time off, and clear it when you are back.'].join('\n');
}

module.exports = { fetchBusy, formatMessage, parseTeams };
