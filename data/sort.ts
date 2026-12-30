import type { Issue, Repository } from "#types/types";
import { RepositorySortDirection, RepositorySortMethod } from "#types/types";

function getMostRecentIssue(repository: Repository): Issue | undefined {
  if (repository.issues.length === 0) {
    return undefined;
  }
  const sortedIssues = [...repository.issues].sort((a, b) => {
    const dateA = new Date(a.created_at).getTime();
    const dateB = new Date(b.created_at).getTime();
    return dateB - dateA;
  });
  return sortedIssues[0];
}

// Sort key for the "recent issues" method. Repositories without issues
// fall back to their creation date instead of crashing on undefined.
function getIssueSortDate(repository: Repository): string {
  return getMostRecentIssue(repository)?.created_at ?? repository.created_at;
}

export const sortRepositories = (
  repositories: Repository[],
  sortMethod: RepositorySortMethod,
  order: RepositorySortDirection
): Repository[] => {
  const sortedRepositories = [...repositories];

  switch (sortMethod) {
    case RepositorySortMethod.ISSUE_AGE:
      return sortedRepositories.sort((a, b) => {
        const newestIssueA = getIssueSortDate(a);
        const newestIssueB = getIssueSortDate(b);
        if (order === RepositorySortDirection.DESCENDING) {
          return new Date(newestIssueB).getTime() - new Date(newestIssueA).getTime();
        } else if (order === RepositorySortDirection.ASCENDING) {
          return new Date(newestIssueA).getTime() - new Date(newestIssueB).getTime();
        } else {
          return 0;
        }
      });
    case RepositorySortMethod.PROJECT_AGE:
      return sortedRepositories.sort((a, b) => {
        const newestIssueA = a.created_at;
        const newestIssueB = b.created_at;
        if (order === RepositorySortDirection.DESCENDING) {
          return new Date(newestIssueB).getTime() - new Date(newestIssueA).getTime();
        } else if (order === RepositorySortDirection.ASCENDING) {
          return new Date(newestIssueA).getTime() - new Date(newestIssueB).getTime();
        } else {
          return 0;
        }
      });
    case RepositorySortMethod.STARS:
      return sortedRepositories.sort((a, b) => {
        if (order === RepositorySortDirection.DESCENDING) {
          return b.stars - a.stars;
        } else if (order === RepositorySortDirection.ASCENDING) {
          return a.stars - b.stars;
        } else {
          return 0;
        }
      });
    case RepositorySortMethod.DOWNLOADS:
      return sortedRepositories.sort((a, b) => {
        if (order === RepositorySortDirection.DESCENDING) {
          return b.monthly_downloads - a.monthly_downloads;
        } else if (order === RepositorySortDirection.ASCENDING) {
          return a.monthly_downloads - b.monthly_downloads;
        } else {
          return 0;
        }
      });
    default:
      return sortedRepositories;
  }
};
