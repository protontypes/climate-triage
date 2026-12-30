import type { Repository } from "#types/types";

export const matchesQuery = (repository: Repository, query: string): boolean => {
  const searchValues: (string | null)[] = [
    repository.name,
    repository.owner,
    repository.description,
    ...(repository.tags?.map((tag) => tag.display) ?? []),
    ...repository.issues.map((issue) => issue.title)
  ];
  const searchText = searchValues
    .filter((value): value is string => value !== null)
    .join(" ")
    .toLowerCase();
  return searchText.includes(query.toLowerCase());
};
