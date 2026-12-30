import type { Repository } from "#types/types";
import { RepositorySortDirection, RepositorySortMethod } from "#types/types";
import { sortRepositories } from "../sort";

const makeRepository = (overrides: Partial<Repository>): Repository => ({
  id: "1",
  owner: "owner",
  name: "repo",
  description: null,
  url: "https://example.com",
  stars: 0,
  stars_display: "0",
  license: "mit",
  last_modified: "2024-01-01T00:00:00.000Z",
  language: { id: "typescript", display: "TypeScript" },
  has_new_issues: false,
  category: { id: "category", display: "Category" },
  monthly_downloads: 0,
  created_at: "2024-01-01T00:00:00.000Z",
  issues: [],
  ...overrides
});

const makeIssue = (createdAt: string): Repository["issues"][number] => ({
  id: "issue-1",
  comments_count: 0,
  created_at: createdAt,
  number: 1,
  title: "Issue",
  url: "https://example.com/issues/1",
  labels: []
});

describe("sortRepositories", () => {
  it("sorts by stars descending", () => {
    const repositories = [
      makeRepository({ id: "low", stars: 10 }),
      makeRepository({ id: "high", stars: 100 }),
      makeRepository({ id: "mid", stars: 50 })
    ];

    const result = sortRepositories(
      repositories,
      RepositorySortMethod.STARS,
      RepositorySortDirection.DESCENDING
    );

    expect(result.map((repository) => repository.id)).toEqual(["high", "mid", "low"]);
  });

  it("sorts by stars ascending", () => {
    const repositories = [
      makeRepository({ id: "low", stars: 10 }),
      makeRepository({ id: "high", stars: 100 }),
      makeRepository({ id: "mid", stars: 50 })
    ];

    const result = sortRepositories(
      repositories,
      RepositorySortMethod.STARS,
      RepositorySortDirection.ASCENDING
    );

    expect(result.map((repository) => repository.id)).toEqual(["low", "mid", "high"]);
  });

  it("sorts by downloads descending", () => {
    const repositories = [
      makeRepository({ id: "low", monthly_downloads: 10 }),
      makeRepository({ id: "high", monthly_downloads: 100 }),
      makeRepository({ id: "mid", monthly_downloads: 50 })
    ];

    const result = sortRepositories(
      repositories,
      RepositorySortMethod.DOWNLOADS,
      RepositorySortDirection.DESCENDING
    );

    expect(result.map((repository) => repository.id)).toEqual(["high", "mid", "low"]);
  });

  it("sorts by project age descending", () => {
    const repositories = [
      makeRepository({ id: "old", created_at: "2020-01-01T00:00:00.000Z" }),
      makeRepository({ id: "new", created_at: "2024-01-01T00:00:00.000Z" }),
      makeRepository({ id: "mid", created_at: "2022-01-01T00:00:00.000Z" })
    ];

    const result = sortRepositories(
      repositories,
      RepositorySortMethod.PROJECT_AGE,
      RepositorySortDirection.DESCENDING
    );

    expect(result.map((repository) => repository.id)).toEqual(["new", "mid", "old"]);
  });

  it("sorts by issue age descending using the newest issue and falling back to created_at", () => {
    const repositories = [
      makeRepository({
        id: "newest-issue",
        created_at: "2019-01-01T00:00:00.000Z",
        issues: [
          makeIssue("2022-01-01T00:00:00.000Z"),
          makeIssue("2024-06-01T00:00:00.000Z"),
          makeIssue("2023-01-01T00:00:00.000Z")
        ]
      }),
      makeRepository({
        id: "fallback",
        created_at: "2024-03-01T00:00:00.000Z",
        issues: []
      }),
      makeRepository({
        id: "oldest-issue",
        created_at: "2024-12-01T00:00:00.000Z",
        issues: [makeIssue("2024-01-01T00:00:00.000Z")]
      })
    ];

    const result = sortRepositories(
      repositories,
      RepositorySortMethod.ISSUE_AGE,
      RepositorySortDirection.DESCENDING
    );

    expect(result.map((repository) => repository.id)).toEqual([
      "newest-issue",
      "fallback",
      "oldest-issue"
    ]);
  });

  it("keeps the given order when the direction is none", () => {
    const repositories = [
      makeRepository({ id: "first", stars: 10 }),
      makeRepository({ id: "second", stars: 100 }),
      makeRepository({ id: "third", stars: 50 })
    ];

    const result = sortRepositories(
      repositories,
      RepositorySortMethod.STARS,
      RepositorySortDirection.NONE
    );

    expect(result.map((repository) => repository.id)).toEqual(["first", "second", "third"]);
  });

  it("returns a new array without changing the input", () => {
    const repositories = [
      makeRepository({ id: "low", stars: 10 }),
      makeRepository({ id: "high", stars: 100 })
    ];
    const originalOrder = repositories.map((repository) => repository.id);

    const result = sortRepositories(
      repositories,
      RepositorySortMethod.STARS,
      RepositorySortDirection.DESCENDING
    );

    expect(result).not.toBe(repositories);
    expect(repositories.map((repository) => repository.id)).toEqual(originalOrder);

    const noneResult = sortRepositories(
      repositories,
      RepositorySortMethod.STARS,
      RepositorySortDirection.NONE
    );
    expect(noneResult).not.toBe(repositories);
  });
});
