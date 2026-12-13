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

    const items = [];

    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    for (let number = startPage; number <= endPage; number++) {
        items.push(
            <BootstrapPagination.Item
                key={number}
                active={number === currentPage}
                onClick={() => onPageChange(number)}
            >
                {number}
            </BootstrapPagination.Item>
        );
    }

    return (
        <BootstrapPagination className="mb-0">
            <BootstrapPagination.First
                onClick={() => onPageChange(1)}
                disabled={currentPage === 1}
            />

            <BootstrapPagination.Prev
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
            />

            {items}

            <BootstrapPagination.Next
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
            />

            <BootstrapPagination.Last
                onClick={() => onPageChange(totalPages)}
                disabled={currentPage === totalPages}
            />
        </BootstrapPagination>
    );
};
