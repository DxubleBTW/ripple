import { ButtonLink } from "~/app/_components/ui/button";
import { ToggleGroup } from "~/app/_components/ui/toggle-group";
import { FILTER_LABELS, FILTERS, type CategoryFilter } from "~/lib/categories";
import { SORT_LABELS, SORTS, type Sort } from "~/lib/feed";

const CATEGORY_OPTIONS = FILTERS.map((id) => ({
  id,
  label: FILTER_LABELS[id],
}));

const SORT_OPTIONS = SORTS.map((id) => ({ id, label: SORT_LABELS[id] }));

type BoardHeaderProps = {
  summary: string | null;
  filter: CategoryFilter;
  sort: Sort;
  onFilter: (value: CategoryFilter) => void;
  onSort: (value: Sort) => void;
};

export function BoardHeader({
  summary,
  filter,
  sort,
  onFilter,
  onSort,
}: BoardHeaderProps) {
  return (
    <>
      <div className="gap-gutter flex flex-col md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display tracking-display text-5xl leading-[0.9] font-extrabold md:text-7xl">
            Who needs a hand?
          </h2>
          {summary && <p className="mt-snug max-w-xl text-lg">{summary}</p>}
        </div>
        <div className="gap-snug flex shrink-0">
          <ButtonLink href="/needs/new" variant="dark">
            Post a need
          </ButtonLink>
          <ButtonLink href="/offers/new" variant="outline">
            Post an offer
          </ButtonLink>
        </div>
      </div>

      <div className="mt-cozy lg:gap-cozy flex flex-col lg:flex-row lg:justify-between">
        <ToggleGroup
          label="Filter by category"
          options={CATEGORY_OPTIONS}
          value={filter}
          onChange={onFilter}
          layoutId="board-filter"
        />
        <ToggleGroup
          label="Sort the board"
          options={SORT_OPTIONS}
          value={sort}
          onChange={onSort}
          layoutId="board-sort"
        />
      </div>
    </>
  );
}
