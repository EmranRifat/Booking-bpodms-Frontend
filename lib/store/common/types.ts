
export interface PageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export interface DateTimeRangeOption {
    name: string;
    value: string;
    key: string;
}

export const initialDateTimeRangeOptions: DateTimeRangeOption[] = [
    {
        name: "Daily",
        value: "daily",
        key: "daily"
    },
    {
        name: "Monthly",
        value: "monthly",
        key: "monthly"
    },
    {
        name: "Weekly",
        value: "weekly",
        key: "weekly"
    },
    {
        name: "Fortnightly",
        value: "fortnightly",
        key: "fortnightly"
    },
    {
        name: "Hourly",
        value: "hourly",
        key: "hourly"
    },
    {
        name: "Yearly",
        value: "yearly",
        key: "yearly"
    }
]

export interface TableQueryParams {
    page: number;
    per_page: number;
    [key: string]: string | number;
}

export interface Column {
    name: string;
    uid: string;
}

export interface FilterOption {
    key: string;
    label: string;
    options: { label: string; value: string | number }[];
}

export interface SearchField {
    key: string;
    placeholder: string;
}

export interface UseBPOTableProps<T> {
    queryFn: (params: TableQueryParams) => Promise<{
        data: T[];
        pagination: {
            total: number;
        };
    }>;
    initialParams: Omit<TableQueryParams, "page" | "per_page">;
    defaultPageSize?: number;

    /** UI behavior */
    filters?: FilterOption[];
    searchFields?: SearchField[];
}