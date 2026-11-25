import { Fragment, useCallback, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowDownIcon, ArrowUpIcon, ArrowsDownUpIcon, CaretLeftIcon, CaretRightIcon, ColumnsIcon } from '@phosphor-icons/react';
import { MobileSortChip } from './mobile-sort';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from '../ui/item';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { ToggleGroup, ToggleGroupItem } from '../ui/toggle-group';
import { compareText } from '../../lib/format';
import { cn } from '../../lib/utils';

// Every register in the admin: one record table, plus what every table
// here needs without each screen building it again:
// - every column sorts (click its header; a "Sort" chip on a phone),
// - every table pages (10, 25, 50 or 100 rows),
// - with a tableId, a "Columns" menu shows and hides columns, remembered.
// It lays itself out by the room it has, not the window: a table once it has
// 40rem (a tablet beside the sidebar gets the list), and the `secondary`
// columns from 60rem. A column's own className may use the same container
// (`hidden @min-[80rem]/table:table-cell`) to appear only on wide screens.
// Only the layout in use is drawn: the table or the list, never both.

const WIDE_REM = 40;

/** Whether the table's own box has room for the table (40rem), kept up to date as it resizes. */
function useWide(): [boolean, (el: HTMLDivElement | null) => (() => void) | undefined] {
  // A first guess from the window, corrected before the first paint.
  const [wide, setWide] = useState(() => typeof window === 'undefined' || window.innerWidth >= 768);
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return undefined;
    const check = () => {
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setWide(el.getBoundingClientRect().width >= WIDE_REM * rem);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);
  return [wide, measure];
}

export type SortValue = string | number | boolean | null | undefined;

export interface RecordColumn<T> {
  key: string;
  header: string;
  headerIcon?: ReactNode;
  cell: (row: T) => ReactNode;
  // What the column sorts by. Without it, a column whose cell is plain text
  // or a number sorts by that; anything else does not sort.
  sortValue?: (row: T) => SortValue;
  numeric?: boolean;
  secondary?: boolean;
  className?: string;
  // Controlled sorting only (a screen that keeps the sort in the address).
  sortField?: string;
  // The "Columns" menu cannot hide this one (the first column never hides).
  alwaysShown?: boolean;
  hiddenByDefault?: boolean;
}

export interface RecordSort {
  readonly field: string;
  readonly descending: boolean;
}

const PAGE_SIZES = [10, 25, 50, 100];

function sortValueOf<T>(column: RecordColumn<T>, row: T): SortValue {
  if (column.sortValue) return column.sortValue(row);
  const cell = column.cell(row);
  return typeof cell === 'string' || typeof cell === 'number' ? cell : undefined;
}

function compare(a: SortValue, b: SortValue): number {
  // Blanks always sink to the bottom, whichever way the column sorts.
  if (a === null || a === undefined || a === '') return b === null || b === undefined || b === '' ? 0 : 1;
  if (b === null || b === undefined || b === '') return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return compareText(String(a), String(b));
}

// Only the reader's own choices are kept (column → shown or not), never the
// defaults. Saving the whole hidden list froze the defaults of the day it was
// first written: a column later hidden by default still showed for anyone
// who had opened the table before, and pushed a wide table past its frame.
const storageKey = (tableId: string): string => `admin:table:${tableId}:choices`;
type Choices = Record<string, boolean>;

function readChoices(tableId: string | undefined): Choices {
  if (!tableId) return {};
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey(tableId)) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === 'boolean')) as Choices : {};
  } catch {
    return {};
  }
}

