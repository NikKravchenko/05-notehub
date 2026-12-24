import ReactPaginateModule from 'react-paginate';
import css from './Pagination.module.css';

// react-paginate ships CommonJS; Vite's dev server can hand over the whole module object
type ReactPaginateType = typeof ReactPaginateModule;
const ReactPaginate =
  (ReactPaginateModule as unknown as { default?: ReactPaginateType }).default ??
  ReactPaginateModule;

interface PaginationProps {
  pageCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  pageCount,
  currentPage,
  onPageChange,
}: PaginationProps) {
  return (
    <ReactPaginate
      pageCount={pageCount}
      pageRangeDisplayed={5}
      marginPagesDisplayed={1}
      onPageChange={({ selected }) => onPageChange(selected + 1)}
      forcePage={currentPage - 1}
      containerClassName={css.pagination}
      activeClassName={css.active}
      nextLabel="→"
      previousLabel="←"
    />
  );
}
