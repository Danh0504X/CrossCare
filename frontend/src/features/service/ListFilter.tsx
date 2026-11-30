import { useState } from "react";
import { Input, Select } from "@/components/ui/controls";

// Search and status filter for long record lists (ISS-15). The filter is local
// to the page and never changes what the API returns.
export function useListFilter<T>(
  rows: T[],
  text: (row: T) => string[],
  status: (row: T) => string,
) {
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const needle = search.trim().toLocaleLowerCase("vi");
  const shown = rows.filter(
    (row) =>
      (!state || status(row) === state) &&
      (!needle ||
        text(row).some((value) =>
          value.toLocaleLowerCase("vi").includes(needle),
        )),
  );
  return { shown, search, setSearch, state, setState };
}

export function ListFilter({
  label,
  statuses,
  filter,
  total,
}: {
  label: string;
  statuses: Record<string, string>;
  filter: {
    shown: unknown[];
    search: string;
    setSearch: (value: string) => void;
    state: string;
    setState: (value: string) => void;
  };
  total: number;
}) {
  return (
    <div className="list-filter" role="search">
      <label>
        {label}
        <Input
          type="search"
          value={filter.search}
          onChange={(event) => filter.setSearch(event.target.value)}
        />
      </label>
      <label>
        Trạng thái
        <Select
          value={filter.state}
          onChange={(event) => filter.setState(event.target.value)}
        >
          <option value="">Tất cả</option>
          {Object.entries(statuses).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </Select>
      </label>
      <small aria-live="polite">
        Hiển thị {filter.shown.length}/{total}
      </small>
    </div>
  );
}