export function RecordTable<T>({
  columns,
  rows,
  rowKey,
  mobilePrimary,
  mobileStatus,
  mobileSupporting,
  onRowActivate,
  rowHref,
  emptyState,
  sort,
  onSortChange,
  defaultSort,
  rowClassName,
  rowLeading,
  tableId,
  pageSize: initialPageSize = 10,
}: {
  columns: RecordColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  mobilePrimary: (row: T) => ReactNode;
  mobileStatus?: (row: T) => ReactNode;
  mobileSupporting?: (row: T) => ReactNode;
  onRowActivate?: (row: T) => void;
  /** The row's page. Its first cell becomes a real link (Cmd-click opens a tab), and the whole row follows it. */
  rowHref?: (row: T) => string;
  rowClassName?: (row: T) => string | undefined;
  rowLeading?: (row: T) => ReactNode;
  emptyState?: ReactNode;
  // Controlled sorting: the screen sorts the rows itself.
  sort?: RecordSort | null;
  onSortChange?: (next: RecordSort) => void;
  // Uncontrolled sorting: where the table starts (by column key).
  defaultSort?: RecordSort;
  // Remembers which columns are shown, per table, in this browser.
  tableId?: string;
  // 0 shows every row on one page.
  pageSize?: number;
}) {
  const controlled = onSortChange !== undefined;
  const [ownSort, setOwnSort] = useState<RecordSort | null>(defaultSort ?? null);
  const [choices, setChoices] = useState<Choices>(() => readChoices(tableId));
  const hidden = columns.filter((c) => (choices[c.key] === undefined ? c.hiddenByDefault : !choices[c.key])).map((c) => c.key);
  const choose = (next: Choices) => {
    setChoices(next);
    if (!tableId) return;
    try {
      localStorage.setItem(storageKey(tableId), JSON.stringify(next));
    } catch {
      // Storage may be full or blocked; the choice still holds for this visit.
    }
  };
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [page, setPage] = useState(0);
  const [wide, measure] = useWide();
  const navigate = useNavigate();
  // A click anywhere on the row follows its link, unless it landed on a
  // control of its own (a checkbox, a menu) or was a modified click, which
  // the link itself handles.
  const followRow = (row: T, event: ReactMouseEvent) => {
    if (!rowHref) return;
    const target = event.target as HTMLElement;
    if (target.closest('a, button, input, label, [role="checkbox"], [role="menuitem"]')) return;
    if (window.getSelection()?.toString()) return;
    void navigate(rowHref(row));
  };


  const shownColumns = columns.filter((c, index) => index === 0 || c.alwaysShown || !hidden.includes(c.key));
  const sortable = (column: RecordColumn<T>): boolean =>
    controlled ? column.sortField !== undefined : rows.some((row) => sortValueOf(column, row) !== undefined);
  const activeSort = controlled ? (sort ?? null) : ownSort;

  // Controlled tables arrive sorted; uncontrolled ones sort here.
  let sorted = rows;
  if (!controlled && ownSort) {
    const column = columns.find((c) => c.key === ownSort.field);
    if (column) {
      sorted = [...rows].sort((a, b) => {
        const order = compare(sortValueOf(column, a), sortValueOf(column, b));
        return ownSort.descending ? -order : order;
      });
    }
  }

  const pages = pageSize > 0 ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const sizes = [...new Set([...(initialPageSize > 0 ? [initialPageSize] : []), ...PAGE_SIZES])].sort((a, b) => a - b);
  const current = Math.min(page, pages - 1);
  const shown = pageSize > 0 ? sorted.slice(current * pageSize, current * pageSize + pageSize) : sorted;

  function changeSort(column: RecordColumn<T>) {
    const field = controlled ? (column.sortField ?? column.key) : column.key;
    const isActive = activeSort?.field === field;
    const next = { field, descending: isActive ? !activeSort.descending : false };
    if (controlled) onSortChange(next);
    else setOwnSort(next);
    setPage(0);
  }

  if (rows.length === 0 && emptyState) {
    return <div className="rounded-lg border">{emptyState}</div>;
  }

  const hideable = columns.filter((c, index) => index > 0 && !c.alwaysShown);
  const mobileSortColumns = columns.filter(sortable).map((c) => ({ ...c, sortField: controlled ? (c.sortField ?? c.key) : c.key }));

  // Show or hide columns: an icon in the table's own header row, so it
  // takes no line of its own above the table.
  const columnsMenu =
    tableId && hideable.length > 0 ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                // The touch reach stays inside its cell (a 44px cell on a touch screen):
                // reaching past the table's edge made the table scroll sideways by a few pixels.
                render={<Button variant="ghost" size="icon-sm" aria-label="Show or hide columns" title="Show or hide columns" className="text-muted-foreground hover:text-primary relative pointer-coarse:after:-inset-x-2" />}
              >
                <ColumnsIcon />
                {hidden.some((k) => hideable.some((c) => c.key === k)) ? <span aria-hidden className="bg-primary absolute top-1 right-1 size-1.5 rounded-full" /> : null}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Show these columns</DropdownMenuLabel>
                  {hideable.map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.key}
                      checked={!hidden.includes(column.key)}
                      onCheckedChange={(checked) => {
                        choose({ ...choices, [column.key]: checked });
                      }}
                    >
                      {column.header}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
                {hidden.length > 0 ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuCheckboxItem
                        checked={false}
                        onCheckedChange={() => {
                          choose(Object.fromEntries(hideable.map((c) => [c.key, true])));
                        }}
                      >
                        Show them all
                      </DropdownMenuCheckboxItem>
                    </DropdownMenuGroup>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
    ) : null;

  return (
    <div ref={measure} className="@container/table flex min-w-0 flex-col gap-2">
      {!wide && mobileSortColumns.length > 0 ? (
        <div className="flex items-center justify-end gap-2 empty:hidden">
          {mobileSortColumns.length > 0 ? (
            <MobileSortChip
              // Its row shows and hides by the table's width, not the window's.
              className="md:inline-flex"
              columns={mobileSortColumns}
              sort={activeSort}
              onSortChange={(next) => {
                if (controlled) onSortChange(next);
                else setOwnSort(next);
                setPage(0);
              }}
            />
          ) : null}
        </div>
      ) : null}

      {wide ? (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {shownColumns.map((column) => {
                  const canSort = sortable(column);
                  const field = controlled ? (column.sortField ?? column.key) : column.key;
                  const isActive = canSort && activeSort?.field === field;
                  return (
                    <TableHead
                      key={column.key}
                      aria-sort={isActive ? (activeSort.descending ? 'descending' : 'ascending') : undefined}
                      className={cn(column.numeric && 'text-right tabular-nums', column.secondary && 'hidden @min-[60rem]/table:table-cell', column.className)}
                    >
                      {canSort ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className={cn('group/sort -mx-2 h-7 gap-1 px-2 text-xs font-medium text-muted-foreground', column.numeric && 'flex-row-reverse', isActive && 'text-foreground')}
                          onClick={() => {
                            changeSort(column);
                          }}
                        >
                          {column.headerIcon ? <span aria-hidden className="[&_svg]:size-3.5">{column.headerIcon}</span> : null}
                          {column.header}
                          {isActive ? (
                            activeSort.descending ? (
                              <ArrowDownIcon className="text-primary size-3" />
                            ) : (
                              <ArrowUpIcon className="text-primary size-3" />
                            )
                          ) : (
                            <ArrowsDownUpIcon className="text-primary/45 group-hover/sort:text-primary size-3" />
                          )}
                        </Button>
                      ) : column.headerIcon ? (
                        <span className="inline-flex items-center gap-1 [&_svg]:size-3.5">
                          <span aria-hidden>{column.headerIcon}</span>
                          {column.header}
                        </span>
                      ) : column.header ? (
                        column.header
                      ) : (
                        <span className="sr-only">Actions</span>
                      )}
                    </TableHead>
                  );
                })}
                {columnsMenu ? <TableHead className="w-10 px-1 text-right pointer-coarse:w-11 pointer-coarse:px-2">{columnsMenu}</TableHead> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((row) => (
                <TableRow
                  key={rowKey(row)}
                  className={cn((onRowActivate || rowHref) && 'cursor-pointer active:bg-muted', rowClassName?.(row))}
                  tabIndex={onRowActivate && !rowHref ? 0 : undefined}
                  onClick={
                    rowHref
                      ? (event) => {
                          followRow(row, event);
                        }
                      : onRowActivate
                        ? () => {
                            onRowActivate(row);
                          }
                        : undefined
                  }
                  onKeyDown={
                    onRowActivate
                      ? (event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault();
                            onRowActivate(row);
                          }
                        }
                      : undefined
                  }
                >
                  {shownColumns.map((column, columnIndex) => (
                    <TableCell
                      key={column.key}
                      className={cn(column.numeric && 'text-right tabular-nums', column.secondary && 'hidden @min-[60rem]/table:table-cell', column.className)}
                    >
                      {columnIndex === 0 && (rowLeading || rowHref) ? (
                        <span className="flex min-w-0 items-center gap-2">
                          {rowLeading?.(row)}
                          {rowHref ? (
                            <Link data-own-target to={rowHref(row)} className="min-w-0 rounded-sm font-medium hover:underline hover:underline-offset-4">
                              {column.cell(row)}
                            </Link>
                          ) : (
                            <span className="min-w-0">{column.cell(row)}</span>
                          )}
                        </span>
                      ) : (
                        column.cell(row)
                      )}
                    </TableCell>
                  ))}
                  {columnsMenu ? <TableCell className="w-10 px-1 pointer-coarse:w-11" /> : null}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <ItemGroup role="presentation" className="gap-0 rounded-lg border">
          {shown.map((row, index) => (
            <Fragment key={rowKey(row)}>
              {index > 0 ? <ItemSeparator className="my-0" /> : null}
              <Item
                size="sm"
                role={onRowActivate && !rowHref ? 'button' : undefined}
                tabIndex={onRowActivate && !rowHref ? 0 : undefined}
                onClick={
                  rowHref
                    ? (event: ReactMouseEvent) => {
                        followRow(row, event);
                      }
                    : onRowActivate
                      ? () => {
                          onRowActivate(row);
                        }
                      : undefined
                }
                onKeyDown={
                  onRowActivate
                    ? (event: ReactKeyboardEvent<HTMLDivElement>) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onRowActivate(row);
                        }
                      }
                    : undefined
                }
                className={cn('relative min-h-11 rounded-none first:rounded-t-lg last:rounded-b-lg', (onRowActivate || rowHref) && 'cursor-pointer hover:bg-muted/50 active:bg-muted', rowClassName?.(row))}
              >
                <ItemContent className="min-w-0 gap-0.5">
                  <ItemTitle className="flex w-full min-w-0 items-center gap-1.5">
                    {rowLeading?.(row)}
                    {rowHref ? (
                      // The link's target is the whole row (its ::after), so a
                      // thumb anywhere on the row follows a real link. As 20px of
                      // text it was under the 24px floor, and a tap beside it only
                      // worked through the row's click handler.
                      <Link data-own-target to={rowHref(row)} className="block min-w-0 flex-1 truncate rounded-sm after:absolute after:inset-0">
                        {mobilePrimary(row)}
                      </Link>
                    ) : (
                      <span className="block min-w-0 flex-1 truncate">{mobilePrimary(row)}</span>
                    )}
                  </ItemTitle>
                  {mobileSupporting ? <ItemDescription className="w-full min-w-0 line-clamp-1 text-xs">{mobileSupporting(row)}</ItemDescription> : null}
                </ItemContent>
                {mobileStatus ? <ItemActions>{mobileStatus(row)}</ItemActions> : null}
              </Item>
            </Fragment>
          ))}
        </ItemGroup>
      )}

      {pageSize > 0 && sorted.length > Math.min(pageSize, sizes[0] ?? pageSize) ? (
        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="tabular-nums">
            {current * pageSize + 1}–{Math.min(sorted.length, (current + 1) * pageSize)} of {sorted.length}
          </span>
          <div className="flex items-center gap-2">
            {/* The rows chooser needs a tablet's width: five 44px touch targets
                beside the pager pushed a 360px phone sideways. */}
            <span className="hidden @md/table:inline">Rows</span>
            <ToggleGroup
              variant="outline"
              size="sm"
              aria-label="Rows per page"
              className="hidden @md/table:flex"
              value={[String(pageSize)]}
              onValueChange={(next: string[]) => {
                const chosen = Number(next[0]);
                if (chosen > 0) {
                  setPageSize(chosen);
                  setPage(0);
                }
              }}
            >
              {sizes.map((size) => (
                <ToggleGroupItem key={size} value={String(size)} className="tabular-nums">
                  {size}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <span className="tabular-nums">
              Page {current + 1} of {pages}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Previous page"
              disabled={current === 0}
              onClick={() => {
                setPage(current - 1);
              }}
            >
              <CaretLeftIcon />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Next page"
              disabled={current >= pages - 1}
              onClick={() => {
                setPage(current + 1);
              }}
            >
              <CaretRightIcon />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
