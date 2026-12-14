import { type FC } from "react";
import { Pagination as BootstrapPagination } from "react-bootstrap";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export const Pagination: FC<PaginationProps> = ({
    currentPage,
    totalPages,
    onPageChange,
}) => {
    if (totalPages <= 1) {
        return null;
    }

    return (
        <BootstrapPagination className="mb-0 justify-content-center">
            <BootstrapPagination.First
                aria-label="Первая страница"
                onClick={() => onPageChange(1)}
                disabled={currentPage === 1}
            />

            <BootstrapPagination.Prev
                aria-label="Предыдущая страница"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
            />

            <li className="page-item" aria-current="page">
                <span className="page-link px-2 text-body pe-none">{currentPage}</span>
            </li>
            <li className="page-item">
                <span className="page-link px-2 text-body pe-none">из</span>
            </li>
            <li className="page-item">
                <span className="page-link px-2 text-body pe-none">{totalPages}</span>
            </li>

            <BootstrapPagination.Next
                aria-label="Следующая страница"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
            />

            <BootstrapPagination.Last
                aria-label="Последняя страница"
                onClick={() => onPageChange(totalPages)}
                disabled={currentPage === totalPages}
            />
        </BootstrapPagination>
    );
};
