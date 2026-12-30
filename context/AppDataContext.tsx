// AppDataContext.tsx

import type React from "react";
import { createContext, useCallback, useMemo, useState } from "react";
import { getData } from "#app/data-loader";
import { sortRepositories } from "#data/sort";
import {
  type AppData,
  type CountableCategory,
  type CountableLanguage,
  type CountableTag,
  type Repository,
  RepositorySortDirection,
  RepositorySortMethod
} from "#types/types";

type AppDataContextType = AppData & {
  filterRepositoriesByTag: (tag: string) => Repository[];
  filterRepositoriesByQuery: (query: string) => void;
  filterRepositoriesByLanguage: (languageId: string) => Repository[];
  filterRepositoriesByCategory: (categoryId: string) => Repository[];
  updateRepositorySortMethod: (
    sortMethod: RepositorySortMethod,
    sortDirection: RepositorySortDirection
  ) => void;
};

const DEFAULT_VALUE: AppDataContextType = {
  languages: [],
  categories: [],
  repositories: [],
  repositorySortMethod: RepositorySortMethod.ISSUE_AGE,
  repositorySortDirection: RepositorySortDirection.ASCENDING,
  tags: [],
  query: "",
  updateRepositorySortMethod: () => {},
  filterRepositoriesByTag: () => [],
  filterRepositoriesByQuery: () => {},
  filterRepositoriesByLanguage: () => [],
  filterRepositoriesByCategory: () => []
};

const AppDataContext = createContext<AppDataContextType>(DEFAULT_VALUE);

const AppDataProvider = ({ children }: { children: React.ReactNode }) => {
  const data = getData();
  const {
    repositories: allRepositories
  }: {
    repositories: Repository[];
    languages: CountableLanguage[];
    categories: CountableCategory[];
    tags: CountableTag[];
  } = data;
  const [query, setQuery] = useState("");

  // Set default sorting method & direction
  const [repositorySortMethod, setRepositorySortMethod] = useState<RepositorySortMethod>(
    RepositorySortMethod.ISSUE_AGE
  );
  const [repositorySortDirection, setRepositorySortDirection] = useState<RepositorySortDirection>(
    RepositorySortDirection.NONE
  );

  const repositories = useMemo(() => {
    let filteredRepositories = allRepositories;
    if (query.length >= 3) {
      filteredRepositories = allRepositories.filter((repository) => {
        const { name, owner, issues } = repository;
        const searchText = `${name} ${owner} ${issues.map((issue) => issue.title)}`.toLowerCase();
        return searchText.includes(query.toLowerCase());
      });
    }
    return sortRepositories(filteredRepositories, repositorySortMethod, repositorySortDirection);
  }, [allRepositories, query, repositorySortMethod, repositorySortDirection]);

  const updateRepositorySortMethod = useCallback(
    (sortMethod: RepositorySortMethod, sortDirection: RepositorySortDirection) => {
      let nextSortDirection: RepositorySortDirection;
      if (sortMethod === repositorySortMethod) {
        switch (sortDirection) {
          case RepositorySortDirection.NONE:
            nextSortDirection = RepositorySortDirection.DESCENDING;
            break;
          case RepositorySortDirection.DESCENDING:
            nextSortDirection = RepositorySortDirection.ASCENDING;
            break;
          case RepositorySortDirection.ASCENDING:
          default:
            nextSortDirection = RepositorySortDirection.NONE;
            break;
        }
      } else {
        nextSortDirection = RepositorySortDirection.DESCENDING;
      }
      setRepositorySortMethod(sortMethod);
      setRepositorySortDirection(nextSortDirection);
    },
    [repositorySortMethod]
  );

  const filterRepositoriesByTag = useCallback(
    (tag: string) => {
      return repositories.filter((repository) => repository.tags?.some((t) => t.id === tag));
    },
    [repositories]
  );

  const filterRepositoriesByQuery = useCallback((query: string) => {
    setQuery(query);
  }, []);

  const filterRepositoriesByLanguage = useCallback(
    (languageId: string) => {
      return repositories.filter((repository) => repository.language.id === languageId);
    },
    [repositories]
  );

  const filterRepositoriesByCategory = useCallback(
    (categoryId: string) => {
      return repositories.filter((repository) => repository.category.id === categoryId);
    },
    [repositories]
  );
  const value = useMemo(
    () => ({
      languages: data.languages,
      categories: data.categories,
      repositories,
      repositorySortMethod,
      repositorySortDirection,
      tags: data.tags,
      query,
      updateRepositorySortMethod,
      filterRepositoriesByTag,
      filterRepositoriesByQuery,
      filterRepositoriesByLanguage,
      filterRepositoriesByCategory
    }),
    [
      data.languages,
      data.categories,
      repositories,
      repositorySortMethod,
      repositorySortDirection,
      data.tags,
      query,
      updateRepositorySortMethod,
      filterRepositoriesByTag,
      filterRepositoriesByQuery,
      filterRepositoriesByLanguage,
      filterRepositoriesByCategory
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};

export { AppDataContext, AppDataProvider };
