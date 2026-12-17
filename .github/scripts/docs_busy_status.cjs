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
            status { indicatesLimitedAvailability expiresAt }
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
// A person in several teams is listed once. The status message is never read or kept.
// Excluded people have a status but are not Busy, with a reason code only.
async function fetchBusy({ github, teams, now = new Date() }) {
  const seen = new Map();
  const teamCounts = {};
  for (const slug of teams) {
    const teamMembers = await fetchTeamMembers({ github, slug });
    teamCounts[slug] = teamMembers.length;
    for (const member of teamMembers) {
      if (!seen.has(member.login)) seen.set(member.login, member);
    }
  }
  const members = [...seen.values()].sort((a, b) => a.login.localeCompare(b.login));
  const busy = [];
  const excluded = [];
  for (const m of members) {
    if (!m.status) continue;
    if (!m.status.indicatesLimitedAvailability) {
      excluded.push({ login: m.login, reason: 'not-limited-availability' });
    } else if (m.status.expiresAt && new Date(m.status.expiresAt) <= now) {
      excluded.push({ login: m.login, reason: 'expired' });
    } else {
      busy.push({ login: m.login, name: m.name || null, expiresAt: m.status.expiresAt || null });
    }
  }
  return {
    teams,
    teamCounts,
    memberCount: members.length,
    withStatusCount: busy.length + excluded.length,
    busy,
    excluded,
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

const EXCLUDE_REASONS = ['expired', 'not-limited-availability'];

// Counts only. No logins, names or expiry. This is the only text a run may print.
function formatCounts(result) {
  const perTeam = result.teams.map((slug) => `${slug}: ${result.teamCounts[slug]}`).join(', ');
  const byReason = EXCLUDE_REASONS
    .map((reason) => `${reason}: ${result.excluded.filter((e) => e.reason === reason).length}`)
    .join(', ');
  return [
    `Members read per team: ${perTeam}.`,
    `Combined, each person once: ${result.memberCount}.`,
    `With a status set: ${result.withStatusCount}.`,
    `Busy: ${result.busy.length}.`,
    `Not Busy, by reason: ${byReason}.`,
  ].join(' ');
}

// Everything a run writes to the log and the job summary, counts only.
// formatMessage (names and expiry) is for the Slack post in #1336 and is never part of this.
function renderRun(result, mode) {
  const counts = formatCounts(result);
  return {
    heading: `Busy status (${mode})`,
    counts,
    notice: result.busy.length === 0
      ? 'Busy count is 0 on the configured teams.'
      : `Busy count is ${result.busy.length} on the configured teams.`,
    warning: result.withStatusCount === 0
      ? 'No member has a status set. If people are known to have one, this token cannot read User.status.'
      : null,
  };
}

module.exports = { fetchBusy, formatMessage, parseTeams, renderRun };
