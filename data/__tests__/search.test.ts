import type { Repository } from "#types/types";
import { matchesQuery } from "../search";

const repository: Repository = {
  id: "1",
  name: "climate-model",
  owner: "example-org",
  description: "Toolkit for simulating ocean circulation",
  url: "https://github.com/example-org/climate-model",
  stars: 10,
  stars_display: "10",
  last_modified: "2024-01-01T00:00:00.000Z",
  language: { id: "python", display: "Python" },
  has_new_issues: false,
  category: { id: "ocean", display: "Ocean" },
  issues: [
    {
      id: "100",
      comments_count: 0,
      created_at: "2024-01-02T00:00:00.000Z",
      number: 1,
      title: "Improve calibration accuracy",
      labels: [],
      url: "https://github.com/example-org/climate-model/issues/1"
    }
  ],
  tags: [{ id: "marine", display: "Marine Science" }],
  monthly_downloads: 0,
  created_at: "2023-01-01T00:00:00.000Z"
};

describe("matchesQuery", () => {
  it("matches a word only in the description", () => {
    expect(matchesQuery(repository, "circulation")).toBe(true);
  });

  it("matches a word only in a tag", () => {
    expect(matchesQuery(repository, "marine")).toBe(true);
  });

  it("matches the name, owner and issue title", () => {
    expect(matchesQuery(repository, "climate-model")).toBe(true);
    expect(matchesQuery(repository, "example-org")).toBe(true);
    expect(matchesQuery(repository, "calibration")).toBe(true);
    expect(matchesQuery(repository, "climate-model example-org")).toBe(true);
  });

  it("ignores upper and lower case", () => {
    expect(matchesQuery(repository, "CIRCULATION")).toBe(true);
    expect(matchesQuery(repository, "Marine")).toBe(true);
  });

  it("does not match null or undefined when description and tags are missing", () => {
    const sparseRepository: Repository = {
      ...repository,
      description: null,
      tags: undefined
    };
    expect(matchesQuery(sparseRepository, "null")).toBe(false);
    expect(matchesQuery(sparseRepository, "undefined")).toBe(false);
  });

  it("does not match an unrelated word", () => {
    expect(matchesQuery(repository, "volcano")).toBe(false);
  });
});
