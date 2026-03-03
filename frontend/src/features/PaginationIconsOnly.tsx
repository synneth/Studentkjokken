import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"

import { Field, FieldLabel } from "@/components/ui/field"

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import { useTranslation } from "react-i18next"

type PaginationIconsOnlyProps = {
    page: number
    rowsPerPage: number
    totalItems: number
    onPageChange: (page: number) => void
    onRowsPerPageChange: (rows: number) => void
}

export function PaginationIconsOnly({
    page,
    rowsPerPage,
    totalItems,
    onPageChange,
    onRowsPerPageChange,
}: PaginationIconsOnlyProps) {
    const totalPages = Math.ceil(totalItems / rowsPerPage)
    const { t } = useTranslation()

    return (
        <div className="flex items-center justify-between gap-4">
            <Field orientation="horizontal" className="w-fit">
                <FieldLabel htmlFor="select-rows-per-page">{t('pagination.rowsPerPage')}</FieldLabel>
                <Select
                    value={String(rowsPerPage)}
                    onValueChange={(value) => {
                        onRowsPerPageChange(Number(value))
                        onPageChange(1) // reset page
                    }}
                >
                    <SelectTrigger className="w-20" id="select-rows-per-page">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start">
                        <SelectGroup>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="25">25</SelectItem>
                            <SelectItem value="50">50</SelectItem>
                            <SelectItem value="100">100</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </Field>

            <Pagination className="mx-0 w-auto">
                <PaginationContent>
                    <PaginationItem>
                        <PaginationPrevious
                            href="#"
                            onClick={(e) => {
                                e.preventDefault()
                                onPageChange(Math.max(page - 1, 1))
                            }}
                            aria-disabled={page === 1}
                        />
                    </PaginationItem>

                    <PaginationItem>
                        <PaginationNext
                            href="#"
                            onClick={(e) => {
                                e.preventDefault()
                                onPageChange(Math.min(page + 1, totalPages))
                            }}
                            aria-disabled={page === totalPages}
                        />
                    </PaginationItem>
                </PaginationContent>
            </Pagination>
        </div>
    )
}
